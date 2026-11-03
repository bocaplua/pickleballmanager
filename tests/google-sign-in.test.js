import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../dist/app.js', import.meta.url), 'utf8');
const source = app.slice(app.indexOf('let googleSignInPending='), app.indexOf('async function accountSync()'));

function setup(signIn, page='more') {
  const notices = [], classes = new Set();
  const errorBox = { isConnected: true, textContent: '', classList: {
    add: name => classes.add(name), remove: name => classes.delete(name)
  } };
  const form = { id: page==='account'?'account-form':'dialog-form', isConnected: true, querySelector: () => errorBox };
  const buttons = Array.from({ length: 2 }, () => ({
    isConnected: true, disabled: false, attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; }
  }));
  let renders = 0;
  const modal = { open: page!=='account', close() { this.open = false; form.isConnected = errorBox.isConnected = false; } };
  const context = {
    account: { google: signIn }, modal, view: page,
    $: () => form,
    document: { querySelectorAll: () => buttons },
    render: () => renders++, toast: message => notices.push(message), accountError: error => error.message
  };
  vm.runInNewContext(source, context);
  return { signIn: context.accountGoogle, errorBox, classes, form, buttons, modal, notices, renders: () => renders };
}

test('Google errors appear inside the open login dialog and allow retry', async () => {
  let calls = 0;
  const s = setup(async () => { calls++; throw Error('Google credential request failed'); });
  await s.signIn();
  assert.equal(s.errorBox.textContent, 'Google credential request failed');
  assert.ok(s.classes.has('visible'));
  assert.deepEqual(s.notices, []);
  assert.equal(s.modal.open, true);
  assert.ok(s.buttons.every(button => !button.disabled && !button.attributes['aria-busy']));
  await s.signIn();
  assert.equal(calls, 2);
});

test('Repeated Google clicks share one attempt until the provider finishes', async () => {
  let finish, calls = 0;
  const s = setup(() => { calls++; return new Promise(resolve => { finish = resolve; }); });
  const pending = s.signIn();
  await s.signIn();
  assert.equal(calls, 1);
  assert.ok(s.buttons.every(button => button.disabled && button.attributes['aria-busy'] === 'true'));
  finish();
  await pending;
  assert.equal(s.modal.open, false);
  assert.equal(s.renders(), 1);
});

test('Provider errors still reach the user if the login dialog has been closed', async () => {
  let fail;
  const s = setup(() => new Promise((resolve, reject) => { fail = reject; }));
  const pending = s.signIn();
  s.modal.close();
  fail(Error('Google sign-in cancelled'));
  await pending;
  assert.deepEqual(s.notices, ['Google sign-in cancelled']);
});

test('Google errors remain inline on the separate account page', async () => {
  const s = setup(async () => { throw Error('Provider unavailable'); }, 'account');
  await s.signIn();
  assert.equal(s.errorBox.textContent, 'Provider unavailable');
  assert.ok(s.classes.has('visible'));
  assert.deepEqual(s.notices, []);
  assert.equal(s.modal.open, false);
});
