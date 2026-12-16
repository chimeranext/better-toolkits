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
