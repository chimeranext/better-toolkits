# Tasks

## 1. Command surface

- [x] 1.1 Add `shared/bootstrap/commands/devtools-e2e-browser.md`
- [x] 1.2 Add `shared/bootstrap/references/devtools-e2e-browser/protocol.md` with the terminal prohibition

## 2. Gate hardening

- [x] 2.1 Reject `HEADLESS_CHROME` and `BROWSER_HEADLESS` in `headed.js`
- [x] 2.2 Reject every `--headless` value form
- [x] 2.3 Extend `test/headed.test.js`

## 3. Verification

- [x] 3.1 `npm test` in `shared/mcp/devtools-e2e-browser` passes

## 4. Network evidence

- [x] 4.1 Enable Network over CDP and write a HAR on every attach (`har.js`, wired in `cdp.js`)
- [x] 4.2 Unit-test the HAR builder, path resolution, and the Network event mapping
- [x] 4.3 Make the HAR mandatory in the command protocol
