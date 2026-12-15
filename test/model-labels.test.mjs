import test from 'node:test';
import assert from 'node:assert/strict';
import { createLabelCatalog, modelLabel } from '../lib/model-labels.js';

const evening = Date.parse('2026-12-15T19:00:00+08:00');
const refs = {
  cny_per_credit: 0.1, claude: { 'claude-opus-5-5': [4, 20] },
  domestic: {
    flash: { kind: 'peak', currency: 'USD', tiers: { peak: { p: 0.3, c: 1.2 }, off_peak: { p: 0.15, c: 0.6 } } },
    code: { kind: 'flat', currency: 'CNY', tiers: { base: { p: 1, c: 4 } } },
  },
};
const flash = {
  model_name: 'flash', tags: 'DeepSeek,文本推理,moni计费',
  billing_expr: '(hour("Asia/Shanghai") >= 9 && hour("Asia/Shanghai") < 12) || (hour("Asia/Shanghai") >= 14 && hour("Asia/Shanghai") < 18) ? tier("peak", p * 3.36 + c * 13.44 + cr * 0.0672) : tier("off_peak", p * 1.68 + c * 6.72 + cr * 0.0336)',
};
const quote = (item, now = evening) => modelLabel(item, refs, 7, 1, now);
test('labels use matching official rates and Beijing clock intervals, independent of the machine time zone', () => {
  assert.deepEqual(quote(flash), { tag: '文本推理', period: '空闲', price: '0.16x' });
  for (const [time, expected] of [['08:59', '空闲'], ['09:00', '高峰'], ['12:00', '空闲'], ['14:00', '高峰'], ['18:00', '空闲']]) {
    assert.equal(quote(flash, Date.parse('2026-12-15T' + time + ':00+08:00')).period, expected);
  }
  assert.equal(quote({ ...flash, billing_expr: flash.billing_expr.replace('13.44', '20') }).price, '动态计费');
  assert.equal(quote({ ...flash, billing_expr: 'weekday("Asia/Shanghai") < 5 && ' + flash.billing_expr }).period, undefined);
});
test('fixed, per-token, free and reference prices are distinct, unsupported expressions never look free', () => {
  assert.equal(quote({ model_name: 'code', billing_expr: 'tier("base", (p + cc + cc1h) * 5 + c * 20 + cr * 0.1)' }).price, '¥0.5/M');
  assert.equal(quote({ model_name: 'gpt', billing_expr: 'tier("request", fixed(0.79))' }).price, '¥0.079/次');
  assert.equal(quote({ model_name: 'BAAI/bge-m3', quota_type: 0, model_ratio: 0 }).price, '¥0/M');
  const claude = { model_name: 'claude-opus-5-5-token', tags: 'Anthropic,编程推理,标准', billing_expr: 'tier("standard", p * 64.4 + c * 322)' };
  assert.equal(quote(claude).tag, '编程推理');
  assert.equal(quote(claude).price, '0.23x');
  assert.equal(modelLabel(claude, refs, 7, 2, evening).price, '0.46x');
  assert.equal(quote({ ...flash, billing_expr: 'unknown(p)' }).price, '动态计费');
  assert.equal(modelLabel(claude, {}, 7, 1, evening).price, '动态计费');
});
test('public price reads coalesce, omit authorization, filter by account and expire with the promotion', async () => {
  let now = evening;
  const end = now + 35000;
  const promotion = { title: '模型限时免费', start_at: now / 1000, end_at: end / 1000, multiplier: 0 };
  const calls = [];
  const api = createLabelCatalog(async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith('/api/status')) return Response.json({ data: { reference_usd_cny: 7, private: 'hidden' } });
    if (url.endsWith('/pricing-reference.json')) return Response.json(refs);
    return Response.json({ success: true, group_ratio: { default: 1 }, data: [
      { ...flash, promotion }, { ...flash, model_name: 'not-allowed' }, null,
    ] });
  }, () => now);
  const state = { user: { group: 'default' }, models: [{ id: 'flash' }] };
  const [a, b] = await Promise.all([api.read(state), api.read({ models: [] })]);
  assert.deepEqual(a, { labels: [{ id: 'flash', tag: '模型限时免费', price: '动态计费' }], expiresAt: end });
  assert.deepEqual(b.labels, []);
  assert.equal(calls.length, 3);
  for (const { url, options } of calls) {
    assert.equal(new URL(url).origin, 'https://skymoni.com');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(new Headers(options.headers).has('Authorization'), false);
  }
  now = end;
  assert.equal((await api.read(state)).labels[0].tag, '文本推理');
  assert.equal(calls.length, 6);
  api.dispose();
});
test('an unavailable price endpoint does not fail catalog access', async () => {
  const api = createLabelCatalog(async () => { throw Error('offline'); });
  assert.deepEqual((await api.read({ models: [{ id: 'flash' }] })).labels, []);
  api.dispose();
});
