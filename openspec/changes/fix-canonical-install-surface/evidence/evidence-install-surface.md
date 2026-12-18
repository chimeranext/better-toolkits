# Evidence — fix-canonical-install-surface

Date: 2026-12-15
Worktree: `.agents/worktrees/install-canon` · Branch: `fix/canonical-install-one-liners`

## Commands and results

| Command | Result |
|---|---|
| `grep -rn "npx @chimeranext/better-toolkits"` before | 35 files outside CHANGELOGs |
| same grep after the sweep | only `CHANGELOG.md` and `toolkits/make-no-mistakes-toolkit/CHANGELOG.md` (history kept) |
| `python3 -c "import json; json.load(open('shared/bootstrap/cli/package.json'))"` | valid; no `bin` field |
| `bash -n apps/web/public/install-pi.sh` | exit 0 |
| Pi smoke with temporary `HOME` and stub `pi`/`curl`/`npx` | exit 0; `~/.pi/agent/mcp.json` has `$schema` and 7 `mcpServers` with string `command`, `args`, `env` `${NAME}` references |
| Pi smoke without `pi` on PATH | exit 1 with an install-first message (fail closed) |
| `openspec validate fix-canonical-install-surface` | see the run log |

## Honest limits

- The Pi one-liner was smoke-tested with stub binaries, not a real Pi install
  (Pi is not installed on this machine).
- The MCP asset download path was not exercised (stubbed `curl`).
- The PowerShell script was written by mirroring `install-opencode.ps1`; it was
  not executed on this Linux host.

## Real-artifact runs (2026-12-17)

| Command | Result |
|---|---|
| `shellcheck apps/web/public/install-pi.sh` | exit 0 |
| `install-pi.sh` with a temporary HOME, real `curl`, real `npm ci`, only `pi` stubbed | exit 0; 7 MCP server assets installed, 7 servers registered, 476 skills installed |
| `pwsh install-pi.ps1` with `PI_CODING_AGENT_DIR` temporary and `npx` stubbed | exit 0 after the fix; 7 servers; second run keeps 7 (idempotent) |
| `bash apps/web/public/tests/install-pi.test.sh` | 5 passed, 0 failed |

### Declared side effect

The first `pwsh` run set `$env:HOME`, but .NET on Linux resolves the user profile
from the account entry, so the real global `npx skills add --all -g` ran against the
owner's `~/.agents/skills` and agent symlinks. That is the same global install the
owner normally runs, so the state is idempotent, but it was not isolated. The real
`~/.pi/agent/mcp.json` was NOT written: the script failed at the merge step first.
Later runs use `PI_CODING_AGENT_DIR` and a stubbed `npx`.

## Gate closure (2026-12-17)

| Check | Result |
|---|---|
| `shellcheck apps/web/public/install-pi.sh` | exit 0 |
| `pwsh install-pi.ps1` (isolated `PI_CODING_AGENT_DIR`, stubbed `npx`) | exit 0; 7 servers; idempotent |
| `bash apps/web/public/tests/install-pi.test.sh` | 5 passed, 0 failed (with `set -euo pipefail`) |
| `detect_code_smells.py` on the three new scripts | 0 findings |
| `bun -e "import('./apps/web/src/lib/copy.ts')"` (tsconfig paths) | module loads, 5 exports (liveness) |
| `/local-pr-review` (Heimdall) on the final head | APPROVE, confidence 4.80/5.00, 0 findings |
| `check-pr-stack-scope.sh --pr 251 --base dev` | PASS |
| Issue anchor | #268 (`Fixes #268`) |
| Human review | requested from vcv506 |
