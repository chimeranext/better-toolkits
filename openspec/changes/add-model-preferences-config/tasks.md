# Tasks

## 1. OpenSpec change

- [x] 1.1 Write proposal, design, delta spec, and this task list under `openspec/changes/add-model-preferences-config/`

## 2. Root configuration

- [x] 2.1 Add `config.toml` at the repo root with the owner ranking in order
- [x] 2.2 Add provider metadata for `opencode`, `openrouter`, `nvidia`, and `numes` with credential variable names only

## 3. Verification

- [x] 3.1 Parse `config.toml` with Python `tomllib` and assert the five-entry order
- [x] 3.2 Assert no provider entry stores a secret value (only `*_env` names)
- [x] 3.3 Run `openspec validate add-model-preferences-config`
