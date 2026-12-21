# model-preferences Specification

## Purpose

Record the owner's preferred model order and the provider metadata
needed to use each entry, without storing any credential value.

## ADDED Requirements

### Requirement: Root config records an ordered ranking
The repo SHALL contain `config.toml` at the root with
`models.ranking` as an ordered array of tables, each with an explicit
`provider` (the serving provider alias) and `model` (that provider's
native model id), where the first entry is the most preferred.
The ranking SHALL list the owner-provided entries in the
owner-provided order.

#### Scenario: Ranking order is preserved
- **WHEN** a reader parses `config.toml` with a TOML parser
- **THEN** the first `models.ranking` entry is `provider = "opencode"` with `model = "muse-ember-1.1-free"`, and the five entries follow the owner order exactly

#### Scenario: Serving provider is never ambiguous
- **WHEN** the same model is available from two providers
- **THEN** each appears as its own entry with a different `provider` field, and no entry relies on parsing a slash prefix to know who serves it

### Requirement: Provider metadata is complete for each ranked provider
Every provider named in `models.ranking` SHALL have a
`models.providers.<alias>` table with a display name, and SHALL
declare an endpoint (literal or by environment variable) unless the
provider is harness-builtin.

#### Scenario: Builtin and gateway providers stay distinct
- **WHEN** a consumer looks up `models.providers.opencode`
- **THEN** it sees `kind = "builtin"` and no endpoint, while `openrouter`, `nvidia`, and `numes` each declare an endpoint

### Requirement: Credentials appear only as variable names
`config.toml` SHALL declare the secret store location in
`[secrets] env_path` and SHALL NOT contain any credential value or
prefix.
Each provider that needs a credential SHALL declare its environment
variable name in `api_key_env`, and MAY declare ordered
`api_key_env_fallbacks`.

#### Scenario: Secret scan finds no value
- **WHEN** the file is scanned for long token-like strings
- **THEN** no match exists, and the NVIDIA entry only names `NVIDIA_API_KEY` plus its two fallbacks

### Requirement: The file parses with a standard TOML parser
`config.toml` SHALL be valid TOML for Python `tomllib`.

#### Scenario: Parse gate passes
- **WHEN** `python3 -c "import tomllib; tomllib.load(open('config.toml','rb'))"` runs
- **THEN** it exits 0
