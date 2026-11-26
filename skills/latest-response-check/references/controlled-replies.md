# Controlled replies

Use your project's test server, query harness, or browser routing to make the ordering explicit. Match the exact query or request key, and wait for interception before claiming both requests started.

| Schedule | Assert after the final application settlement |
| --- | --- |
| Start A, start B, finish B successfully, finish A successfully | Only B's allowed result state remains. |
| Start A, start B, finish B successfully, fail A | B remains visible and A's error is absent. |
| Start A, start B, finish A while B is pending | B still owns the pending indicator. Any retained results follow the product's refresh policy. |
| Start A, start B, fail B, finish A successfully | B's error remains visible. |

Use the first schedule for a result overwrite. Add rows that cover behavior the affected component owns. Releasing a reply and observing a passing expectation are separate steps. The test needs a settlement signal that occurs after the response path can affect visible state. Good signals include a test server plus an application-level settled marker, a framework test harness that flushes updates, or an explicit cancellation outcome. A browser response event alone only establishes transport progress. Bind failures to the exact query so a debounce or deduplication does not make the test silently skip an overlap.

## Browser sequence

Register intercepts before exercising the page. Each handler can wait on a promise that the test releases. Use exact matches and provide different synthetic responses. When cancellation prevents a second reply, assert the cancellation and the still-correct UI. Clean up the held handlers on failures.

```text
submit A
wait until A is intercepted
submit B
wait until B is intercepted
release B
wait until B is handled and assert B's result
release A
wait until A is handled or canceled
assert B's result is still displayed
```

Run against the known broken behavior at least once if practical. A failing pre-fix check confirms the test would detect the reported race. Synthetic fixtures are sufficient for ordering. Use the app's real result and loading locators when porting the check.
