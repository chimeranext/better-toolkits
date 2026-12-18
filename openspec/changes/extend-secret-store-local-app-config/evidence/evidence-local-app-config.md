# Evidence — extend-secret-store-local-app-config

## Scope

Documentation-only extension of `agent-secret-store` for repo-local TOML +
secrets-only dotenv (generic project-level example).

## Commands

```text
openspec validate extend-secret-store-local-app-config
→ exit 0 — Change 'extend-secret-store-local-app-config' is valid

python3 -c "import tomllib; tomllib.loads(open('shared/bootstrap/references/agent-secret-store/local-stack.example.toml','rb').read())"
→ tomllib: OK (via agent run)
```

## Files added or updated

- `shared/bootstrap/references/agent-secret-store/protocol.md` (§8 project profile)
- `shared/bootstrap/references/agent-secret-store/local-stack.example.toml` (new)
- `openspec/changes/extend-secret-store-local-app-config/**`

## Secret scan

Grep on `local-stack.example.toml` found no literal `password=`, `api_key=`, or
`sk-` token patterns.