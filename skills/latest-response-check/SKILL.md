---
name: latest-response-check
description: Reproduce and fix web UI bugs where an older search, filter, or navigation response overwrites results, errors, or loading state for the current read request. Use when overlapping requests can finish out of order.
---

# Latest Response Check

1. Identify what makes a read current, such as a submitted query, route, or filter set. Identify which result, error, and pending state should belong to it. Preserve any intended behavior such as showing prior results while refreshing.
2. Reproduce with two distinct values through the normal UI. Hold both requests in a local test server or browser mock. Wait for each to start, deliver the current response first, and assert the current UI before releasing the older response. Give the mock payloads visibly different text. Use [the controlled reply recipe](references/controlled-replies.md) if the project lacks an example.
3. After releasing the older response, wait for evidence that the application handled it or canceled it. Then assert what a user sees. A completed network request can precede state commits. A check that passes immediately after releasing a response can miss the bug.
4. Fix state ownership at the response boundary. Use the existing request library's cancellation or stale-result rules where they fit. With custom fetch code, scope a generation or disposal guard to the component or request key and protect success, failure, and cleanup updates. Aborting superseded transport is useful when supported. Verify the UI remains correct when the completion was already queued or a provider ignores cancellation.
5. Keep the test that fails on the old code and passes on the fix. Add the stale-error or pending-state case when the component changes those states. Verify a real error from the current request still appears. Report the order tested and the state that changed.

Keep the workflow scoped to reads in the requested application. Mutations, shared cache semantics, and cross-tab synchronization have different ownership rules.
