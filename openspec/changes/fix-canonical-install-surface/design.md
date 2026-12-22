# Design

## Context

- `apps/web/src/lib/copy.ts` already lists only the one-liners for OpenCode,
  Claude Code, and Cursor. The site is the published surface.
- The repository docs, adapters, and the living OpenSpec spec still referenced
  `npx @chimeranext/better-toolkits setup` (35 files).
- `shared/bootstrap/cli/package.json` declared
  `bin: {better-toolkits: bin/better-toolkits.js}`, which is why `npx` worked.
- `apps/web/public/` had no Pi installer, though the Pi adapter landed.

## Goals / Non-goals

**Goals:**

- One documented install entry per harness, matching the site.
- No npm binary that competes with it.
- A Pi one-liner with the same asset and MCP registration shape.

**Non-goals:**

- Removing the Claude marketplace plugin (compatibility stays).
- Touching the skills catalog package (`npx skills add`).
- Rewriting historical CHANGELOG entries.

## Decisions

### D1: The one-liner is the canonical entry, per harness

Every install reference reads
`curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash`
with `<harness>` = `opencode`, `claude`, `cursor`, or `pi`, plus the PowerShell
form `irm …install-<harness>.ps1 | iex`.
Harness-specific adapters keep their concrete harness name.

### D2: Claude Code plugin is compatibility, not canon

`claude plugin install better-toolkits-bootstrap@better-toolkits` still works
and stays documented as a secondary mechanism.
README and AGENTS.md put the one-liners first.

### D3: No npm bin

The `bin` field and the `bin` entry in `files` are removed.
Advanced flags (`--dry-run`, `--also-npm`, `--project`, `--yes`, `doctor`,
`skills-install`) stay documented through the direct path
`node <clone>/shared/bootstrap/cli/bin/better-toolkits.js …`.

### D4: Pi one-liner mirrors the OpenCode one

`install-pi.sh`:
- fails closed when `pi` is absent;
- installs shared skills with `npx skills add`;
- downloads the same MCP server assets to
  `~/.local/share/better-toolkits/mcp`;
- merges the seven servers into `~/.pi/agent/mcp.json` with `mcpServers`, a
  string `command` plus `args`, and `env` with `${NAME}` references.

The PowerShell script registers the same servers without the asset download,
matching the short OpenCode `.ps1` style.

## Risks

- Vendored hook READMEs drift from `shared/hooks/prds/README.md`.
  Mitigation: all copies were edited with one replacement, and the shared file
  is the source for the next sync.
- Pi's MCP schema may change. Mitigation: the shape follows the verified
  adapter (`setup-pi.md`, docs checked 2026-12-15).
- Two harnesses can share one `mcp.json` key name with different shapes.
  Mitigation: the script keeps existing entries (`setdefault`) and only adds
  missing ones.

## Multi-harness impact

- Claude Code: plugin path unchanged; docs reframed as compatibility.
- Cursor: one-liner documented.
- OpenCode: one-liner documented; CLI stays available by direct path.
- Pi: new one-liner, adapter already merged.
