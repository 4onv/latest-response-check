# Latest Response Check

**The input says “beta.” Why are the results for “alpha”?**

This portable skill teaches Codex and Claude Code to reproduce stale responses in search, filter, and navigation UIs. It gives the agent a concrete test: hold two requests, deliver the replies in a chosen order, wait until the app handles each reply, and check the visible result, error, and loading state.

## Install the skill

[Download the release ZIP](https://github.com/4onv/latest-response-check/releases/latest) and extract it. Copy the entire `latest-response-check/` folder into your project's skills directory.

| Agent | Project directory | Invoke |
| --- | --- | --- |
| Codex | `.agents/skills/` | `$latest-response-check` |
| Claude Code | `.claude/skills/` | `/latest-response-check` |

Ask the agent to reproduce and fix the stale result using your normal browser test harness. For example, “Our workspace search sometimes shows the previous query's results. Force overlapping requests, fix the state ownership, and leave a regression test.” Keep `SKILL.md` and the `references/` folder together. [Codex skill docs](https://learn.chatgpt.com/docs/build-skills) · [Claude Code skill docs](https://code.claude.com/docs/en/skills)

## Run the demo

From this repository with Node.js 22 or newer:

```sh
npm ci
npx playwright install chromium
npm run demo
npm test
```

If Chromium system libraries are missing on Linux, use `npx playwright install --with-deps chromium`. Run `npm run demo -- --json` for the measured sequence.

| Synthetic schedule | Broken page | Corrected page |
| --- | --- | --- |
| Beta succeeds, then alpha succeeds | Alpha replaces beta's results | Beta's results remain |
| Beta succeeds, then alpha fails | Alpha's error appears | Beta stays visible without an error |
| Alpha finishes while beta is pending | The loading state clears early | Beta stays pending |
| Beta fails, then alpha succeeds | Alpha's results appear with beta's error | Beta's error remains visible without alpha's results |

The fixture uses synthetic data and Playwright routing. It reaches each search through the page's form and waits for a settlement marker after the app updates the DOM. Tests confirm the browser behavior. Live agent performance and other browsers remain unmeasured. The skill focuses on overlapping reads. [Testing recipe](skills/latest-response-check/references/controlled-replies.md) · [November 25 research](docs/research-2026-11-25.md)

MIT licensed.
