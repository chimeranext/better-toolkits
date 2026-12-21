# Evidence — add-setup-pi-adapter

Change: `add-setup-pi-adapter` (domain `area:meta`).
Branch: `feat/setup-pi-adapter`. Worktree: `.agents/worktrees/setup-pi`.
Date: 2026-12-15.

Work was limited to the claimed paths. Pi was not installed. No host file was read or
written. No push was performed.

## Files changed

New files:

- `shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md`
- `openspec/changes/add-setup-pi-adapter/.openspec.yaml`
- `openspec/changes/add-setup-pi-adapter/proposal.md`
- `openspec/changes/add-setup-pi-adapter/design.md`
- `openspec/changes/add-setup-pi-adapter/tasks.md`
- `openspec/changes/add-setup-pi-adapter/specs/toolkits-initial-setup/spec.md`
- `openspec/changes/add-setup-pi-adapter/evidence/evidence-setup-pi.md` (this file)

Edited file:

- `shared/bootstrap/references/toolkits-initial-setup/protocol.md` (adapter index table,
  harness detection table, harness argument list, per-harness selector table, profile-sync
  prose list, and adapters count prose)

Deleted before the last commit:

- `subordinate-setup-pi.md` (ignored local contract file, not tracked by git)

## Sources consulted (verified 2026-12-15)

Official Pi sources:

- `https://pi.dev` (home page, skills, MCP support, configuration overview)
- `https://github.com/earendil-works/pi`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/configuration.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/settings.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/mcp.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/skills.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/models.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/providers.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/cli.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/slash-commands.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/sessions.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/packages.md`
- `https://raw.githubusercontent.com/earendil-works/pi/main/packages/coding-agent/docs/environment-variables.md`

Layout reference only (no code copied):

- `https://github.com/abhinand5/pi-setup` (README: live `~/.pi/agent` layout and
  runtime paths that must not be committed)

Facts used in the adapter:

- Agent directory default `~/.pi/agent`, override `PI_CODING_AGENT_DIR` or
  `--agent-dir` (`configuration.md`).
- User settings at `~/.pi/agent/settings.json` (`configuration.md`, `settings.md`).
- User MCP servers at `~/.pi/agent/mcp.json` with `mcpServers`, `command`, `args`,
  `env`, `url`, and `headers` (`mcp.md`).
- Env interpolation `${NAME}` in Pi MCP `env` and `headers` (`mcp.md`).
- Skills discovery at `~/.agents/skills/` and `<agent-dir>/skills/` (`skills.md`,
  `configuration.md`).
- `pi mcp list [--json]`, `pi list`, and `pi --version` CLI surface (`cli.md`,
  `mcp.md`).
- Provider environment variable names from `providers.md`.
- Pi extensions handle tool events. Pi has no Claude `hooks.json` (`mcp.md`,
  `extensions.md` references).
- Runtime paths from `abhinand5/pi-setup` README plus official `auth.json`,
  `mcp-auth.json`, and `sessions/` docs.

## Commands and results

### OpenSpec validation

```text
$ openspec validate add-setup-pi-adapter
Change 'add-setup-pi-adapter' is valid
[exit 0]
```

### Prose gate on new Markdown files

```text
$ python3 shared/references/asd-ste100/scripts/prose_gate.py markdown shared/bootstrap/references/toolkits-initial-setup/adapters/setup-pi.md
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py markdown openspec/changes/add-setup-pi-adapter/proposal.md
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py markdown openspec/changes/add-setup-pi-adapter/design.md
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py markdown openspec/changes/add-setup-pi-adapter/tasks.md
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py markdown openspec/changes/add-setup-pi-adapter/specs/toolkits-initial-setup/spec.md
[exit 0]
```

The same gate ran on this evidence file after its creation. The result is exit 0.

### Prose gate on commit messages

```text
$ python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg-setup-pi-1.txt
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg-setup-pi-2.txt
[exit 0]
$ python3 shared/references/asd-ste100/scripts/prose_gate.py commit-msg /tmp/opencode/msg-setup-pi-3.txt
[exit 0]
```

Commit messages:

- `docs(bootstrap): add Pi setup adapter and protocol index (add-setup-pi-adapter)`
- `docs(openspec): add add-setup-pi-adapter change artifacts (add-setup-pi-adapter)`
- `docs(openspec): add add-setup-pi-adapter evidence (add-setup-pi-adapter)`

### SSS shims gate

```text
$ python3 .github/scripts/check-sss-shims.py
sss-shims: 562 skills, 0 new violation(s), 0 baselined, 0 stale baseline entr(ies) fixable
sss-shims: OK (shrink-only baseline holds)
[exit 0]
```

### Git commits

```text
$ git log --oneline -3
e1b99a35 docs(openspec): add add-setup-pi-adapter change artifacts (add-setup-pi-adapter)
5038b555 docs(bootstrap): add Pi setup adapter and protocol index (add-setup-pi-adapter)
39e7cbc8 Merge pull request #222 from chimeranext/feat/gwscli-skills
```

The third commit contains this evidence file and the local contract deletion.

### SKIP declaration

The `mcp-status-check` pre-commit hook failed on the second commit. The host probe
`google-workspace-apps` failed at
`/home/kvttvrsis/.local/share/better-toolkits/mcp/google-workspace-apps/server.js`.
This failure is a host integration issue and not part of this doc-only change. The second
commit used `SKIP=mcp-status-check` as the contract permits. The hook passed on the first
commit. All other pre-commit hooks passed.

## Honest pending items

- Pi is not installed on this host. Live commands `pi --version`, `pi mcp list --json`,
  and `pi list` were not run. The adapter verification steps come from official docs only.
- No live Pi configuration change or MCP connection test was performed. Host edits are out
  of scope for this change.
- `protocol.md` is an edited file, not a new file. The markdown prose gate reports 13
  existing hard findings in unchanged protocol text at lines 166 and later. The new adapter
  index section and edited harness lines are not among those findings.
- The final commit hash is not written in this file. The hash is available with
  `git log -1`.
- No push was done, per contract.
