import assert from 'node:assert/strict';
import { searchPage } from './search-page.mjs';

const address = 'https://synthetic-search.test';
const terms = ['alpha', 'beta'];

function guardInterception(query, arrival) {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Request was not intercepted for ' + query)), 5000);
  });
  return Promise.race([arrival, limit]).finally(() => clearTimeout(timer));
}

export async function runCase(browser, mode, scenario) {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  const gates = new Map(terms.map(query => [query, Promise.withResolvers()]));
  const arrived = new Map(terms.map(query => [query, Promise.withResolvers()]));
  const requests = [];
  try {
    await page.route(address + '/**', async route => {
      const url = new URL(route.request().url());
      if (url.pathname === '/') {
        await route.fulfill({ contentType: 'text/html', body: searchPage(mode) });
        return;
      }
      const query = url.searchParams.get('q');
      if (url.pathname !== '/api/search' || !gates.has(query)) {
        await route.abort();
        return;
      }
      requests.push(query);
      arrived.get(query).resolve();
      await gates.get(query).promise;
      const failed = scenario.fail === query;
      await route.fulfill({
        status: failed ? 503 : 200,
        json: { result: 'Workspace ' + query },
      });
    });
    await page.goto(address + '/');
    const input = page.getByRole('textbox', { name: 'Search workspaces' });
    const button = page.getByRole('button', { name: 'Search', exact: true });
    for (const query of terms) {
      await input.fill(query);
      await Promise.all([button.click(), guardInterception(query, arrived.get(query).promise)]);
    }
    assert.deepEqual(requests, terms, 'both distinct requests must arrive before either reply');

    const states = [];
    for (const query of scenario.replyOrder) {
      gates.get(query).resolve();
      await page.waitForFunction(query => window.settledQueries.includes(query), query);
      states.push({
        released: query,
        query: await input.inputValue(),
        result: await page.getByRole('status').textContent(),
        error: await page.getByRole('alert').textContent(),
        pending: await page.getByRole('region', { name: 'Search output' }).getAttribute('aria-busy') === 'true',
      });
    }
    return { mode, scenario: scenario.name, requests, states };
  } finally {
    for (const gate of gates.values()) gate.resolve();
    try {
      await page.unrouteAll({ behavior: 'wait' });
    } finally {
      await page.close();
    }
  }
}

export const scenarios = {
  lateSuccess: { name: 'late-success', replyOrder: ['beta', 'alpha'] },
  lateError: { name: 'late-error', replyOrder: ['beta', 'alpha'], fail: 'alpha' },
  pending: { name: 'pending-ownership', replyOrder: ['alpha', 'beta'] },
  currentError: { name: 'current-error', replyOrder: ['beta', 'alpha'], fail: 'beta' },
};
