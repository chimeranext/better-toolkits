# SCS — Secret/Config Separation (doctrine)

> Policy and doctrine SSOT for separating secrets from non-secret
> configuration. This file is the doctrinal source. It applies to ANY
> config surface (TOML, YAML, JSON, INI, `.env`, process env).

## Doctrine

1. **`.env` / `secrets.env` holds secrets only.** A `.env` file (including
   `~/.agents/secrets.env`) MUST contain only secret values (tokens,
   credentials, API keys). It MUST NOT contain non-secret configuration
   (URLs, header names, templates, modes, timeouts, feature flags, model
   names, paths that are not secrets).
2. **Non-secret config lives in config files.** Non-secret configuration
   (format, shape, names, URLs, modes, defaults) lives in non-secret
   config files: TOML / YAML / JSON (for example `~/.agents/a2a-bridge.toml`,
   `config.toml`, `*.yaml`, `*.json`). These files are safe to template,
   version (as examples), and review.
3. **Derive, never store pre-built secret-bearing structures.** When a
   runtime value combines a secret with a non-secret shape (for example an
   auth header), the code MUST derive it at runtime from:
   - the secret value (read from secrets store or process env),
   - the non-secret format (read from config).
   It MUST NOT read or store a pre-built JSON/object of headers/credentials
   from `.env` or from a secret-named env var.
4. **No secret-indirection parameters.** Config MUST NOT contain a parameter
   that points to an env var with a pre-built secret blob. Example:
   `auth_headers_env = "SOME_VAR"` where the var holds a JSON header
   object. Config may define non-secret format. Code reads the secret
   value by a fixed, agreed key.
5. **No literal secrets in config files.** TOML/YAML/JSON config files MUST
   NOT contain literal secret values. They may contain non-secret field
   names and templates. They may reference the *name* of the fixed secret
   key only when that name is part of the documented contract. They must
   not contain the secret value.

## DAH — Derived Auth Headers (Strategy pattern)

Concrete application for auth:

- **Secret (secrets.env only):** the token/credential value.
  Example key (fixed contract): `%HOSTNAME%_MCP_A2A_WAKE_TOKEN=<value>`.
- **Format (non-secret config, e.g. TOML):**
  - `auth_header_name = "X-A2A-Wake-Token"`
  - `auth_header_value_template = "{token}"` (or `"Bearer {token}"`)
- **Runtime:** `header = { [auth_header_name]: template.replace("{token}", token) }`
- **Forbidden:** storing `{"X-A2A-Wake-Token":"..."}` (pre-built header JSON)
  in `.env`. Reading pre-built header JSON from env is also forbidden.
  `auth_headers_env` indirection to a secret blob is also forbidden.

## MCP multi-workspace credential slot model (default)

This is the DEFAULT contract for multi-workspace MCP credential resolution.

- **TOML (non-secret pointer/index, slot -> alias).** TOML declares the
  secrets store path, the default alias, and the slot-to-alias mapping.
  TOML MUST NOT contain secret values.
  ```toml
  secrets_env = "~/.agents/secrets.env"
  default = "habitanexus"

  LINEAR_WORKSPACE01 = "habitanexus"
  # LINEAR_WORKSPACE02 = "other"
  ```
- **secrets.env (secrets only).** The secret is stored under a literal macro
  key that includes the slot name. `secrets.env` MUST NOT store the
  slot->alias mapping (that mapping lives in TOML).
  ```env
  %HOSTNAME%_MCP_LINEAR_%LINEAR_WORKSPACE01%_API_KEY=<secret>
  ```
- **Resolution (runtime):**
  1. Read TOML (non-secret): `secrets_env`, `default`, and `SLOT_PREFIX* = alias`.
  2. Select alias: explicit `workspace` param, else TOML `default`.
  3. Find slot key in TOML where value == alias (slot -> alias).
  4. Build secret key: `keyTemplate.replace("{SLOT}", slot)` (literal macro key).
  5. Read secret value from `secrets.env` at `secrets_env` path.
- **Forbidden:** literal secret values in TOML. Storing alias->slot or
  slot->alias mapping in `secrets.env` is also forbidden. Assuming
  `~/.agents/secrets.env` path without a TOML `secrets_env` pointer is also
  forbidden. An env override `AGENTS_SECRETS_ENV_FILE` is allowed.
- **Legacy env override:** a direct provider env var (e.g. `LINEAR_API_KEY`)
  MAY be accepted only when no explicit workspace is requested.

## Rationale

- A pre-built secret blob in `.env` couples format and secret, makes
  rotation/error-prone parsing likely, and leaks structure into the secret
  store.
- Non-secret config is reviewable and templateable. Secrets are not.
- Derivation keeps one source of truth per concern (shape in config, value
  in secrets).

## Application

- **Agents/scripts:** never write secrets into TOML/YAML/JSON. Never write
  non-secrets into `.env`/`secrets.env`.
- **Installers:** provision a non-secret config template (example) when
  missing. Never overwrite an existing config. Never write secret values.
- **Reviews:** reject PRs that place header JSON / non-secret settings in
  `.env`, or secret values in config files.

## References

- Reference implementation: `shared/mcp/vite-mcp-stateless/bridge/server.js`
  (`authHeaders()` derives the header from TOML format + secrets.env token).
- Example (non-secret): `shared/mcp/vite-mcp-stateless/bridge/a2a-bridge.toml.example`.
- Related: StS (no suppressed signals), Jidoka (stop on anomaly).
