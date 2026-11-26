import { chromium } from 'playwright';
import { runCase, scenarios } from './run-case.mjs';

const browser = await chromium.launch();
try {
  const cases = [];
  for (const scenario of Object.values(scenarios)) {
    for (const mode of ['broken', 'fixed']) cases.push(await runCase(browser, mode, scenario));
  }
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ synthetic: true, cases }, null, 2));
  } else {
    console.log('Synthetic workspace search in Chromium');
    for (const { scenario, mode, states } of cases) {
      console.log(scenario + ' / ' + mode);
      for (const state of states) {
        console.log('  released ' + state.released + ' | input=' + state.query
          + ' | result=' + (state.result || '(none)') + ' | error=' + (state.error || '(none)')
          + ' | pending=' + state.pending);
      }
    }
  }
} finally {
  await browser.close();
}
