# PRDS runtime hooks (multi-harness)

Enforce [Pull Request Description Standards](../../../shared/references/engineering-standards/prds.md)
on agent shell tools that push or write PR bodies.

| Piece | Role |
| --- | --- |
| `detect.py` | SSOT — exit `0` allow / `2` deny |
| `adapters/claude-pre-bash.sh` | Claude Code PreToolUse Bash |
| `adapters/cursor-before-shell.sh` | Cursor `beforeShellExecution` |
| `adapters/opencode-plugin.ts` | OpenCode `"plugin"` / `.opencode/plugins/` ([docs](https://opencode.ai/docs/plugins/)) |

## Policy (v1)

| Command | Behavior |
| --- | --- |
| `gh pr create` / `gh pr edit` | **Block** if body (inline or `--body-file`) lacks non-empty **Summary**, **Tracker/Linear**, **Test plan**, **Scope boundaries** |
| Tracker ticket link | **Fixes/Closes/Resolves** by default; **`Ref TEAM-N`** allowed in ## Tracker when `--base` is an integration branch (`devel`, `stage`, …) or on `gh pr edit` when the open PR targets one |
| `git push` with open PR for branch | **Block** if live PR body fails the same check (`gh pr view`) |
| `git push` with **no** PR yet | **Allow** (PRDS progressive-push / draft workflow) |
| After sections pass | **ASD-STE100** hard prose gate on the body (`prose_gate.py`) |
| Unrelated shell | Allow |

Soft warns (stderr only): PR title shape, diff ≳ 400 lines.

## Opt-out / bypass

- `FCTO_DISABLE_PRDS_HOOK=1`
- `.claude/config/prds-hooks.json` → `{"enforce_prds": false}`
- STE prose: `FCTO_DISABLE_STE_PROSE_HOOK=1` or
  `.claude/config/prds-hooks.json` → `{"enforce_ste_prose": false}`
- One-shot: `# hook-bypass: prds-body-deferred` or
  `# hook-bypass: ste-prose-deferred` in the shell command **or** at the top of
  the PR body (`--body-file`)

## Install

### Claude Code (fractional-cto plugin)

`hooks/hooks.json` registers PreToolUse → `hooks/prds/adapters/claude-pre-bash.sh`
(vendored from this tree). Install/update the fractional-cto marketplace plugin.

### Cursor

`.cursor/hooks.json`:

```json
{
  "version": 1,
  "hooks": {
    "beforeShellExecution": [
      {
        "command": "bash ${workspaceFolder}/shared/hooks/prds/adapters/cursor-before-shell.sh"
      }
    ]
  }
}
```

(Or the path under an installed toolkit’s `hooks/prds/`.)

### OpenCode

Install as a directory copy under the global discovery dir
(`~/.config/opencode/plugins/<id>/` with `index.ts` plus `detect.py` side by
side - the adapter resolves `detect.py` next to itself), or under project
`.opencode/plugins/` ([plugins](https://opencode.ai/v2/docs/plugins)).
No `"plugins"` array entry for the file itself (rejected on v2.0.5), no
symlinks, no npm install: the adapter is dependency-free. Verify with
`opencode plugin list` (id `local.fcto-prds-prepush` must appear) plus a
command the gate must reject.

`/toolkits-initial-setup` (OpenCode adapter `setup-opencode.md`) or `curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash  # <harness> = opencode | claude | cursor` can register this
plugin alongside stderr — until then, add the path manually.

## Vendor sync

```bash
bash shared/bootstrap/scripts/sync-hooks-from-shared.sh
```

Windows/PowerShell:

```powershell
pwsh -File shared/bootstrap/scripts/sync-hooks-from-shared.ps1
```

Copies this tree into `toolkits/*/hooks/prds/` (same pattern as stderr).

## Tests

```bash
bash shared/hooks/prds/tests/test-detect.sh
```
