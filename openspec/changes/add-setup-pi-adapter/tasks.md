# Tasks — add-setup-pi-adapter

## 1. Verify Pi sources

- [x] 1.1 Read official Pi docs from `earendil-works/pi` (`configuration.md`,
      `settings.md`, `mcp.md`, `skills.md`, `models.md`, `providers.md`, `cli.md`,
      `slash-commands.md`, `sessions.md`, `packages.md`, `environment-variables.md`) and
      `https://pi.dev`. Record date 2026-12-15.
- [x] 1.2 Read `abhinand5/pi-setup` README as layout reference only. Copy no code.

## 2. Add the Pi adapter

- [x] 2.1 Write `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md`
      with preflight, configuration destinations, canonical MCP registration, shared
      skills, model/provider environment names, hooks boundary, protected paths,
      read-only verification, and non-goals.
- [x] 2.2 Add `shared/bootstrap/scripts/setup-pi.sh` (and `setup-pi.ps1` wrapper) that
      reads `~/.agents/llm-providers.toml` + `~/.agents/secrets.env` and writes
      `~/.pi/agent/auth.json` + `~/.pi/agent/settings.json` (no secret output).
- [x] 2.3 Update `setup-pi.md` to invoke the script and align "Do not touch" with the
      official Pi auth model (auth.json is secret, script-managed, mode 0600).
- [x] 2.4 Extend the script and docs: `auth.json` entries for every resolvable
      provider. Add deterministic `models.json` for custom providers with `base_url`
      and ranking models. Remove `enabledModels` so Ctrl+P cycles across providers
      (3-value model identity).

## 3. Update the protocol index

- [x] 3.1 Add the Pi row to the adapter index table in
      `shared/bootstrap/references/toolkits-initial-setup/protocol.md` and update the
      prose count to four adapters.
- [x] 3.2 Add Pi to the harness detection table, harness argument list, per-harness
      selector table, and profile-sync prose list.

## 4. OpenSpec and verification

- [x] 4.1 Create `openspec/changes/add-setup-pi-adapter/` with `.openspec.yaml`,
      `proposal.md` (domain `area:meta`, non-goals, success criteria), `design.md`,
      `tasks.md`, and `specs/toolkits-initial-setup/spec.md` with SHALL requirements and
      `#### Scenario:` blocks. No GitHub issue exists for this change.
- [x] 4.2 Run `openspec validate add-setup-pi-adapter`.
- [x] 4.3 Run `python3 shared/references/asd-ste100/scripts/prose_gate.py markdown` on
      each new Markdown file.
- [x] 4.4 Run `python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg` on
      each commit message.
- [x] 4.5 Run `python3 .github/scripts/check-sss-shims.py`.
- [x] 4.6 Write `openspec/changes/add-setup-pi-adapter/evidence/evidence-setup-pi.md`
      with files, commands, results, sources, and honest pending items.
- [x] 4.7 Commit in logical groups with Conventional Commits including
      `add-setup-pi-adapter`, then remove `subordinate-setup-pi.md` before the last
      commit. Push each intermediate commit to the draft PR branch.
