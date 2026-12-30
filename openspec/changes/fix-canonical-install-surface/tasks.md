# Tasks

## 1. Documentation sweep

- [x] 1.1 Replace every `npx @chimeranext/better-toolkits` reference with the multi-harness one-liner or the direct CLI path (35 files)
- [x] 1.2 Reframe the Claude Code plugin as compatibility in README and AGENTS.md
- [x] 1.3 Keep concrete harness names in harness-specific adapters and fix the `--yes` mention

## 2. Removal of the npm binary

- [x] 2.1 Remove `bin` and the `bin` entry in `files` from `shared/bootstrap/cli/package.json`

## 3. Pi install surface

- [x] 3.1 Add `apps/web/public/install-pi.sh` (skills, MCP assets, Pi-shaped `mcp.json`, fail closed without `pi`)
- [x] 3.2 Add `apps/web/public/install-pi.ps1`
- [x] 3.3 Add Pi to both command lists in `apps/web/src/lib/copy.ts` and to README/AGENTS

## 4. Spec and verification

- [x] 4.1 Update the living `toolkits-initial-setup` spec and add this change with a MODIFIED delta
- [x] 4.2 Smoke `install-pi.sh` with a temporary HOME and stub binaries; record results in the evidence
- [x] 4.3 Run `openspec validate`, `bash -n`, and the grep gate
