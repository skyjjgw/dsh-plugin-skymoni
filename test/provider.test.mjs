import test from 'node:test';
import assert from 'node:assert/strict';
import { Context } from '@deepseek-ai/cordis';
import { LlmRuntime, LlmAdapter } from '@deepseek-ai/dsh-llm';
import { Account } from '../lib/account.js';
import { createProvider } from '../lib/provider.js';
import { PROVIDER } from '../lib/protocol.js';
import { createUsageHistory } from '../lib/usage.js';
import { backend, store, KEY, sse, collect } from './helpers.mjs';
const user = { role: 'user', content: [{ type: 'text', text: '本地合成验收' }] };
async function fixture(t, { models = [], visionModels = [], attachments, budgets = {} } = {}) {
  const api = backend(), account = new Account({ store: store(), fetch: api.fetch, scheduler: api.clock, now: api.clock.now });
  api.state.catalog.push(...models);
  api.state.relayCatalog.push(...models);
  const ctx = new Context(); const fiber = ctx.plugin(LlmRuntime); await fiber;
  const disposeAttachments = attachments && ctx.provide('attachments', attachments);
  const disposeFS = attachments && ctx.provide('fs', { processPathFromHostPath: () => undefined });
  const foreign = ctx.llm.registerAdapter(['existing-user-provider'], new class extends LlmAdapter { async *stream() {} }());
  const records = new Map();
  const usageStore = { read: async name => records.get(name), update: async (name, update) => records.set(name, update(records.get(name))) };
  const history = createUsageHistory(usageStore);
  const plugin = createProvider(ctx, account, { ...budgets, visionModels }, history);
  t.after(async () => { plugin.dispose(); foreign(); await account.dispose(); await disposeFS?.(); await disposeAttachments?.(); await fiber.dispose(); });
  await account.begin(); await api.clock.advance(1000);
  return { ...api, account, ctx, plugin, history, usageStore };
}
test('real Cordis/LLM registry exposes account models while preserving another provider', async t => {
  const { ctx, account } = await fixture(t);
  assert.ok(ctx.llm.listProviders().some(provider => provider.id === PROVIDER));
  assert.deepEqual((await ctx.llm.listModels(PROVIDER)).map(model => model.id), ['fixture-chat', 'fixture-responses']);
  const info = await ctx.llm.resolveModelInfo(PROVIDER, 'fixture-chat'); assert.equal(info.defaultMaxTokens, undefined); assert.equal(info.cost, undefined);
  await account.logout(); assert.ok(!ctx.llm.listProviders().some(provider => provider.id === PROVIDER));
  assert.ok(ctx.llm.listProviders().some(provider => provider.id === 'existing-user-provider'));
});
const flash = 'deepseek-v4.1-flash';
// Similar in size to the reported desktop session, without any user data.
const manyTools = () => Array.from({ length: 266 }, (_, i) => ({
  name: 'test_' + i, description: 'a'.repeat(3100), parameters: { type: 'object', properties: {} },
}));
function assertNoLimit(body) {
  for (const key of ['max_tokens', 'max_completion_tokens', 'max_output_tokens']) {
    assert.equal(Object.hasOwn(body, key), false, key);
  }
}
test('large MCP catalog keeps all tools without sending an output limit', async t => {
  const models = [flash, flash + '-low', flash + '-code', 'gpt-6.3-astra-m'];
  const { ctx, plugin } = await fixture(t, { models });
  for (const id of models) {
    const info = await ctx.llm.resolveModelInfo(PROVIDER, id);
    assert.equal(info.context.contextWindow, 1000000);
    assert.equal(info.defaultMaxTokens, undefined);
    assert.ok(info.context.contextWindow - 65536 > 256302);
    assert.match((await plugin.adapter.resolveModel(PROVIDER, id)).description, /1000000.*不指定输出上限/);
  }
  const fallback = await ctx.llm.resolveModelInfo(PROVIDER, 'fixture-chat');
  assert.ok(fallback.context.contextWindow - 65536 > 0);
  const original = globalThis.fetch, requests = [];
  globalThis.fetch = async (_url, options) => { requests.push(JSON.parse(options.body)); return sse(); };
  t.after(() => { globalThis.fetch = original; });
  const chunks = await collect(ctx.llm.stream({ provider: PROVIDER, model: flash, messages: [user], tools: manyTools() }));
  assert.equal(chunks.at(-1).reason.kind, 'stop');
  assert.equal(requests.length, 1);
  assert.equal(requests[0].tools.length, 266);
  assertNoLimit(requests[0]);
});
test('an overridden small context cannot reintroduce a 1 or 16 token default on either protocol', async t => {
  const { ctx } = await fixture(t, { budgets: { contextWindow: 65536 } });
  const original = globalThis.fetch, sent = [];
  globalThis.fetch = async (url, options) => {
    sent.push(JSON.parse(options.body));
    return String(url).endsWith('/responses') ? responseStream() : sse();
  };
  t.after(() => { globalThis.fetch = original; });
  for (const model of ['fixture-chat', 'fixture-responses']) {
    const chunks = await collect(ctx.llm.stream({ provider: PROVIDER, model, messages: [user], tools: manyTools() }));
    assert.equal(chunks.at(-1).reason.kind, 'stop');
  }
  assert.equal(sent.length, 2);
  sent.forEach(assertNoLimit);
});
test('per-call limits still work without a plugin default on both protocols', async t => {
  const { ctx } = await fixture(t);
  const original = globalThis.fetch, sent = [];
  globalThis.fetch = async (url, options) => {
    sent.push(JSON.parse(options.body));
    return String(url).endsWith('/responses') ? responseStream() : sse();
  };
  t.after(() => { globalThis.fetch = original; });
  for (const model of ['fixture-chat', 'fixture-responses']) {
    const chunks = await collect(ctx.llm.stream({ provider: PROVIDER, model, messages: [user], maxTokens: 512 }));
    assert.equal(chunks.at(-1).reason.kind, 'stop');
  }
  assert.equal(sent[0].max_tokens, 512);
  assert.equal(sent[1].max_output_tokens, 512);
});
test('respects explicit model and call limits including intentionally short requests', async t => {
  const budgets = { contextWindow: 512000, maxTokens: 16000 };
  const { ctx } = await fixture(t, { models: [flash], budgets });
  const info = await ctx.llm.resolveModelInfo(PROVIDER, flash);
  assert.equal(info.context.contextWindow, budgets.contextWindow);
  assert.equal(info.defaultMaxTokens, budgets.maxTokens);
  const original = globalThis.fetch, limits = [];
  globalThis.fetch = async (_url, options) => { limits.push(JSON.parse(options.body).max_tokens); return sse(); };
  t.after(() => { globalThis.fetch = original; });
  for (const options of [{}, { maxTokens: 32 }]) {
    await collect(ctx.llm.stream({ provider: PROVIDER, model: flash, messages: [user], ...options }));
  }
  assert.deepEqual(limits, [16000, 32]);
});
test('upgrading an empty vision setting enables verified models and keeps Jev and unknown routes text-only', async t => {
  const { ctx } = await fixture(t, { models: ['deepseek-v4.1-flash', 'deepseek-v4.1-flash-code', 'gpt-6-astra', 'jev-latest', 'grok-4.5-token', 'gpt-6-astra-unverified'] });
  for (const model of ['deepseek-v4.1-flash', 'deepseek-v4.1-flash-code', 'gpt-6-astra']) {
    assert.deepEqual((await ctx.llm.resolveModelInfo(PROVIDER, model)).inputModalities, ['text', 'image']);
  }
  for (const model of ['jev-latest', 'grok-4.5-token', 'gpt-6-astra-unverified']) {
    assert.deepEqual((await ctx.llm.resolveModelInfo(PROVIDER, model)).inputModalities, ['text']);
  }
});
test('a saved custom vision list retains its scope', async t => {
  const { ctx } = await fixture(t, { models: ['deepseek-v4.1-flash'], visionModels: ['fixture-responses'] });
  assert.deepEqual((await ctx.llm.resolveModelInfo(PROVIDER, 'fixture-responses')).inputModalities, ['text', 'image']);
  assert.deepEqual((await ctx.llm.resolveModelInfo(PROVIDER, 'deepseek-v4.1-flash')).inputModalities, ['text']);
});
test('image target uses finite byte budgets on both generations of the native adapter', async t => {
  const model = 'deepseek-v4.1-flash';
  const { plugin } = await fixture(t, { models: [model] });
  const attachment = { attachmentId: 'a'.repeat(64), name: 'test.png', mediaType: 'image/png', width: 3000, height: 2000, bytes: 42000 };
  const target = plugin.adapter.imageRequestTarget(PROVIDER, model, attachment);
  if ('maxImageBytes' in target) {
    assert.equal(target.maxImageBytes, 786432);
    assert.equal(target.imageTargetBytes, target.maxImageBytes);
    const estimate = plugin.adapter.imageRequestPricing(PROVIDER, model).priceImages([{ attachment, offloaded: false }]);
    assert.ok(estimate[0].visualTokens > 0);
    assert.doesNotMatch(estimate[0].text, /NaN/);
  } else assert.equal(target.maxBytes, 1048576);
});
test('native adapter sends the PNG bytes for a default-enabled model', async t => {
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a/XsAAAAASUVORK5CYII=';
  const data = Buffer.from(png, 'base64');
  const attachment = { attachmentId: 'a'.repeat(64), mediaType: 'image/png', name: 'fixture.png', bytes: data.length, width: 1, height: 1 };
  const requests = [];
  const { ctx } = await fixture(t, { models: ['deepseek-v4.1-flash'], attachments: {
    imageHostPath: () => undefined,
    async readImageRequest(ref) {
      requests.push(ref.attachmentId);
      return { ...ref, data };
    },
  } });
  const sent = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'https://skymoni.com/v1/chat/completions');
    sent.push(JSON.parse(options.body));
    return sse();
  };
  t.after(() => { globalThis.fetch = original; });
  const messages = [{ role: 'user', content: [...user.content, { type: 'image', attachment }] }];
  const chunks = await collect(ctx.llm.stream({ provider: PROVIDER, model: 'deepseek-v4.1-flash', messages }));
  assert.ok(chunks.some(chunk => chunk.type === 'finish' && chunk.reason.kind === 'stop'), JSON.stringify(chunks));
  assert.deepEqual(requests, [attachment.attachmentId]);
  const image = sent[0].messages.find(message => message.role === 'user').content.find(part => part.type === 'image_url');
  assert.equal(image?.image_url.url, 'data:image/png;base64,' + png);
});
test('native adapter sends streaming text and tools over ordinary /v1, with no session credential in model body', async t => {
  const { ctx } = await fixture(t); const original = globalThis.fetch; const sent = []; let tool = false;
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'https://skymoni.com/v1/chat/completions');
    const headers = new Headers(options.headers); assert.equal(headers.get('authorization'), `Bearer ${KEY}`);
    sent.push(JSON.parse(options.body)); return sse(tool);
  };
  t.after(() => { globalThis.fetch = original; });
  const chunks = await collect(ctx.llm.stream({ provider: PROVIDER, model: 'fixture-chat', messages: [user] }));
  assert.ok(chunks.some(chunk => chunk.type === 'text-delta' && chunk.text.includes('验收成功')), JSON.stringify(chunks));
  assert.ok(chunks.some(chunk => chunk.type === 'finish' && chunk.reason.kind === 'stop'));
  tool = true;
  const tools = await collect(ctx.llm.stream({ provider: PROVIDER, model: 'fixture-chat', messages: [user], tools: [{ name: 'fixture_tool', description: '验收工具', parameters: { type: 'object', properties: { value: { type: 'integer' } } } }] }));
  assert.ok(tools.some(chunk => chunk.type === 'block-end' && chunk.block.type === 'tool-call'), JSON.stringify(tools));
  assert.equal(sent[0].stream, true); assert.equal(sent[1].tools[0].function.name, 'fixture_tool');
  sent.forEach(assertNoLimit);
});
test('a prepared call cannot regain authority after logout and another login', async t => {
  const { ctx, account, clock } = await fixture(t);
  const prepared = await ctx.llm.prepareCall({ provider: PROVIDER, model: 'fixture-chat' });
  await account.logout(); await account.begin(); await clock.advance(1000);
  const chunks = await collect(prepared.stream({ ...prepared.config, messages: [user] }));
  assert.ok(chunks.some(chunk => chunk.type === 'finish' && ['aborted', 'error'].includes(chunk.reason.kind)), JSON.stringify(chunks));
});
test('revoked website session prevents model network I/O on the next native inference', async t => {
  const { ctx, state } = await fixture(t); state.revoked = true;
  const original = globalThis.fetch; let requests = 0; globalThis.fetch = async () => { requests++; throw Error('No model call permitted'); };
  t.after(() => { globalThis.fetch = original; });
  const chunks = await collect(ctx.llm.stream({ provider: PROVIDER, model: 'fixture-chat', messages: [user] }));
  assert.equal(requests, 0); assert.ok(chunks.some(chunk => chunk.type === 'finish' && ['error', 'aborted'].includes(chunk.reason.kind)));
});
function responseStream() {
  const item = { id: 'message_1', type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Responses 验收成功', annotations: [] }], status: 'completed' };
  const events = [
    { type: 'response.created', response: { id: 'response_fixture', model: 'fixture-responses' } },
    { type: 'response.output_item.added', output_index: 0, item: { ...item, status: 'in_progress', content: [] } },
    { type: 'response.content_part.added', output_index: 0, content_index: 0, item_id: item.id, part: { type: 'output_text', text: '', annotations: [] } },
    { type: 'response.output_text.delta', output_index: 0, content_index: 0, item_id: item.id, delta: 'Responses 验收成功' },
    { type: 'response.output_item.done', output_index: 0, item },
    { type: 'response.completed', response: { id: 'response_fixture', model: 'fixture-responses', status: 'completed', output: [item], usage: { input_tokens: 5, output_tokens: 4, total_tokens: 9, input_tokens_details: { cached_tokens: 0 }, output_tokens_details: { reasoning_tokens: 0 } } } },
  ];
  return new Response(events.map(event => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(''), { headers: { 'Content-Type': 'text/event-stream' } });
}
test('native Responses adapter uses /v1/responses and returns the streamed text', async t => {
  const { ctx, history, usageStore } = await fixture(t); const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'https://skymoni.com/v1/responses');
    assert.equal(new Headers(options.headers).get('authorization'), `Bearer ${KEY}`);
    assertNoLimit(JSON.parse(options.body));
    return responseStream();
  };
  t.after(() => { globalThis.fetch = original; });
  const chunks = await collect(ctx.llm.stream({ provider: PROVIDER, model: 'fixture-responses', messages: [user] }));
  assert.ok(chunks.some(chunk => chunk.type === 'text-delta' && chunk.text.includes('验收成功')), JSON.stringify(chunks));
  assert.ok(chunks.some(chunk => chunk.type === 'finish' && chunk.reason.kind === 'stop'), JSON.stringify(chunks));
  const { rows } = await history.list('7');
  assert.equal(rows.length, 1);
  assert.deepEqual({ ...rows[0], time: 0 }, { time: 0, model: 'fixture-responses', tokens: 9, status: 'done' });
  assert.deepEqual((await createUsageHistory(usageStore).list('7')).rows, rows);
  assert.deepEqual((await history.list('8')).rows, []);
  assert.ok(!JSON.stringify(rows).includes(user.content[0].text));
});
test('logging out aborts a native model stream already in progress', async t => {
  const { ctx, account } = await fixture(t); const original = globalThis.fetch;
  globalThis.fetch = async (_url, options) => new Response(new ReadableStream({ start(controller) {
    controller.enqueue(new TextEncoder().encode('data: ' + JSON.stringify({ id: 'fixture', choices: [{ index: 0, delta: { role: 'assistant', content: '开始' }, finish_reason: null }] }) + '\n\n'));
    options.signal.addEventListener('abort', () => controller.error(new DOMException('Aborted', 'AbortError')), { once: true });
  } }), { headers: { 'Content-Type': 'text/event-stream' } });
  t.after(() => { globalThis.fetch = original; });
  const chunks = [];
  for await (const chunk of ctx.llm.stream({ provider: PROVIDER, model: 'fixture-chat', messages: [user] })) {
    chunks.push(chunk); if (chunk.type === 'text-delta') await account.logout();
  }
  assert.ok(chunks.some(chunk => chunk.type === 'finish' && chunk.reason.kind === 'aborted'), JSON.stringify(chunks));
});
