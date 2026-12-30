# Proposal

## Why

The official Google Workspace CLI (`gwscli`) ships one packaged agent
skill inside its binary. Installing it with
`gwscli skills install --dir <path> --overwrite` targets a per-machine
agent folder, so the content lives only on one laptop and drifts from
the repo. The community `googleworkspace/cli` repo ships many more
skills, but they target the community `gws` binary, not `gwscli`.

The repo needs one SSOT for Workspace agent skills: the official
packaged skill extracted into the repo, plus the community Gmail and
Drive skills adapted to `gwscli` commands. Fresh machines then get the
same skills through the normal shared-skills install path.

## What Changes

- Extract the packaged `gwscli` skill from the installed binary
  (`gwscli skills install --dir <staging> --overwrite`) and vendor it
  under `shared/skills/gwscli/` (thin shim) with the full text at
  `shared/references/gwscli/protocol.md`.
- Vendor six community skills adapted to official commands:
  `gwscli-shared`, `gmail-howto`, `gmail-triage`, `gdrive-howto`,
  `gdrive-recipe-find-large-files`, `gmail-recipe-create-filter`. Each is a
  thin shim in `shared/skills/<name>/` plus protocol text in
  `shared/references/<name>/protocol.md`, with provenance (Apache-2.0
  upstream) and explicit gaps where `gwscli` has no equivalent
  (no `getProfile`, no batch trash, no `quotaBytesUsed` ordering).
- Register all seven names in the `shared/skills/package.json` catalog,
  bump that package to `0.2.0`, and add bootstrap symlinks
  `shared/bootstrap/skills/<name> -> ../../skills/<name>`.

## Capabilities

### New Capabilities
- `shared-gwscli-skills`: official `gwscli` packaged skill plus
  community-derived Gmail/Drive skills adapted to official commands,
  vendored as transversal shared skills.

### Modified Capabilities
- None. The `google-multi-workspace` MCP server is unchanged; adapted
  skills reference it only as the bulk-mail alternative.

## Impact

- Code: new folders under `shared/skills/` and
  `shared/references/`, catalog entry in `shared/skills/package.json`,
  symlinks under `shared/bootstrap/skills/`.
- Runtime: no new binary dependency. Skills require the official
  `gwscli` binary on PATH (installed separately) and its own auth.
- Stacked on PR #221 (`feat/google-workspace-gmail-tools`) because the
  adapted Gmail skills reference its audit/trash tools. Retarget the
  base to `dev` after #221 merges.
