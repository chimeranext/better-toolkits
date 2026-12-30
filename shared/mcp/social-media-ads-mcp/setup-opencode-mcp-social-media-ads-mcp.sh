#!/usr/bin/env bash
# Provision non-secret Ads MCP workspace config (SCS slot->alias).
# Does NOT write secrets. Add secrets to ~/.agents/secrets.env manually.
set -euo pipefail
CONFIG_DIR="$HOME/.config/ads"
CONFIG_FILE="$CONFIG_DIR/credentials.toml"
mkdir -p "$CONFIG_DIR"
if [ ! -f "$CONFIG_FILE" ]; then
  cat > "$CONFIG_FILE" <<'TOML'
# Non-secret config only (SCS). Secrets live in ~/.agents/secrets.env.
# TOML: slot -> alias pointer. secrets.env: secret keyed by macro slot.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

ADS_WORKSPACE01 = "myworkspace"
TOML
  chmod 600 "$CONFIG_FILE"
  echo "Created $CONFIG_FILE"
else
  echo "Exists $CONFIG_FILE (unchanged)"
fi
cat <<'MSG'
Next (manual, secret stays in ~/.agents/secrets.env):
  ADS_WORKSPACE01=myworkspace
  %HOSTNAME%_MCP_ADS_%ADS_WORKSPACE01%_<FIELD>=<secret>
MSG
