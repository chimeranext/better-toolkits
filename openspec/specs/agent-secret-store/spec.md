# agent-secret-store Specification

## Purpose

Extend the unified secret store pattern to **project-local** configuration:
committable non-secret TOML plus a secrets-only dotenv referenced by
`[secrets].env_path`.

## Requirements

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

### Requirement: Canonical secret env path
The bootstrap CLI SHALL define `ENV_FILE_NAME` as `secrets.env` and SHALL
resolve `userEnvFile(home)` to `<home>/.agents/secrets.env`. The shell setup
script, audit output, and OpenCode references SHALL use the same path.

#### Scenario: New path is reported and sourced
- **WHEN** the user runs the shell setup or audit
- **THEN** the path is `~/.agents/secrets.env` and the rc source line points at that file

#### Scenario: Lookalike rc line does not count
- **WHEN** an rc file contains a source line for `mcp-secrets.env`
- **THEN** `shellEnvStatus` reports that rc file as unsourced for `secrets.env`

### Requirement: Heimdall user key fall-through
`resolveNvidiaKey` SHALL continue to the repo scope and then the environment
when `~/.agents/.heimdall.env` exists and passes the owner-only guardrail but
contains no NVIDIA key.

#### Scenario: User file without NVIDIA key reaches env key
- **WHEN** `~/.agents/.heimdall.env` is owner-only and holds no NVIDIA key and `NVIDIA_API_KEY` is in the environment
- **THEN** `resolveNvidiaKey` returns the environment key

#### Scenario: User file without NVIDIA key reaches repo key
- **WHEN** `~/.agents/.heimdall.env` is owner-only and holds no NVIDIA key and the repo `.heimdall.env` has an NVIDIA key
- **THEN** `resolveNvidiaKey` returns the repo key

#### Scenario: Aborts stay intact
- **WHEN** the user file is not owner-only or the repo file is not gitignored
- **THEN** the CLI exits 1 with the existing guidance
- **AND** when no source has a key, the final missing-key message still runs

### Requirement: Secret store env_path is fail-closed
The loader SHALL require `[secrets].env_path` in `~/.agents/llm-providers.toml`
(or `LLM_PROVIDERS_FILE`). The expanded path SHALL exist, belong to the current
user, and have mode `0600`. The loader SHALL exit non-zero with a clear message
when any check fails.

#### Scenario: Missing env_path fails closed
- **WHEN** the config has no `[secrets].env_path`
- **THEN** the loader exits 1 with an `env_path` error

#### Scenario: Wrong mode fails closed
- **WHEN** the env file has mode `0644`
- **THEN** the loader exits 1 and names mode `0600`

#### Scenario: Override selects config file
- **WHEN** `LLM_PROVIDERS_FILE` is set
- **THEN** the loader reads that file instead of the default user path

### Requirement: Provider and ranking validation
Each provider with a credential SHALL declare `api_key_env` as an environment
variable name and SHALL NOT contain a literal `api_key`. Each
`[[models.ranking]]` entry SHALL be a table with a non-empty `provider` and
`model`; `provider` SHALL name a declared `[models.providers.*]` alias. The
same model served by two providers SHALL be two entries. String entries SHALL
be rejected.

#### Scenario: Unknown ranking provider fails closed
- **WHEN** a `[[models.ranking]]` entry names a provider not declared in `[models.providers.*]`
- **THEN** the loader exits 1 and names the unknown provider

#### Scenario: Empty model fails closed
- **WHEN** a `[[models.ranking]]` entry has an empty `model`
- **THEN** the loader exits 1

#### Scenario: Same model on two providers
- **WHEN** the ranking has two table entries with the same `model` and different declared `provider` aliases
- **THEN** the loader accepts both entries

#### Scenario: Literal api_key rejected
- **WHEN** a provider table contains `api_key` with a value
- **THEN** the loader exits 1 and asks for `api_key_env`

### Requirement: Metrics are measured, never invented
The example config SHALL NOT contain invented throughput values. OpenRouter
MAY supply measured `throughput_last_30m`; NIM, OpenCode, and Numes SHALL NOT
claim throughput without an own dated measurement (`measured_at`).

#### Scenario: Undated metric for non-OpenRouter rejected
- **WHEN** a ranking entry for NIM, OpenCode, or Numes has a throughput metric and no `measured_at` date
- **THEN** the loader exits 1 and asks for an own dated measurement

### Requirement: Never print secrets
`show` SHALL print providers and ranking without secret values. `env` SHALL
print only `base_url` exports. `run -- <cmd...>` SHALL load secrets and
non-secrets into the child environment and SHALL NOT echo any secret value.

#### Scenario: Secret value is absent from output
- **WHEN** `show` or `env` runs with a populated `secrets.env`
- **THEN** no secret value appears in output

#### Scenario: Run passes values to child only
- **WHEN** `run -- <cmd...>` runs
- **THEN** the child sees the secret and `base_url` values in its environment and the loader prints no values

### Requirement: Selftest covers temporary fixtures
`selftest` SHALL run temporary fixtures for valid config, missing `env_path`,
bad permissions, and unknown ranking provider. It SHALL exit 0 only when all
cases pass.

#### Scenario: All fixtures pass
- **WHEN** `python3 shared/scripts/llm-providers.py selftest` runs
- **THEN** each fixture reports PASS and the exit code is 0

### Requirement: Protocol documents schema and precedence
`shared/bootstrap/references/agent-secret-store/protocol.md` SHALL document
both file schemas, the precedence explicit → env → `~/.agents/llm-providers.toml`
→ repo `config.toml`, the fail-closed rule, the never-print-secrets rule, and
the manual host migration steps.

#### Scenario: Protocol carries host migration steps
- **WHEN** the owner follows the protocol
- **THEN** the steps move values to `~/.agents/secrets.env` without printing them and update rc source lines to the full path

### Requirement: Subagent dispatch consumes the ranking
The subagent protocols SHALL read the ranking from
`~/.agents/llm-providers.toml` first and the repo `config.toml` second,
SHALL choose the first entry whose provider credentials resolve, and SHALL
stop and report when none resolves. They SHALL NOT print a credential value.

#### Scenario: No credential resolves
- **WHEN** no ranked provider has a resolvable credential
- **THEN** dispatch stops with a report and no worker starts on a different model
