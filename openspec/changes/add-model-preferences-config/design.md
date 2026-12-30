# Design

## Context

- The owner ranks preferred models for subagent dispatch.
  The ranking mixes harness-native models (OpenCode API) with
  external gateways (OpenRouter, NVIDIA NIM, Numes).
- NVIDIA NIM access already exists in this repo through Heimdall
  (`shared/heimdall/`, `shared/references/heimdall/protocol.md`).
  It reads `NVIDIA_API_KEY`.
  The owner machine materializes the Vertivo key chain in
  `~/.agents/.heimdall.env` with `NVIDIA_API_KEY_INTERNAL_STAGING`,
  `NVIDIA_API_KEY_PUBLIC_PROD`, and `NVIDIA_NIM_BASE_URL`.
  The root README documents that default.
- Credential handling follows the repo rule: tokens stay in
  per-service stores, never in repo files, chat, or logs.

## Goals / Non-goals

**Goals:**

- One root `config.toml` that records the owner ranking in order.
- Provider metadata that a consumer can use to build a client.
- Credential references by environment variable name only.

**Non-goals:**

- No loader, CLI, or agent integration.
- No secret values or partial values.
- No ranking changes without an owner decision.

## Decisions

### D1: Root `config.toml` with a `[models]` section

The file sits at the repository root, so every worktree and toolkit
reads the same copy.
`models.ranking` is an ordered array of `provider/model` ids.
The first entry is the most preferred.
The comment above the array states the order rule.

### D2: Provider metadata is referenced, not copied

`[models.providers.<alias>]` holds a display name, an endpoint, and
credential variable names.
Built-in harness providers declare `kind = "builtin"` and no
endpoint.
The NVIDIA entry uses `base_url_env = "NVIDIA_NIM_BASE_URL"`, so the
endpoint stays in the secret store with the keys.
The OpenAI-compatible gateways declare their public base URL.

### D3: Credentials are named, never stored

Each provider entry declares `api_key_env`.
The NVIDIA entry also lists `api_key_env_fallbacks` in resolution
order, matching the real Heimdall key chain.
A reader resolves the value from the environment or the secret
store. The repo holds only the names.

### D4: The ranking is the owner's, verbatim

The five entries and their order come from the owner's message:
Muse Ember 1.1, SubQ Savant 1.4 Free, OpenRouter Gemma 4 26B free,
NVIDIA Nemotron 3.5 Super VL 120B, Numes DeepSeek V4.1 Flash free.
Each entry names the serving provider alias and the native model id
as separate fields. A model served by two providers is two entries.
Agents read the ranking; they do not reorder it.

## Risks

- Model ids drift upstream. Mitigation: ids are plain strings; a
  consumer validates them against its provider catalog at use time.
- A future provider needs a new secret. Mitigation: add only the
  variable name to this file; the value stays in the secret store.
- Two harness configs could diverge from this ranking.
  Mitigation: this file is the recorded preference; harness configs
  are applied from it by HITL steps, not edited ad hoc.

## Multi-harness impact

- Claude Code, Cursor, OpenCode, and generic agents read the same
  root file.
- No hooks, commands, or shared scripts are touched.
- No adapter changes: the file is inert data until a harness or
  script chooses to read it.
