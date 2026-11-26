// Synthetic page served entirely by the local Playwright fixture.
export function searchPage(mode) {
  if (mode !== 'broken' && mode !== 'fixed') throw new TypeError('Invalid fixture mode');
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Synthetic workspace search</title>
<h1>Synthetic workspace search</h1>
<form><label>Search workspaces <input name="query"></label><button>Search</button></form>
<section aria-label="Search output" aria-busy="false">
  <p role="status" id="result"></p>
  <p role="alert" id="error"></p>
</section>
<script>
  const mode = ${JSON.stringify(mode)};
  const form = document.querySelector('form');
  const output = document.querySelector('section');
  const result = document.getElementById('result');
  const error = document.getElementById('error');
  let generation = 0;
  // This fixture writes the settlement marker after its synchronous DOM updates.
  window.settledQueries = [];
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const query = new FormData(form).get('query');
    const request = ++generation;
    const ownsState = () => mode === 'broken' || request === generation;
    result.textContent = '';
    error.textContent = '';
    output.setAttribute('aria-busy', 'true');
    try {
      const reply = await fetch('/api/search?q=' + encodeURIComponent(query));
      if (!reply.ok) throw new Error('Search unavailable for ' + query);
      const body = await reply.json();
      if (ownsState()) result.textContent = body.result;
    } catch (failure) {
      if (ownsState()) error.textContent = failure.message;
    } finally {
      if (ownsState()) output.setAttribute('aria-busy', 'false');
      window.settledQueries.push(query);
    }
  });
</script>
</html>`;
}
