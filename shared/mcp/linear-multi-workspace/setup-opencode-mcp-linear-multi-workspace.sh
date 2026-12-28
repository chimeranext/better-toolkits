#!/usr/bin/env bash
# Provision non-secret Linear MCP workspace config (SCS slot->alias).
# Does NOT write secrets. Add the secret to ~/.agents/secrets.env manually.
set -euo pipefail
CONFIG_DIR="$HOME/.config/linear"
CONFIG_FILE="$CONFIG_DIR/credentials.toml"
SECRETS_FILE="$HOME/.agents/secrets.env"
mkdir -p "$CONFIG_DIR"
if [ ! -f "$CONFIG_FILE" ]; then
  cat > "$CONFIG_FILE" <<'TOML'
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

LINEAR_WORKSPACE01 = "myworkspace"
TOML
  chmod 600 "$CONFIG_FILE"
  echo "Created $CONFIG_FILE"
else
  echo "Exists $CONFIG_FILE (unchanged)"
fi
cat <<'MSG'
Next (manual, secret stays in ~/.agents/secrets.env):
  LINEAR_WORKSPACE01=myworkspace
  %HOSTNAME%_MCP_LINEAR_%LINEAR_WORKSPACE01%_API_KEY=<secret>
MSG
