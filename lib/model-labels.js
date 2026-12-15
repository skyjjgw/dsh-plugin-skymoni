import { ORIGIN, object } from './protocol.js';

const amount = n => Number.isFinite(n) && n >= 0;
const positive = n => amount(n) && n > 0;
const money = (value, unit) => !amount(value) ? '动态计费'
  : value > 0 && value < 0.0001 ? '<¥0.0001/' + unit : '¥' + Number(value.toFixed(4)) + '/' + unit;

// Recognize the site's simple time bands only. More complex calendars and
// arbitrary billing expressions are never executed or labelled as off-peak.
function timeBand(condition, now) {
  const hour = new Date(now + 8 * 3600000).getUTCHours();
  const intervals = condition.split('||').map(part =>
    /^\(hour\("Asia\/Shanghai"\)>=(\d{1,2})&&hour\("Asia\/Shanghai"\)<(\d{1,2})\)$/.exec(part));
  if (!intervals.every(m => m && +m[1] < +m[2] && +m[2] <= 24)) return '';
  return intervals.some(([, start, end]) => hour >= +start && hour < +end) ? '高峰' : '空闲';
}

function quote(item, refs, exchange, ratio, now) {
  const expr = typeof item.billing_expr === 'string' ? item.billing_expr.replace(/\s+/g, '') : '';
  const factor = positive(refs?.cny_per_credit) && amount(ratio) ? refs.cny_per_credit * ratio : NaN;
  const dynamic = { price: '动态计费' };
  if (!expr) {
    if (item.billing_mode === 'tiered_expr') return dynamic;
    if (item.quota_type === 1 && amount(item.model_price)) return { price: money(item.model_price * factor, '次') };
    if (item.quota_type === 0 && amount(item.model_ratio)) return { price: money(item.model_ratio * 2 * factor, 'M') };
    return dynamic;
  }
  const fixed = /^tier\("request",fixed\((\d+(?:\.\d+)?)\)\)$/.exec(expr);
  if (fixed) return { price: money(+fixed[1] * factor, '次') };

  const id = item.model_name;
  const policy = refs?.domestic?.[id];
  const [condition, body] = expr.split('?');
  const period = body && policy?.kind === 'peak' ? timeBand(condition, now) : '';
  const parts = (body ?? expr).split(':');
  if (parts.length !== (body ? 2 : 1) || (body && !period && !/^len<=\d+$/.test(condition))) return dynamic;
  const tiers = parts.map(part => /^tier\("([\w-]+)",(?:p|\(p\+cc\+cc1h\))\*(\d+(?:\.\d+)?)\+c\*(\d+(?:\.\d+)?)(?:\+(?:cr|cc|cc1h)\*\d+(?:\.\d+)?)*\)$/.exec(part));
  if (tiers.some(t => !t) || (period && (tiers[0][1] !== 'peak' || tiers[1][1] !== 'off_peak'))) return dynamic;
  const [input, output] = refs?.claude?.[id.replace(/-token$/, '')] ?? [];
  const rates = tiers.map(([, name, p, c]) => {
    const ref = policy?.tiers?.[name] ?? { p: input, c: output };
    if (policy?.currency === 'CNY' || !positive(exchange) || !positive(ref.p) || !positive(ref.c)) return null;
    const rate = +p * factor / exchange / ref.p;
    return positive(rate) && Math.abs(rate - +c * factor / exchange / ref.c) < 0.0001 ? rate.toFixed(2) : null;
  });
  if (rates[0] && +rates[0] > 0 && rates.every(rate => rate === rates[0])) {
    return { period, price: Number(rates[0]) + 'x' };
  }
  if (tiers.length === 1) return { price: money(+tiers[0][2] * factor, 'M') };
  return dynamic;
}

export function modelLabel(item, refs, exchange, ratio, now) {
  const tags = typeof item.tags === 'string' ? item.tags.split(',').map(t => t.trim()) : [];
  const tag = tags.find(t => ['文本推理', '编程推理', '结构化决策', '多模态', '图像生成'].includes(t)) ?? '';
  const sale = item.promotion;
  if (object(sale)) {
    if (sale.start_at * 1000 <= now && now < sale.end_at * 1000) {
      const title = typeof sale.title === 'string' && sale.title.trim().length <= 16 ? sale.title.trim() : '';
      return { tag: title || (sale.multiplier === 0 ? '限时免费' : '限时优惠'), price: '动态计费' };
    }
    return { tag, price: '动态计费' };
  }
  return { tag, ...quote(item, refs, exchange, ratio, now) };
}

async function publicJSON(fetch, path, signal) {
  const response = await fetch(ORIGIN + path, {
    signal, credentials: 'omit', redirect: 'error', headers: { Accept: 'application/json' },
  });
  if (!response.ok || !response.body) throw Error('No pricing data');
  const chunks = [];
  let length = 0;
  for await (const bytes of response.body) {
    length += bytes.length;
    if (length > 1048576) throw Error('Oversize pricing data');
    chunks.push(bytes);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

// Public prices are optional. This cache never owns credentials or model access.
export function createLabelCatalog(fetch = globalThis.fetch, now = Date.now) {
  let pending, cached;
  const controller = new AbortController();
  async function load() {
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(4500)]);
    const [prices, refs, status] = await Promise.all(['/api/pricing', '/pricing-reference.json', '/api/status']
      .map(path => publicJSON(fetch, path, signal).catch(() => null)));
    const rows = prices?.success === true && Array.isArray(prices.data) ? prices.data : [];
    const time = now();
    let expiresAt = Math.min(time + (rows.length && refs && status ? 300000 : 30000), (Math.floor(time / 3600000) + 1) * 3600000);
    for (const item of rows) {
      const end = item?.promotion?.end_at * 1000;
      if (end > time) expiresAt = Math.min(expiresAt, end);
    }
    return { rows, ratios: prices?.group_ratio, refs, exchange: status?.data?.reference_usd_cny, expiresAt };
  }
  return {
    async read({ user, models }) {
      if (!cached || cached.expiresAt <= now()) {
        pending ??= load().finally(() => { pending = null; });
        cached = await pending;
      }
      const { rows, ratios, refs, exchange, expiresAt } = cached;
      const allowed = new Set(models.map(model => model.id));
      const labels = [];
      for (const item of rows) {
        if (!allowed.has(item?.model_name)) continue;
        const ratio = ratios?.[user?.group || 'default'];
        try { labels.push({ id: item.model_name, ...modelLabel(item, refs, exchange, ratio, now()) }); }
        catch { /* A malformed public row must not hide any model. */ }
      }
      return { labels, expiresAt };
    },
    dispose() { controller.abort(); },
  };
}
