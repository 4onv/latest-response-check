import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { runCase, scenarios } from '../demo/run-case.mjs';

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

test('older success replaces beta in the broken UI and leaves beta in the fixed UI', async () => {
  const broken = await runCase(browser, 'broken', scenarios.lateSuccess);
  const fixed = await runCase(browser, 'fixed', scenarios.lateSuccess);
  assert.deepEqual(broken.states.map(state => state.result), ['Workspace beta', 'Workspace alpha']);
  assert.deepEqual(fixed.states.map(state => state.result), ['Workspace beta', 'Workspace beta']);
  assert.deepEqual(fixed.states.map(state => state.query), ['beta', 'beta']);
});

test('older error cannot appear over an already successful current query', async () => {
  const broken = await runCase(browser, 'broken', scenarios.lateError);
  const fixed = await runCase(browser, 'fixed', scenarios.lateError);
  assert.equal(broken.states[1].error, 'Search unavailable for alpha');
  assert.equal(fixed.states[1].error, '');
  assert.equal(fixed.states[1].result, 'Workspace beta');
});

test('older completion cannot clear the current query pending state', async () => {
  const broken = await runCase(browser, 'broken', scenarios.pending);
  const fixed = await runCase(browser, 'fixed', scenarios.pending);
  assert.deepEqual(broken.states.map(state => state.pending), [false, false]);
  assert.deepEqual(fixed.states.map(state => state.pending), [true, false]);
  assert.deepEqual(fixed.states.map(state => state.result), ['', 'Workspace beta']);
});

test('a current error remains visible without showing a result from the previous query', async () => {
  const fixed = await runCase(browser, 'fixed', scenarios.currentError);
  assert.deepEqual(fixed.states.map(state => state.error), Array(2).fill('Search unavailable for beta'));
  assert.deepEqual(fixed.states.map(state => state.result), ['', '']);
  assert.equal(fixed.states[1].pending, false);
});
