# Proposal

Change ID: `add-model-preferences-config`
Domain: `area:meta`

## Why

Subagent dispatch can run each worker on a different model.
The owner keeps a personal preference order for models.
That order lived only in chat and in one-off commands.
A repo-level file records it once and lets every agent read it.

## What Changes

- Add `config.toml` at the repository root.
  It holds an ordered model preference ranking and per-provider
  metadata.
- Each provider entry names its endpoint and the environment
  variables that hold its credentials.
  Secret values never enter the file.
- Add the OpenSpec change with a delta spec, tasks, and evidence.

## Capabilities

### New Capabilities

- `model-preferences`: an ordered, machine-readable model
  preference ranking with provider metadata and credential
  references.

### Modified Capabilities

- None.

## Impact

- Code: one new root file `config.toml` plus this OpenSpec change.
- Runtime: no executable code changes.
  Consumers read the ranking; nothing is installed.
- Governance: the root file is outside every plugin tree, so it
  needs no marketplace version bump.

## Non-goals

- No secret values in the repository, in any form.
- No changes to `~/.config/opencode/opencode.json` or any harness
  configuration from this change.
- No loader script or runtime integration in this change.
  The ranking is data; consumers ship separately.
- No ranking of models beyond the owner-provided list.

## Success criteria

- `config.toml` parses with Python `tomllib`.
- The ranking lists exactly the five owner-provided entries in the
  owner-provided order.
- Every provider with a credential declares an environment
  variable name and no value.
- `openspec validate add-model-preferences-config` passes.
