#!/usr/bin/env bash
# Provision non-secret PostHog MCP workspace config (SCS slot->alias).
# Does NOT write secrets. Add the secret to ~/.agents/secrets.env manually.
set -euo pipefail
CONFIG_DIR="$HOME/.config/posthog"
CONFIG_FILE="$CONFIG_DIR/credentials.toml"
mkdir -p "$CONFIG_DIR"
if [ ! -f "$CONFIG_FILE" ]; then
  cat > "$CONFIG_FILE" <<'TOML'
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer + non-secret host/project. secrets.env: secret only.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

POSTHOG_WORKSPACE01 = "myworkspace"
myworkspace_host = "http://localhost:8000"
myworkspace_project_id = "1"
TOML
  chmod 600 "$CONFIG_FILE"
  echo "Created $CONFIG_FILE"
else
  echo "Exists $CONFIG_FILE (unchanged)"
fi
cat <<'MSG'
Next (manual, secret stays in ~/.agents/secrets.env):
  POSTHOG_WORKSPACE01=myworkspace
  %HOSTNAME%_MCP_POSTHOG_%POSTHOG_WORKSPACE01%_API_KEY=<secret>
MSG
