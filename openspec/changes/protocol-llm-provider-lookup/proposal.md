# Proposal — Workers learn the agent stores (llm-providers + secrets.env)

**Change:** `protocol-llm-provider-lookup`
**Domain:** `parallel-subagents`

## Why

The `/subagents-opencode` protocol already names the model ranking sources,
but it does not say how a controller or worker actually resolves them:

- It never says to read `~/.agents/llm-providers.toml` and
  `~/.agents/secrets.env` through the loader, so an agent can guess a model or
  read a secret file by hand.
- It has no awareness of the local OmniRoute gateway at
  `http://127.0.0.1:20128/v1`, the OpenAI-compatible endpoint used to vendorize
  OmniRoute.
- The opencode TUI exposes no model flag, so "pass the model through the
  harness configuration" needs the verified concrete answer
  (`opencode.json`, per directory; `opencode run --model` exists only
  headless, which the protocol prohibits for workers).

Observed in this session: two workers were stuck on the OpenCode free quota
("You've used today's free messages"), and a worker relaunched in standalone
mode on `omniroute/cheaperinference/beam-contributor` answered in 5.9s with
`CI-FREE-OK beam-contributor` at 98.8 tok/s. The stores already exist on the
machine: `~/.agents/llm-providers.toml` (non-secret registry, 0644) and
`~/.agents/secrets.env` (values, 0600).

## What

Extend the `## Model selection` section of
`toolkits/make-no-mistakes-toolkit/references/subagents-opencode/protocol.md`:

- Explicit lookup order: personal `~/.agents/llm-providers.toml`, then repo
  `config.toml`.
- Credential resolution only through `shared/scripts/llm-providers.py`
  (`show`, `run -- <cmd>`), which reads `[secrets].env_path`
  (default `~/.agents/secrets.env`); never source, cat, or parse the env file.
- Fail-closed rule when a store is missing, unreadable, wrong-owner or not
  0600.
- Local OmniRoute gateway awareness: `http://127.0.0.1:20128/v1`,
  OpenAI-compatible, provider alias `omniroute`,
  `api_key_env = "OMNIROUTE_API_KEY"`.
- The verified opencode detail: model via harness config (project
  `opencode.json` in the worker cwd), not a TUI flag.

## Success criteria

- [x] The protocol states the lookup order and the loader-only rule.
- [x] The protocol names the local OmniRoute gateway and its provider entry.
- [x] A worker can follow the section without inventing a flag or a path.
- [x] No secret value, prefix, or fragment appears in the protocol.
- [x] The layer ownership (who reads and who writes each file) is documented in
  the SSOT protocol and the READMEs, because it is not obvious.

## Out of scope

- The loader itself (`shared/scripts/llm-providers.py`) and its tests.
- Harness-specific adapters other than opencode.
- Any change to the secret values or to `~/.agents/secrets.env`.
