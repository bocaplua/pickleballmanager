import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../android/android-bridge.js', import.meta.url), 'utf8');
function setup(native = true) {
  const calls = [], events = {}, notices = [];
  class Anchor { click() { calls.push('browser-download'); } }
  const context = { HTMLAnchorElement: Anchor,
    document: { querySelector: () => ({ set textContent(value) { notices.push(value); }, classList: { add() {}, remove() {} } }) },
    window: { addEventListener: (type, fn) => { events[type] = fn; } }, setTimeout() {},
    fetch: async url => { calls.push(url); return { text: async () => '{"version":2,"name":"Tỷ số mới nhất"}' }; }
  };
  if (native) context.RallyAndroid = { saveBackup: (json, name) => calls.push({ json, name }) };
  vm.runInNewContext(source, context);
  return { Anchor, calls, events, notices };
}
test('Android export passes the actual JSON Blob and filename to the native file picker', async () => {
  const s = setup();const a = new s.Anchor();a.href = 'blob:https://appassets.androidplatform.net/backup';a.download = 'rally-2026-10-31.json';a.click();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(s.calls, ['blob:https://appassets.androidplatform.net/backup', { json: '{"version":2,"name":"Tỷ số mới nhất"}', name: 'rally-2026-10-31.json' }]);
  assert.equal(s.notices.at(-1), 'Chọn nơi lưu bản sao lưu JSON.');
});
test('native export reports success, cancellation and failure separately', () => {
  const s = setup();s.events['rally-backup-result']({ detail: { ok: true } });assert.match(s.notices.at(-1), /Đã lưu/);
  s.events['rally-backup-result']({ detail: { cancelled: true } });assert.match(s.notices.at(-1), /Đã hủy/);
  s.events['rally-backup-result']({ detail: { ok: false } });assert.match(s.notices.at(-1), /Không thể lưu/);
});
test('web browsers and non-JSON downloads keep the normal download behavior', () => {
  for (const [native, href, filename] of [[false, 'blob:backup', 'rally.json'], [true, 'https://example.com/file.json', 'rally.json'], [true, 'blob:backup', 'file.txt']]) {
    const s = setup(native),a = new s.Anchor();a.href = href;a.download = filename;a.click();assert.deepEqual(s.calls, ['browser-download']);
  }
});

test('Android system bars follow the saved theme and later theme changes', () => {
  const themes = [];
  let dark = true, observerCallback, observedBody, observedOptions;
  const body = { classList: { contains: name => name === 'dark' && dark } };
  class Anchor { click() {} }
  const context = {
    RallyAndroid: { setSystemBars: value => themes.push(value) },
    HTMLAnchorElement: Anchor,
    document: { body },
    window: { addEventListener() {} },
    MutationObserver: class {
      constructor(callback) { observerCallback = callback; }
      observe(target, options) { observedBody = target; observedOptions = options; }
    }
  };
  vm.runInNewContext(source, context);
  assert.deepEqual(themes, [true]);
  assert.equal(observedBody, body);
  assert.deepEqual(Array.from(observedOptions.attributeFilter), ['class']);
  dark = false; observerCallback();
  assert.deepEqual(themes, [true, false]);
});
