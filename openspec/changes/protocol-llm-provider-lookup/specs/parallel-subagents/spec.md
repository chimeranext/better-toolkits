# parallel-subagents Specification

## ADDED Requirements

### Requirement: Workers resolve models and credentials from the agent stores

Subagent dispatch SHALL resolve the worker model from the personal registry
`~/.agents/llm-providers.toml` first and the repo `config.toml` second, and
SHALL resolve credentials only through the loader
`shared/scripts/llm-providers.py`, which reads `[secrets].env_path`
(default `~/.agents/secrets.env`). The protocol SHALL NOT instruct an agent to
source, cat, or parse the secret file directly, and SHALL NOT print a secret
value.

#### Scenario: Personal registry present

- **GIVEN** `~/.agents/llm-providers.toml` exists with a `[models] ranking`
- **WHEN** a controller dispatches a worker
- **THEN** it reads the ranking from that file first
- **AND** it resolves the chosen provider credential with
  `llm-providers.py run -- <cmd>` (never by reading the env file)

#### Scenario: Registry missing or unsafe

- **GIVEN** the registry or its `env_path` is missing, unreadable, owned by
  another user, or not mode 0600
- **WHEN** a controller tries to resolve a model or credential
- **THEN** it stops and reports the exact error
- **AND** it does not guess a provider, a model, or a path

#### Scenario: Local OmniRoute gateway

- **GIVEN** OmniRoute runs locally for vendorization
- **WHEN** the registry declares the gateway
- **THEN** the provider alias is `omniroute` with
  `base_url = "http://127.0.0.1:20128/v1"` and
  `api_key_env = "OMNIROUTE_API_KEY"`
- **AND** the gateway is OpenAI-compatible, so workers use the standard
  `/v1/chat/completions` contract

#### Scenario: opencode harness model selection

- **GIVEN** a worker runs as an opencode TUI
- **WHEN** the controller starts it through herdr
- **THEN** it MUST start with `--standalone` (private server)
- **AND** it sets the model through the harness configuration (project
  `opencode.json` in the worker cwd, or the global config)
- **AND** it does not pass `--model`: that flag exists only on
  `opencode run`, a headless path that a herdr worker never uses
