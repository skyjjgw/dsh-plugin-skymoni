import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8');
function mount({ legacy = false } = {}) {
  let factory;
  const slots = new Map(), calls = [];
  const React = {
    createElement(type, props, ...children) { return { type, props, children }; },
    useSyncExternalStore(_subscribe, read) { return read(); },
  };
  const window = { __ModuleLoader__: { load(mod) { factory = mod.factory; } } };
  runInNewContext(source, { window, AbortController, setTimeout, clearTimeout });
  const plugin = factory(name => {
    if (name === 'react') return React;
    if (name === '@deepseek-ai/dsh-client-ui-primitives' + (legacy ? '' : '/client')) return { Tag: 'native-tag' };
    throw Error('Unknown module ' + name);
  });
  plugin.apply({
    slots: {
      inject: (_name, register) => register(),
      register(options, component) { slots.set(options.name, component); },
    },
    locale: { resolveText: text => text.zh },
    connection: { rpc: { async call(channel, endpoint, payload, signal) {
      calls.push({ channel, endpoint, payload, signal });
      return { ok: true, value: { labels: [{ id: 'flash', tag: '文本推理', period: '高峰', price: '0.16x' }], expiresAt: Date.now() + 60000 } };
    } } },
  });
  const render = (id, placement = 'option', badge) => slots.get('conversation.input.model.label')({
    provider: { id }, model: { id: 'flash', name: 'Flash', badge }, placement, selected: true,
  });
  return { render, calls, slots };
}
test('only Skymoni menu rows load labels, sharing the request and preserving account controls', async () => {
  const { render, calls, slots } = mount();
  assert.ok(slots.has('main') && slots.has('sidebar.panellist'));
  assert.equal(render('other'), 'Flash');
  assert.equal(render('skymoni-account', 'trigger'), 'Flash');
  assert.equal(render('skymoni-account', 'menu'), 'Flash');
  const row = render('skymoni-account');
  assert.equal(calls.length, 0);
  const store = row.props.store;
  const release1 = store.subscribe(() => {});
  const release2 = store.subscribe(() => {});
  try {
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(calls.length, 1);
    assert.equal(calls[0].endpoint, 'skymoni-account/modelLabels');
    assert.equal(Object.keys(calls[0].payload).length, 0);
    const element = row.type(row.props);
    assert.equal(element.type, 'span');
    assert.equal(element.props.title, 'Flash · 文本推理 · 高峰 · 相对官方参考价0.16x');
    assert.equal(element.children.at(-1).children[0], '0.16x');
  } finally { release1(); release2(); }
  assert.equal(store.read().size, 0);
});
test('other providers keep the host badge, its localized text and original placement on both client module paths', () => {
  for (const legacy of [true, false]) {
    const { render, calls } = mount({ legacy });
    const badge = { tone: 'info', text: { zh: '预览' } };
    const trigger = render('deepseek-account', 'trigger', badge);
    const option = render('other', 'option', badge);
    for (const tag of [trigger.children[0], option.children.at(-1)]) {
      assert.equal(tag.type, 'native-tag');
      assert.equal(tag.children[0], '预览');
      assert.equal(tag.props.tone, 'info');
    }
    assert.equal(calls.length, 0);
  }
});
