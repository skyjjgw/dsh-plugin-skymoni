window.__ModuleLoader__.load({
  id: 'dsh-plugin-skymoni',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const PANEL = 'skymoni-account';
    const TITLE = 'Skymoni 账户登录';
    const SITE = 'https://skymoni.com';
    const STYLES = `
.skymoni-panel {
  height:100%; overflow:auto; box-sizing:border-box; padding:30px clamp(16px,4vw,48px) 48px;
  color:var(--dsw-alias-label-primary,#111418); font:14px/1.5 system-ui,"Microsoft YaHei",sans-serif;
  --sky-muted:var(--dsw-alias-label-secondary,#737982);
  --sky-border:var(--dsw-alias-border-l3,#dcdde0);
  --sky-base:var(--dsw-alias-bg-base,#fff);
  --sky-soft:color-mix(in srgb,currentColor 5%,var(--sky-base));
}
.skymoni-panel * { box-sizing:border-box; }
.skymoni-panel .sky-body { max-width:1160px; margin-inline:auto; min-width:0; }
.skymoni-panel h1 { font-size:clamp(25px,3vw,34px); line-height:1.15; margin:0; font-weight:750; }
.skymoni-panel h2 { font-size:17px; font-weight:700; margin:0; }
.skymoni-panel p { margin:4px 0 0; }
.skymoni-panel .sky-muted { color:var(--sky-muted); }
.skymoni-panel .sky-header, .skymoni-panel .sky-flex {
  display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px 16px;
}
.skymoni-panel .sky-header { margin-bottom:20px; align-items:flex-start; }
.skymoni-panel .sky-actions { display:flex; gap:7px; flex-wrap:wrap; align-items:center; }
.skymoni-panel :is(button,select,input) { font:inherit; color:inherit; }
.skymoni-panel :is(.sky-button,select,input) {
  border:1px solid var(--sky-border); border-radius:8px; padding:6px 10px; max-width:100%;
}
.skymoni-panel .sky-button { display:inline-flex; align-items:center; justify-content:center; gap:6px;
  background:transparent; color:inherit; text-decoration:none; cursor:pointer; }
.skymoni-panel .sky-button:hover:not(:disabled), .skymoni-panel :is(select,input,.sky-segments) { background:var(--sky-soft); }
.skymoni-panel :is(.sky-primary, .sky-segments button[aria-pressed="true"]) {
  background:var(--dsw-alias-label-primary,#101216); color:var(--sky-base); border-color:transparent;
}
.skymoni-panel .sky-primary:hover:not(:disabled) { background:var(--dsw-alias-label-primary,#101216); opacity:.86; }
.skymoni-panel button:disabled { opacity:.48; cursor:default; }
.skymoni-panel :focus-visible { outline:2px solid var(--dsw-alias-state-business-primary,#487af8); outline-offset:2px; }
.skymoni-panel .sky-box { border:1px solid var(--sky-border); border-radius:12px; }
.skymoni-panel .sky-balance { background:var(--sky-soft); padding:clamp(18px,3vw,28px); }
.skymoni-panel .sky-amount { display:flex; align-items:center; gap:10px; font-size:clamp(24px,4vw,36px);
  font-weight:720; line-height:1.25; margin-block:8px; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
.skymoni-panel .sky-credit { flex:none; font-size:.8em; line-height:1; }
.skymoni-panel .sky-stats { display:grid; grid-template-columns:1fr 1fr; margin:18px 0 26px; }
.skymoni-panel .sky-stats > div { padding-inline:4px 12px; min-width:0; }
.skymoni-panel .sky-stats > div + div { padding-inline-start:24px; border-inline-start:1px solid var(--sky-border); }
.skymoni-panel .sky-stats dt { color:var(--sky-muted); }
.skymoni-panel .sky-stats dd { margin:4px 0 0; font-size:17px; font-weight:640; overflow-wrap:anywhere; }
.skymoni-panel .sky-checkin, .skymoni-panel .sky-login, .skymoni-panel .sky-subscriptions { padding:15px 18px; }
.skymoni-panel .sky-checkin { margin-block:24px 28px; }
.skymoni-panel .sky-subscriptions { margin-top:20px; }
.skymoni-panel .sky-subscriptions .sky-flex { margin-top:8px; }
.skymoni-panel .sky-checked { font-weight:650; color:var(--dsw-alias-label-primary,#236943); }
.skymoni-panel .sky-section { margin-top:28px; }
.skymoni-panel .sky-section > .sky-flex { margin-bottom:12px; }
.skymoni-panel .sky-scroll { overflow-x:auto; }
.skymoni-panel .sky-calendar { padding:12px 14px; }
.skymoni-panel .sky-grid {
  display:grid; grid-template-columns:22px repeat(var(--sky-weeks),minmax(10px,1fr));
  grid-template-rows:20px repeat(7,clamp(10px,1.6vw,16px)); gap:3px;
}
.skymoni-panel .sky-month, .skymoni-panel .sky-weekday { color:var(--sky-muted); font-size:11px; white-space:nowrap; }
.skymoni-panel .sky-weekday { align-self:center; }
.skymoni-panel .sky-day, .skymoni-panel .sky-swatch {
  background:var(--sky-soft); border:1px solid var(--sky-border); border-radius:3px;
}
.skymoni-panel .sky-day { min-width:0; min-height:0; padding:0; cursor:pointer; }
.skymoni-panel .sky-day[aria-pressed="true"] { outline:2px solid currentColor; outline-offset:0; }
.skymoni-panel :is(.sky-day,.sky-swatch)[data-level="1"] { background:#a5e2b3; border-color:#69bf82; }
.skymoni-panel :is(.sky-day,.sky-swatch)[data-level="2"] { background:#55be75; border-color:#43935a; }
.skymoni-panel :is(.sky-day,.sky-swatch)[data-level="3"] { background:#309450; border-color:#16723b; }
.skymoni-panel :is(.sky-day,.sky-swatch)[data-level="4"] { background:#1a6437; border-color:#144b2b; }
.skymoni-panel .sky-calendar-meta { margin-block:12px 8px; font-size:12px; }
.skymoni-panel .sky-legend { display:flex; align-items:center; gap:4px; font-size:12px; margin-top:9px; }
.skymoni-panel .sky-swatch { width:12px; height:12px; }
.skymoni-panel .sky-segments { display:flex; gap:3px; padding:3px; border-radius:8px; }
.skymoni-panel .sky-segments button { border:0; background:transparent; border-radius:5px; padding:4px 9px; cursor:pointer; }
.skymoni-panel .sky-dates { display:flex; align-items:center; gap:7px; flex-wrap:wrap; }
.skymoni-panel input[type="date"] { min-width:0; width:132px; }
.skymoni-panel .sky-summary { margin:12px 0; }
.skymoni-panel .sky-export-path { overflow-wrap:anywhere; user-select:text; }
.skymoni-panel .sky-empty { text-align:center; padding:26px 12px; }
.skymoni-panel table { width:100%; border-collapse:collapse; text-align:left; }
.skymoni-panel :is(th,td) { padding:8px 12px; overflow-wrap:anywhere; }
.skymoni-panel :is(th,tr + tr) { border-bottom:1px solid var(--sky-border); }
.skymoni-panel .sky-pages { margin-top:10px; }
.skymoni-panel .sky-error { color:var(--dsw-alias-text-danger,#a64221); margin:8px 0; }
.skymoni-panel .sky-account { padding-top:18px; border-top:1px solid var(--sky-border); margin-top:28px; }
@media(max-width:520px) {
  .skymoni-panel .sky-header .sky-actions { width:100%; }
  .skymoni-panel .sky-dates input { width:122px; padding-inline:5px; }
}
`;

    const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const dateAt = (date, days) => new Date(Date.parse(date + 'T00:00:00Z') + days * 86400000).toISOString().slice(0, 10);
    const formatter = new Intl.NumberFormat('zh-CN');
    const number = value => typeof value === 'number' ? formatter.format(value) :
      typeof value === 'string' && /^-?\d+$/.test(value) ? formatter.format(BigInt(value)) : '—';
    const button = (text, props) => h('button', { type: 'button', className: 'sky-button', ...props }, text);
    const link = (text, path, extra = {}) => h('a', {
      className: 'sky-button', href: SITE + path, target: '_blank', rel: 'noopener noreferrer', ...extra,
    }, text);

    function Avatar({ size = 18 }) {
      const shape = { position: 'absolute', left: '50%', transform: 'translateX(-50%)', background: 'currentColor' };
      return h('span', { 'aria-hidden': true, style: {
        display: 'inline-block', position: 'relative', boxSizing: 'border-box', width: size, height: size,
        border: '1.2px solid currentColor', borderRadius: '50%', flexShrink: 0,
      } },
      h('span', { style: { ...shape, top: '19%', width: '29%', height: '29%', borderRadius: '50%' } }),
      h('span', { style: { ...shape, top: '55%', width: '54%', height: '23%', borderRadius: '50% 50% 25% 25%' } }));
    }

    async function call(ctx, action, signal, payload = {}) {
      const result = await ctx.connection.rpc.call('/api', `skymoni-account/${action}`, payload, signal);
      if (!result.ok) throw new Error(result.error.message);
      return result.value;
    }

    const LABEL_SLOT = 'conversation.input.model.label';
    const MODEL_CSS = `
.sky-model-row {
  display:inline-flex; vertical-align:middle; align-items:center; gap:7px;
  width:min(332px, calc(100vw - 78px)); max-width:100%; height:18px;
  container:sky-row / inline-size; white-space:nowrap;
}
.sky-model-row > svg { flex:none; }
.sky-model-name { min-width:0; text-overflow:ellipsis; overflow:hidden; font-size:13px; font-weight:400; }
.sky-model-tag {
  flex:none; font-size:10px; font-weight:400; line-height:16px; padding:0 3px; border-radius:3px;
  color:light-dark(#076b48,#65e5b3); background:rgb(0 184 125 / 14%);
}
.sky-model-period { color:light-dark(#214fa4,#9acbff); background:rgb(66 133 244 / 15%); }
.sky-model-price { margin-inline-start:auto; flex:none; font-size:11px; font-weight:400;
  font-variant-numeric:tabular-nums; color:var(--dsw-alias-label-secondary,#868990); }
[role="menuitemradio"][aria-checked="true"]:has(.sky-model-row) > :last-child {
  color:light-dark(#08865a,#21d996);
}
.sky-model-short { display:none; }
@container sky-row (max-width:309px) {
  .sky-model-period, .sky-model-long .sky-model-tag, .sky-model-full { display:none; }
  .sky-model-short { display:inline; }
}
@container sky-row (max-width:268px) { .sky-model-tag:not(.sky-model-sale) { display:none; } }
@container sky-row (max-width:251px) { .sky-model-sale { display:none; } }
@container sky-row (max-width:188px) { .sky-model-price { display:none; } }
`;

    // Paths from @lobehub/icons (MIT, see THIRD_PARTY.md).
    const brandPaths = {
      deepseek: 'M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z',
      claude: 'M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z',
      gpt: 'M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z',
      grok: 'M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815',
      gemini: 'M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z',
    };
    function ModelIcon({ id }) {
      const brand = id.toLowerCase().split('-')[0];
      const path = Object.hasOwn(brandPaths, brand) && brandPaths[brand];
      const color = path && { deepseek: '#4d71ff', claude: '#d97757', gemini: '#6489fa' }[brand];
      return h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', 'aria-hidden': true },
        path ? h('path', { d: path, fill: color || 'currentColor', fillRule: 'evenodd' })
          : h('path', { d: 'M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10', fill: 'none',
            stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round', opacity: .85 }));
    }

    // One RPC and one expiry timer for the whole visible menu. Prices never
    // block rendering, searching or selecting the host's actual model rows.
    function labelStore(ctx) {
      const listeners = new Set();
      let snapshot = new Map(), timer, request;
      async function load() {
        const current = request = new AbortController();
        let result;
        try { result = await call(ctx, 'modelLabels', current.signal); }
        catch { /* Leave the native model usable while the site is offline. */ }
        if (current.signal.aborted) return;
        request = undefined;
        snapshot = new Map((result?.labels ?? []).map(row => [row.id, row]));
        const ttl = result?.expiresAt - Date.now();
        timer = setTimeout(load, Number.isFinite(ttl) ? Math.max(1000, Math.min(ttl, 300000)) : 30000);
        for (const notify of listeners) notify();
      }
      return {
        subscribe(notify) {
          listeners.add(notify);
          if (listeners.size === 1) void load();
          return () => {
            listeners.delete(notify);
            if (!listeners.size) {
              request?.abort();
              clearTimeout(timer);
              snapshot = new Map();
            }
          };
        },
        read: () => snapshot,
      };
    }

    function ModelRow({ model, store }) {
      const info = React.useSyncExternalStore(store.subscribe, store.read).get(model.id);
      const { tag, period, price } = info ?? {};
      const detail = price?.endsWith('/M') ? '每百万输入 Token' : price?.endsWith('x') ? '相对官方参考价' : '';
      const title = [model.name, tag, period, price && detail + price].filter(Boolean).join(' · ');
      return h('span', { className: 'sky-model-row' + (model.name.length > 23 ? ' sky-model-long' : ''), title },
        h('style', { href: 'dsh-plugin-skymoni/models-030', precedence: 'default' }, MODEL_CSS),
        h(ModelIcon, { id: model.id }),
        h('span', { className: 'sky-model-name' }, model.name),
        tag === '模型限时免费' ? h('span', { className: 'sky-model-tag sky-model-sale' },
          h('span', { className: 'sky-model-full' }, tag), h('span', { className: 'sky-model-short' }, '限免'))
          : tag && h('span', { className: 'sky-model-tag' }, tag),
        period && h('span', { className: 'sky-model-tag sky-model-period' }, period),
        price && h('span', { className: 'sky-model-price' }, price));
    }

    // The host has a single shared label slot. Keep existing badges and their
    // locale/placement outside the Skymoni options, including in the trigger.
    function registerModelLabels(ctx) {
      const store = labelStore(ctx);
      let Tag;
      return ctx.slots.register({ name: LABEL_SLOT, priority: 100 }, ({ provider, model, placement }) => {
        if (provider.id === PANEL && placement === 'option') return h(ModelRow, { model, store });
        if (!model.badge) return model.name;
        if (!Tag) {
          try { Tag = require('@deepseek-ai/dsh-client-ui-primitives/client').Tag; }
          catch { Tag = require('@deepseek-ai/dsh-client-ui-primitives').Tag; }
        }
        const badge = h(Tag, { tone: model.badge.tone }, ctx.locale.resolveText(model.badge.text));
        return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 4, maxWidth: '100%' } },
          placement === 'trigger' && badge,
          h('span', { style: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' } }, model.name),
          placement !== 'trigger' && badge);
      });
    }

    function Checkin({ state, phase, busy, act, returning }) {
      const info = state.checkin;
      let detail = '正在读取签到状态…';
      if (state.checkinError) detail = state.checkinError;
      else if (info?.enabled === false) detail = '签到功能暂未开放。';
      else if (info?.enabled) {
        detail = `本月已签到 ${info.monthCount} 天 · 累计 ${info.totalCount} 天`;
        if (info.checkedIn && info.awardLabel && info.awardLabel !== '—') detail += ` · 今日获得 ${info.awardLabel}`;
        if (info.requiresVerification && !info.checkedIn) detail += ' · 今日需在官网完成验证';
      }
      return h('section', { className: 'sky-box sky-checkin sky-flex', 'aria-labelledby': 'sky-checkin-title' },
        h('div', null, h('h2', { id: 'sky-checkin-title' }, '每日签到'),
          h('p', { role: 'status', className: state.checkinError ? 'sky-error' : 'sky-muted' }, detail)),
        h('div', { className: 'sky-actions' },
          link(info?.requiresVerification && !info.checkedIn ? '去官网验证并签到' : '签到记录', '/checkin', {
            onClick: () => { returning.current = true; },
          }),
          info?.enabled && (info.checkedIn
            ? h('span', { className: 'sky-checked' }, '✓ 今日已签到')
            : !info.requiresVerification && button(phase === 'checkin' ? '正在签到…' : '立即签到', {
              className: 'sky-button sky-primary', disabled: busy, onClick: () => act('checkin'),
            }))));
    }

    function Calendar({ activity, today, selected, choose }) {
      const [days, setDays] = React.useState(365);
      const [metric, setMetric] = React.useState('requests');
      const [focused, setFocused] = React.useState(null);
      const start = dateAt(today, 1 - days);
      const offset = (new Date(start + 'T00:00:00Z').getUTCDay() + 6) % 7;
      const weeks = Math.ceil((offset + days) / 7);
      const dates = Array.from({ length: days }, (_, index) => dateAt(start, index));
      const cells = dates.map(date => activity.get(date)?.[metric] ?? 0);
      const max = Math.max(1, ...cells);
      const active = dates.filter(date => activity.has(date));
      const requests = active.reduce((total, date) => total + activity.get(date).requests, 0);
      const keyboardDate = [focused, selected, today].find(date => date && date >= start && date <= today);
      const months = new Map();
      for (const [index, date] of dates.entries()) {
        if (index === 0 || date.endsWith('-01')) months.set(Math.floor((index + offset) / 7), Number(date.slice(5, 7)));
      }
      function move(event, date) {
        const direction = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (!direction) return;
        event.preventDefault();
        const nextDate = dateAt(date, direction);
        event.currentTarget.parentElement.querySelector(`[data-date="${nextDate}"]`)?.focus();
      }
      return h('section', { className: 'sky-section', 'aria-labelledby': 'sky-calendar-title' },
        h('div', { className: 'sky-flex' },
          h('div', null, h('h2', { id: 'sky-calendar-title' }, '使用日历'),
            h('p', { className: 'sky-muted' }, `${number(active.length)} 个活跃日 · ${number(requests)} 次已记录请求`)),
          h('div', { className: 'sky-actions' },
            h('select', { 'aria-label': '日历时间范围', value: days, onChange: event => setDays(Number(event.target.value)) },
              h('option', { value: 365 }, '近一年'), h('option', { value: 90 }, '近 90 天')),
            h('select', { 'aria-label': '日历统计指标', value: metric, onChange: event => setMetric(event.target.value) },
              h('option', { value: 'requests' }, '请求次数'), h('option', { value: 'tokens' }, '已知 Token 用量')))),
        h('div', { className: 'sky-flex sky-muted sky-calendar-meta' }, h('span', null, `${start} — ${today}`), h('span', null, '本机记录')),
        h('div', { className: 'sky-box sky-scroll sky-calendar' },
          h('div', { className: 'sky-grid', style: { '--sky-weeks': weeks, minWidth: 22 + 13 * weeks } },
            [...months].map(([col, month]) => h('span', { key: col, className: 'sky-month', style: { gridArea: `1 / ${col + 2}` } }, `${month}月`)),
            ['一', '三', '五'].map((label, index) => h('span', { key: label, className: 'sky-weekday', style: { gridArea: `${2 + 2 * index} / 1` } }, label)),
            dates.map((date, index) => {
              const cell = index + offset;
              const value = cells[index];
              const level = value === 0 ? 0 : Math.ceil(value * 4 / max);
              const description = `${date} · ${number(value)} ${metric === 'requests' ? '次请求' : '已知 tokens'}`;
              return h('button', { key: date, type: 'button', className: 'sky-day', 'data-level': level, 'data-date': date,
                title: description, 'aria-label': description, 'aria-pressed': selected === date,
                tabIndex: keyboardDate === date ? 0 : -1, style: { gridArea: `${cell % 7 + 2} / ${Math.floor(cell / 7) + 2}` },
                onClick: () => choose(date), onFocus: () => setFocused(date), onKeyDown: event => move(event, date) });
            }))),
        h('div', { className: 'sky-muted sky-legend', 'aria-hidden': true }, '少',
          [0, 1, 2, 3, 4].map(level => h('span', { key: level, className: 'sky-swatch', 'data-level': level })), '多'),
        h('p', { className: 'sky-muted' }, '点击日期查看当天明细，方向键切换日期。'));
    }

    const statuses = { done: '完成', aborted: '取消', error: '失败' };
    function Usage({ usage, error, onRetry, onExport }) {
      const today = dateKey(new Date());
      const [range, setRange] = React.useState({ start: dateAt(today, -6), end: today });
      const [preset, setPreset] = React.useState(7);
      const [page, setPage] = React.useState(1);
      const [exporting, setExporting] = React.useState(false);
      const [saved, setSaved] = React.useState(null);
      const [exportError, setExportError] = React.useState('');
      const previous = React.useRef(null);
      const items = usage?.rows ?? [];
      const activity = new Map();
      for (const row of items) {
        const date = dateKey(new Date(row.time));
        const day = activity.get(date) ?? { requests: 0, tokens: 0 };
        day.requests++;
        day.tokens += row.tokens ?? 0;
        activity.set(date, day);
      }
      const valid = Boolean(range.start && range.end && range.start <= range.end);
      const rows = valid ? items.filter(row => {
        const date = dateKey(new Date(row.time));
        return date >= range.start && date <= range.end;
      }) : [];
      const known = rows.reduce((sum, row) => sum + (row.tokens ?? 0), 0);
      const unknown = rows.filter(row => row.tokens == null).length;
      const selected = range.start === range.end ? range.start : null;
      const pages = Math.max(1, Math.ceil(rows.length / 20));
      const currentPage = Math.min(page, pages);
      function selectPreset(days) {
        previous.current = null;
        setPreset(days); setRange({ start: dateAt(today, 1 - days), end: today }); setPage(1);
      }
      function selectDay(date) {
        if (selected === date && previous.current) {
          setRange(previous.current.range); setPreset(previous.current.preset); previous.current = null;
        } else {
          previous.current ??= { range, preset };
          setRange({ start: date, end: date }); setPreset(null);
        }
        setPage(1);
      }
      const dateField = (key, label) => h('input', { type: 'date', 'aria-label': label, value: range[key],
        onChange: event => { previous.current = null; setRange({ ...range, [key]: event.target.value }); setPreset(null); setPage(1); } });
      async function save() {
        setExporting(true);
        setSaved(null);
        setExportError('');
        try { setSaved(await onExport(range)); }
        catch (problem) { setExportError(problem.message); }
        finally { setExporting(false); }
      }
      let details;
      if (!valid) details = '请选择有效的起止日期。';
      else if (error) details = error;
      else if (!usage) details = '正在读取本机用量…';
      else if (!rows.length) details = '这个时间段暂无用量记录';
      return h(React.Fragment, null,
        usage && h(Calendar, { activity, today, selected, choose: selectDay }),
        h('section', { className: 'sky-section', 'aria-labelledby': 'sky-detail-title' },
          h('div', { className: 'sky-flex' },
            h('div', null, h('h2', { id: 'sky-detail-title' }, '用量明细'),
              h('p', { className: 'sky-muted' }, '本机 Skymoni 插件请求 · 实际扣分以账户账单为准')),
            button(exporting ? '正在导出…' : '导出', { disabled: exporting || !rows.length, onClick: save })),
          saved && h('p', { role: 'status', className: 'sky-export-path' }, `已导出 ${number(saved.count)} 条记录到 ${saved.path}`),
          exportError && h('p', { role: 'alert', className: 'sky-error' }, exportError),
          h('div', { className: 'sky-flex' },
            h('div', { role: 'group', 'aria-label': '用量日期范围', className: 'sky-segments' },
              [[1, '今天'], [7, '7 天'], [30, '30 天']].map(([days, label]) => button(label, {
                key: days, className: undefined, 'aria-pressed': preset === days, onClick: () => selectPreset(days),
              }))),
            h('div', { className: 'sky-dates sky-muted' }, dateField('start', '用量开始日期'), '至', dateField('end', '用量结束日期'))),
          usage && valid && h('div', { className: 'sky-muted sky-summary' },
            `已记录 ${number(rows.length)} 次请求　已知用量 ${number(known)} tokens${unknown ? `　${number(unknown)} 次未报告用量` : ''}`),
          usage?.limited && h('p', { className: 'sky-muted' }, '本机保留最近 5,000 条用量记录。'),
          usage?.incomplete && h('p', { className: 'sky-error', role: 'status' }, '部分请求的用量未能写入本机。'),
          details ? h('div', { className: 'sky-box sky-empty', role: 'status' }, details, error && h('p', null, button('重新读取', { onClick: onRetry })))
            : h('div', { className: 'sky-box sky-scroll' }, h('table', null,
              h('thead', null, h('tr', null, ['时间', '模型', 'Tokens', '状态'].map(label => h('th', { key: label, scope: 'col' }, label)))),
              h('tbody', null, rows.slice((currentPage - 1) * 20, currentPage * 20).map((row, index) => h('tr', { key: index },
                h('td', null, new Date(row.time).toLocaleString('zh-CN', { hour12: false })),
                h('td', null, row.model), h('td', null, number(row.tokens)), h('td', null, statuses[row.status])))))),
          pages > 1 && h('div', { className: 'sky-flex sky-pages' }, h('span', { className: 'sky-muted' }, `第 ${currentPage} / ${pages} 页`),
            h('div', { className: 'sky-actions' },
              button('上一页', { disabled: currentPage === 1, onClick: () => setPage(currentPage - 1) }),
              button('下一页', { disabled: currentPage === pages, onClick: () => setPage(currentPage + 1) })))));
    }

    function AccountPanel({ ctx }) {
      const [state, setState] = React.useState(null);
      const [error, setError] = React.useState('');
      const [phase, setPhase] = React.useState('');
      const [usage, setUsage] = React.useState(null);
      const [usageError, setUsageError] = React.useState('');
      const revision = React.useRef(0);
      const lifetime = React.useRef(null);
      const working = React.useRef(false);
      const returning = React.useRef(false);

      React.useEffect(() => {
        const controller = new AbortController();
        lifetime.current = controller;
        call(ctx, 'state', controller.signal).then(value => {
          if (!controller.signal.aborted) setState(value);
        }).catch(() => {
          if (!controller.signal.aborted) setError('账户连接暂时不可用，请重试。');
        });
        return () => { controller.abort(); revision.current++; };
      }, [ctx]);

      const authorizing = state?.authorizing === true;
      React.useEffect(() => {
        if (!authorizing) return;
        const controller = new AbortController();
        let timer;
        async function read() {
          const previous = revision.current;
          try {
            const value = await call(ctx, 'state', controller.signal);
            if (!controller.signal.aborted && previous === revision.current && !working.current) {
              setState(value);
              setError('');
            }
          } catch {
            if (!controller.signal.aborted) setError('账户连接暂时不可用，正在重试。');
          }
          if (!controller.signal.aborted) timer = setTimeout(read, 1500);
        }
        timer = setTimeout(read, 1500);
        return () => { controller.abort(); clearTimeout(timer); };
      }, [ctx, authorizing]);

      const act = React.useCallback(async function (action) {
        if (working.current) return;
        const signal = lifetime.current?.signal;
        if (!signal || signal.aborted) return;
        working.current = true;
        revision.current++;
        setPhase(action);
        setError('');
        try {
          const value = await call(ctx, action, signal);
          if (signal.aborted) return;
          setState(value);
          if (!value.signedIn) {
            setUsage(null);
            setUsageError('');
          } else if (action === 'dashboard') {
            setUsageError('');
            try {
              const report = await call(ctx, 'usage', signal);
              if (!signal.aborted) setUsage(report);
            } catch {
              if (!signal.aborted) {
                setUsage(null);
                setUsageError('本机用量暂时无法读取。');
              }
            }
          }
        } catch (problem) {
          if (!signal.aborted) setError(problem.message);
        } finally {
          working.current = false;
          if (!signal.aborted) setPhase('');
        }
      }, [ctx]);
      const signedIn = state?.signedIn === true;
      React.useEffect(() => {
        if (signedIn) void act('dashboard');
      }, [signedIn, act]);
      React.useEffect(() => {
        if (!signedIn) return;
        function refreshOnReturn() {
          if (!returning.current || working.current) return;
          returning.current = false;
          void act('dashboard');
        }
        window.addEventListener('focus', refreshOnReturn);
        return () => window.removeEventListener('focus', refreshOnReturn);
      }, [signedIn, act]);

      const busy = Boolean(phase || state?.busy);
      const action = (label, id, className) => button(label, { disabled: busy, onClick: () => act(id), className: className ?? 'sky-button' });
      let content;
      if (authorizing) {
        const authorization = state.authorization;
        content = h('div', { className: 'sky-box sky-login' },
          h('p', null, '请在浏览器使用 skymoni.com 的签到账户确认授权。'),
          h('div', { className: 'sky-actions sky-section' },
            authorization && link('打开 Skymoni 授权页', '', { href: authorization.url, className: 'sky-button sky-primary' }),
            action('取消登录', 'cancel')));
      } else if (signedIn) {
        content = h(React.Fragment, null,
          h('div', { className: 'sky-balance sky-box sky-flex' },
            h('div', null, h('b', null, '可用积分'),
              h('div', { className: 'sky-amount' }, h('span', { className: 'sky-credit', 'aria-hidden': true }, '✧'),
                h('span', { 'aria-live': 'polite' }, state.balanceLabel)),
              h('p', { className: 'sky-muted' }, `Skymoni 账户余额${state.subscriptions?.length ? ' · 订阅额度单独列出' : ''}`),
              state.walletError && h('p', { className: 'sky-error', role: 'alert' }, state.walletError)),
            link('管理积分', '/wallet', { className: 'sky-button sky-primary', onClick: () => { returning.current = true; } })),
          h('dl', { className: 'sky-stats' },
            h('div', null, h('dt', null, '累计消耗'), h('dd', null, state.usedLabel)),
            h('div', null, h('dt', null, '累计请求'), h('dd', null, number(state.wallet?.requestCount)))),
          state.subscriptions?.length > 0 && h('section', { className: 'sky-box sky-subscriptions' },
            h('h2', null, '订阅额度'), h('p', { className: 'sky-muted' }, '剩余 / 总额度'),
            state.subscriptions.map(item => h('div', { className: 'sky-flex', key: item.id },
              h('span', null, `方案 ${item.plan}`, item.expiresAt > 0 && ` · ${new Date(item.expiresAt * 1000).toLocaleDateString('zh-CN')} 到期`),
              h('strong', null, item.label)))),
          h(Checkin, { state, phase, busy, act, returning }),
          h(Usage, { key: state.user?.id, usage, error: usageError, onRetry: () => act('dashboard'),
            onExport: range => call(ctx, 'exportUsage', lifetime.current?.signal, range) }),
          h('section', { className: 'sky-account sky-flex', 'aria-labelledby': 'sky-account-title' },
            h('div', null, h('h2', { id: 'sky-account-title' }, 'Skymoni 账户'),
              h('p', { className: 'sky-muted' }, `已登录 ${state.user?.name || 'Skymoni 账户'} · 已连接 ${state.models.length} 个模型`)),
            h('div', { className: 'sky-actions' }, action('刷新模型', 'refresh'), action('退出账户', 'logout'))));
      } else if (state) {
        content = h('div', { className: 'sky-box sky-login' },
          h('p', null, '登录 Skymoni 后可查看余额、签到，并在 DSH 中选择 Skymoni 模型。'),
          h('div', { className: 'sky-actions sky-section' }, action('使用 Skymoni 账户登录', 'login', 'sky-button sky-primary')));
      } else if (!error) {
        content = h('p', { role: 'status' }, '正在连接…');
      }

      return h('section', { 'aria-labelledby': 'skymoni-account-title', className: 'skymoni-panel' },
        h('style', null, STYLES),
        h('div', { className: 'sky-body' },
          h('header', { className: 'sky-header' },
            h('h1', { id: 'skymoni-account-title' }, '用量管理'),
            signedIn && h('div', { className: 'sky-actions' }, action(phase === 'dashboard' ? '正在刷新…' : '刷新', 'dashboard'))),
          (error || state?.error) && h('p', { role: 'alert', className: 'sky-error' }, error || state.error.message),
          content,
          error && !state && action('重新连接', 'state')));
    }

    return {
      inject: ['connection', 'slots', 'locale'],
      apply(ctx) {
        ctx.slots.inject(LABEL_SLOT, () => registerModelLabels(ctx));
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL }, () => h(AccountPanel, { ctx })));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL, order: -10, label: TITLE,
        }, Avatar));
      },
    };
  },
});
