import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { applyViewportTheme, observeHeaderSize, resetPageScroll, scrollToPortfolioSection, introPageVariants, portfolioPageMotion } from '../src/viewportLayout.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function style(initial = {}) {
  const values = new Map(Object.entries(initial));
  return { setProperty: (key, value) => values.set(key, value), getPropertyValue: key => values.get(key) || '', removeProperty: key => values.delete(key) };
}
function documentFixture() {
  const meta = { setAttribute(key, value) { this[key] = value; } };
  return { documentElement: { dataset: {}, style: style() }, body: { style: style() }, querySelector: () => meta, meta };
}

test('pass 1: document painting follows each theme before and after React', () => {
  const bootstrap = html.match(/<script id="viewport-bootstrap">([\s\S]+?)<\/script>/)[1];
  for (const [stored, appearance, color, scheme] of [['day', 'day', '#f5f8fc', 'light'], ['night', 'night', '#080f1b', 'dark'], ['uga', 'uga', '#000000', 'dark'], [null, 'uga', '#000000', 'dark'], ['invalid', 'uga', '#000000', 'dark']]) {
    const document = documentFixture();
    vm.runInNewContext(bootstrap, { document, localStorage: { getItem: () => stored } });
    assert.equal(document.documentElement.style.backgroundColor, color);
    assert.equal(document.documentElement.style.colorScheme, scheme);
    assert.equal(document.documentElement.dataset.portfolioTheme, appearance);
    applyViewportTheme(stored, document);
    assert.equal(document.body.style.backgroundColor, color);
    assert.equal(document.meta.content, color);
    assert.equal(document.documentElement.style.getPropertyValue('--viewport-paper'), color);
  }
});
test('pass 1: denied storage leaves a dark pre-paint fallback without blocking the page', () => {
  const document = documentFixture();
  const bootstrap = html.match(/<script id="viewport-bootstrap">([\s\S]+?)<\/script>/)[1];
  vm.runInNewContext(bootstrap, { document, localStorage: { getItem() { throw new Error('Denied'); } } });
  assert.equal(document.documentElement.style.colorScheme, 'dark');
  assert.equal(document.meta.content, '#000000');
  assert.match(html, /viewport-fit=cover/);
  assert.ok(!/maximum-scale|user-scalable=no/.test(html));
});

test('pass 2: header offsets follow safe-area, font wrapping, and orientation size changes', () => {
  let height = 86, observer, disconnected = false;
  const events = new Map(), shell = { style: style() };
  const header = { closest: () => shell, getBoundingClientRect: () => ({ height }) };
  const window = {
    ResizeObserver: class { constructor(callback) { observer = callback; } observe() {} disconnect() { disconnected = true; } },
    addEventListener: (name, callback) => events.set(name, callback), removeEventListener: name => events.delete(name)
  };
  const dispose = observeHeaderSize(header, window);
  // Synthetic border boxes exercise normal, wrapped and inset-augmented headers.
  for (const measured of [86, 70, 114, 138.4, 82, 70]) {
    height = measured;
    observer();
    assert.equal(shell.style.getPropertyValue('--header-height'), `${Math.ceil(measured)}px`);
  }
  height = 0; observer();
  assert.equal(shell.style.getPropertyValue('--header-height'), '70px');
  dispose();
  assert.ok(disconnected);
  assert.equal(events.size, 0);
  assert.equal(shell.style.getPropertyValue('--header-height'), '');
});
test('pass 2: resize fallback works without ResizeObserver and restores prior ownership', () => {
  let callback, height = 70;
  const shell = { style: style({ '--header-height': '92px' }) };
  const header = { closest: () => shell, getBoundingClientRect: () => ({ height }) };
  const dispose = observeHeaderSize(header, { addEventListener: (_, fn) => callback = fn, removeEventListener() {} });
  height = 104; callback();
  assert.equal(shell.style.getPropertyValue('--header-height'), '104px');
  dispose();
  assert.equal(shell.style.getPropertyValue('--header-height'), '92px');
});

test('pass 3: entry, direct links, malformed links and modal links never reuse landing scroll', () => {
  const calls = [], target = { scrollIntoView: options => calls.push(['section', options]) };
  const window = { location: { hash: '' }, scrollTo: options => calls.push(['top', options]) };
  const document = { getElementById: id => id === 'work' ? target : null };
  for (const hash of ['', '#home', '#main', '#project/02', '#missing', '#%E0%A4%A']) {
    calls.length = 0; window.location.hash = hash;
    scrollToPortfolioSection(window, document);
    assert.deepEqual(calls, [['top', { top: 0, left: 0, behavior: 'instant' }]], hash);
  }
  calls.length = 0; window.location.hash = '#work';
  scrollToPortfolioSection(window, document);
  assert.deepEqual(calls, [['section', { block: 'start', behavior: 'instant' }]]);
  calls.length = 0; resetPageScroll(window);
  assert.equal(calls[0][0], 'top');
});
test('pass 3: page transitions never translate/filter the header or fixed-dialog containing block', () => {
  for (const immediate of [true, false]) {
    const entry = portfolioPageMotion(immediate);
    for (const state of [entry.initial, entry.animate, entry.exit, introPageVariants.visible, introPageVariants.exit({ skip: immediate, reduced: immediate })]) {
      for (const key of ['x', 'y', 'scale', 'filter', 'transform', 'rotate']) assert.ok(!state || !(key in state), key);
    }
    assert.equal(entry.transition.duration, immediate ? 0 : .4);
  }
  assert.equal(introPageVariants.exit({ skip: false, reduced: true }).transition.duration, 0);
});
