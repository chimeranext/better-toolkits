# Evidence — add-devtools-e2e-command

Date: 2026-12-17
Worktree: `.agents/worktrees/devtools-e2e` · Branch: `feat/devtools-e2e-browser` (PR #271)

## Commands and results

| Command | Result |
|---|---|
| `npm test` in `shared/mcp/devtools-e2e-browser` | 4 tests, 4 pass, 0 fail |
| `openspec validate add-devtools-e2e-command` | valid |

## Observed before this change

- No `/devtools-e2e-browser` command existed (`find` over the repo).
- The headed gate already rejected `HEADLESS`, `CHROME_HEADLESS`,
  `PLAYWRIGHT_HEADLESS`, `PUPPETEER_HEADLESS`, `--headless=new|old|true|chrome`,
  and a `HeadlessChrome` User-Agent on every call (`withCdpPage`).

## Gaps closed

- `HEADLESS_CHROME` and `BROWSER_HEADLESS` are now rejected.
- Every `--headless` value form is rejected (`--headless=0` and `--headless=1`
  included), not only the known ones.

## Honest limits

- No headed Chrome ran on this machine during the test. The gate is unit-tested.
- The command is documented in the bootstrap plugin surface. It needs a
  marketplace refresh to reach installed harnesses.

## Network evidence (added)

- `npm test` in `shared/mcp/devtools-e2e-browser` → 7 tests, 7 pass, 0 fail
  (headed gate plus HAR recorder).
- HAR recorder enables `Network.enable` on the page CDP session and writes
  `$XDG_STATE_HOME/devtools-e2e/har/devtools-e2e-<ts>.har` (mode 0600, harness-neutral) on every attach.
- No live headed Chrome ran here, so the end-to-end HAR capture is unit-tested
  with a fake CDP session, not against a real browser.
