# agent-secret-store Specification (delta)

## Purpose

Extend the unified secret store pattern to **project-local** configuration:
committable non-secret TOML plus a secrets-only dotenv referenced by
`[secrets].env_path`.

## ADDED Requirements

### Requirement: Project local stack uses the same secrets env_path contract
A repo-local non-secret config file SHALL include `[secrets].env_path`
pointing at a gitignored secrets dotenv **inside the repository tree** (relative
to the repo root, or absolute under the checkout). The project loader SHALL
apply the same fail-closed checks as `shared/scripts/llm-providers.py`: path
exists, same owner, mode `0600`. The loader SHALL reject an `env_path` under
`~/.agents/` for the project/local-stack profile (that path is reserved for
multi-harness agent LLM secrets only).

#### Scenario: Missing project env_path fails closed
- **WHEN** the project TOML has no `[secrets].env_path`
- **THEN** the loader exits non-zero with an `env_path` error

#### Scenario: Wrong mode on project secrets file fails closed
- **WHEN** the secrets file has mode `0644`
- **THEN** the loader exits non-zero and names mode `0600`

#### Scenario: Project secrets under ~/.agents are rejected
- **WHEN** `[secrets].env_path` resolves under `~/.agents/`
- **THEN** the project loader exits non-zero and states that project secrets
  must not use the agent profile secret store

### Requirement: Non-secret parameters live only in committable TOML
Ports, public URLs, CORS origins, object-store endpoint/region/bucket, and
non-secret identifiers SHALL appear in the committable TOML. Credential values
SHALL NOT appear in that file. The example schema SHALL be product-agnostic
(project-level for plugin consumers), not branded to a single app stack.

#### Scenario: Ports and object-store public fields are in TOML
- **WHEN** a reader opens the documented example `local-stack.example.toml`
- **THEN** `[ports].postgres`, object-store endpoint/bucket (or equivalents),
  and URL fields are present as literals or derivable from `[ports]` without
  reading secrets

#### Scenario: Object-store secret key is env-name only
- **WHEN** the example declares object-store credentials
- **THEN** only `secret_access_key_env` (or equivalent `*_env` name) appears
  and no secret access-key value is present

### Requirement: Credential fields use environment variable names
Every secret field the app needs (database password, JWT secret, cookie
secret, API keys) SHALL be declared in TOML as an environment variable name
(`password_env`, `jwt_secret_env`, `api_key_env`, …). Literal keys such as
`password`, `secret`, `token`, or `api_key` with values in TOML SHALL be
rejected fail-closed.

#### Scenario: Literal password in TOML is rejected
- **WHEN** the project TOML contains `password = "example"`
- **THEN** the loader exits non-zero and instructs use of `password_env`

### Requirement: Project loader mirrors llm-providers subcommands
The repo loader SHALL expose `show`, `env`, and `run -- <cmd...>` with the
same semantics as `shared/scripts/llm-providers.py`: `show` and `env` never
print secret values; `run --` injects non-secret exports and parsed secrets
into the child environment only.

#### Scenario: Show lists env names not values
- **WHEN** `show` runs against a populated secrets file
- **THEN** output contains `password_env=` / `secret_access_key_env=` names
  and no line equals a secret value from the secrets file

### Requirement: Project config precedence is documented
`shared/bootstrap/references/agent-secret-store/protocol.md` SHALL document
precedence for the project profile: explicit input → environment → optional
user override TOML → repo committable default. An environment variable SHALL
override the default config file path when the repo documents one (for example
`LOCAL_STACK_FILE`).

#### Scenario: Override selects project config file
- **WHEN** the documented override env var points at an alternate TOML path
- **THEN** the loader reads that file instead of the repo default path

### Requirement: Example documents a generic project local stack
The repository SHALL ship `local-stack.example.toml` beside the protocol with
no secret values, covering generic `[ports]`, `[urls]`, `[object_store]`,
`[postgres]`, `[redis]`, and `[app]` `*_env` names for any plugin-consuming
repo. Product-specific export names belong in the consumer loader, not the
toolkit example keys.

#### Scenario: Example parses as valid TOML
- **WHEN** Python `tomllib` loads `local-stack.example.toml`
- **THEN** parsing succeeds and `[secrets].env_path` is present