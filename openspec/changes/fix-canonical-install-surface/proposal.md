# Proposal

Change ID: `fix-canonical-install-surface`
Domain: `area:docs`

## Why

The published site (`apps/web`) offers exactly one install entry per
harness: `curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash`
and its PowerShell equivalent.
That is the owner's order for how installation is published.

The repository still taught a different entry in many places:
`npx @chimeranext/better-toolkits setup`.
The npm package carried a `bin`, so the command worked.
This is an implementation gap from an earlier change, not a new capability.

## What Changes

- Rewrite every install reference to the multi-harness one-liner
  (`install-<harness>.sh`, `<harness>` = `opencode`, `claude`, `cursor`, `pi`)
  or to the direct CLI path for advanced flags.
- Keep the Claude Code marketplace plugin as a compatibility mechanism.
  It is no longer presented as the canonical entry.
- Remove the `bin` field from `shared/bootstrap/cli/package.json`, so no npm
  package binary can shadow the one-liner.
- Add `install-pi.sh` and `install-pi.ps1` to `apps/web/public/`, and list Pi in
  the site copy.
- Update the living `toolkits-initial-setup` specification.

## Capabilities

### Modified Capabilities

- `toolkits-initial-setup`: the documented install entry becomes the harness
  one-liner.

## Impact

- Docs: README, AGENTS.md, `docs/**`, `apps/docs/**`, toolkit READMEs and
  vendored hook READMEs.
- Code: `apps/web/public/install-pi.{sh,ps1}` (new),
  `apps/web/src/lib/copy.ts`, `shared/bootstrap/cli/package.json`.
- Runtime: no behavior change for the one-liners. The npm binary disappears.

## Non-goals

- No change to the marketplace plugin mechanism, which keeps working for
  Claude Code compatibility.
- No change to `npx skills add`, which belongs to the skills catalog package.
- No rewrite of CHANGELOG history.

## Success criteria

- `grep -rn "npx @chimeranext/better-toolkits"` returns only CHANGELOG files.
- `shared/bootstrap/cli/package.json` has no `bin` field.
- `bash -n apps/web/public/install-pi.sh` passes, and the smoke test writes
  `~/.pi/agent/mcp.json` in Pi shape with a temporary HOME.
- `openspec validate fix-canonical-install-surface` passes.
