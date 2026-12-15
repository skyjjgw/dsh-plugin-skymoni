import z from '@deepseek-ai/schemastery';
import { credentialKey } from '@deepseek-ai/dsh-credentials';
import { Account } from './account.js';
import { createProvider } from './provider.js';
import { createLabelCatalog } from './model-labels.js';
import { RPC, fail, publicError } from './protocol.js';
import { createUsageHistory, exportUsage, usageRange } from './usage.js';

export const name = 'skymoni-account';
export const inject = ['connection', 'credentials', 'llm'];
export const Config = z.object({
  contextWindow: z.natural().min(4096).max(2000000).description('上下文预算（tokens）。留空按模型选择。Harness 0.3 默认额外预留 65,536 tokens 用于压缩。'),
  maxTokens: z.natural().min(1).description('单次输出上限（tokens，含思考和正文）。留空时插件不指定上限，实际长度由模型和线路决定。'),
  visionModels: z.array(z.string()).default([]).description('留空使用 Skymoni 已验证的图片模型。填写时仅为所列模型启用图片输入。'),
});

export async function apply(ctx, input) {
  const config = Config(input ?? {});
  if (config.contextWindow !== undefined && config.maxTokens >= config.contextWindow) throw new Error('输出预算必须小于上下文预算。');
  const key = credentialKey(name, 'session');
  const account = new Account({ store: {
    async read() { const record = await ctx.credentials.readRecord(key); return record?.kind === 'grant' ? record.payload : null; },
    async write(payload) { await ctx.credentials.modifyRecord(key, async () => ({ kind: 'grant', payload })); },
    async clear() { await ctx.credentials.deleteRecord(key); },
  } });
  const history = createUsageHistory({
    async read(nameSuffix) {
      const record = await ctx.credentials.readRecord(credentialKey(name, nameSuffix));
      return record?.kind === 'grant' ? record.payload : null;
    },
    async update(nameSuffix, build) {
      await ctx.credentials.modifyRecord(credentialKey(name, nameSuffix), async record => ({
        kind: 'grant', payload: build(record?.kind === 'grant' ? record.payload : null),
      }));
    },
  });
  const provider = createProvider(ctx, account, config, history);
  const catalog = createLabelCatalog();
  let disposed = false;
  const removers = [];
  ctx.effect(() => async () => { disposed = true; catalog.dispose(); provider.dispose(); await Promise.all(removers.map(remove => remove())); await account.dispose(); }, 'skymoni-account:lifecycle');
  // Exact Fetch routes are admitted by Connection only for owner Peers and work
  // through the same /api carrier in Web and Desktop. Do not replace its gateway.
  async function readUsage() {
    const { epoch } = account.authority();
    const userId = account.userId(epoch);
    if (!userId) throw fail('SIGNED_OUT');
    const result = await history.list(userId);
    if (account.userId(epoch) !== userId) throw fail('STALE');
    return result;
  }
  const actions = {
    state: () => account.snapshot(), login: () => account.begin(), cancel: () => account.cancel(),
    refresh: () => account.refresh(), logout: () => account.logout(),
    dashboard: () => account.dashboard(), checkin: () => account.checkin(),
    async modelLabels() {
      const { epoch } = account.authority();
      if (!account.userId(epoch)) throw fail('SIGNED_OUT');
      const result = await catalog.read(account.snapshot());
      account.userId(epoch); // Reject results from a previous login.
      return result;
    },
    usage: readUsage,
    async exportUsage(range) {
      const data = await readUsage();
      try { return await exportUsage(data.rows, range); }
      catch (error) { throw fail(error.code === 'USAGE_EMPTY' ? error.code : 'USAGE_EXPORT_FAILED'); }
    },
  };
  for (const [action, perform] of Object.entries(actions)) removers.push(ctx.connection.fetch.register({
    path: `/api/${RPC}${action}`, methods: ['POST'], requestBody: 'buffered',
    async fetch(request) {
      let frame, range;
      try {
        const source = await request.text(); if (source.length > 4096) throw Error();
        frame = JSON.parse(source);
        if (disposed || frame?.type !== 'client-request' || typeof frame.rpcId !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(frame.rpcId) ||
          frame.method !== RPC + action || !frame.payload || typeof frame.payload !== 'object' || Array.isArray(frame.payload)) throw Error();
        if (action === 'exportUsage') {
          range = usageRange(frame.payload);
          if (!range) throw Error();
        } else if (Object.keys(frame.payload).length) throw Error();
      } catch { return new Response('invalid request', { status: 400 }); }
      let result;
      try { await account.start(); result = { ok: true, value: await perform(range) }; }
      catch (error) { result = { ok: false, error: { ...publicError(error), details: {} } }; }
      return Response.json({ type: 'server-response', rpcId: frame.rpcId, result }, { headers: { 'Cache-Control': 'no-store' } });
    },
  }));
  await account.start();
}
