# Design

## D1: Same split, two scopes

| Scope | Non-secret TOML | Secrets dotenv |
| --- | --- | --- |
| Agent / harness (existing) | `~/.agents/llm-providers.toml` | `[secrets].env_path` → e.g. `~/.agents/secrets.env` |
| Project / local stack (new) | Committable path under the repo (e.g. `config/local-stack.toml`) | `[secrets].env_path` → gitignored file **inside the repo** (e.g. `.env.secrets`). Never `~/.agents/…`. |

Both scopes use the same **rules**:

- `[secrets].env_path` is required; the loader validates exist, owner, mode `0600`.
- Credential **values** live only in the secrets file; TOML holds **names**
  (`api_key_env`, `password_env`, `secret_access_key_env`, `url_env`, …).
- Literal forbidden keys in TOML: `api_key`, `password`, `secret`, `token`,
  `private_key`, and values that match env-var **value** shapes (long tokens,
  `sk-` prefixes) → fail-closed.

## D2: Precedence (project profile)

1. **Explicit** (CLI flag / constructor argument).
2. **Environment** (`NAME=value` on the process; config file override such as
   `LOCAL_STACK_FILE` or project-specific `STACK_CONFIG_FILE`).
3. **User** (optional non-secret override the repo documents; MUST NOT place
   **project secrets** under `~/.agents/` — that tree is agent/LLM harness only).
4. **Repo** (committable default, e.g. `config/local-stack.toml`).

Explicit beats environment; environment beats user; user beats repo default.

## D3: Non-secret exports

Project loaders SHOULD implement:

- `show` — resolved paths, ports, URLs, bucket names, and `*_env` names only.
- `env` — `export` lines for non-secret keys the app and Compose need
  (ports, `S3_ENDPOINT`, `S3_BUCKET`, `BACKEND_URL`, CORS origins as
  quoted strings).
- `run -- <cmd...>` — merge current environment, non-secret exports, then
  secrets parsed from `env_path` (child inherits; loader never prints values).

Reference implementation: `shared/scripts/llm-providers.py` (agent LLM scope).

## D4: Derived values

Repos MAY derive URLs from ports in TOML (e.g. `S3_ENDPOINT` from
`http://127.0.0.1:{ports.minio_api}`). The committed TOML SHOULD still list
either the explicit URL or the port table so `show` is self-explanatory;
loaders document the derivation rule in the repo README, not in secrets.

## D5: Example layout (generic project local stack)

See `local-stack.example.toml`: `[ports]`, `[urls]`, `[s3]` (public fields +
`secret_access_key_env`), `[postgres]` / `[medusa]` with `password_env` and
`jwt_secret_env` only as names.

## Paths touched

- `shared/bootstrap/references/agent-secret-store/protocol.md`
- `shared/bootstrap/references/agent-secret-store/local-stack.example.toml` (new)
- `openspec/changes/extend-secret-store-local-app-config/**`