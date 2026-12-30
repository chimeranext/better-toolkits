#!/usr/bin/env bash
# Provision non-secret Stitch MCP workspace config (SCS slot->alias).
# Stitch mints access token via gcloud per call; no secret in TOML.
set -euo pipefail
CONFIG_DIR="$HOME/.config/stitch"
CONFIG_FILE="$CONFIG_DIR/credentials.toml"
mkdir -p "$CONFIG_DIR"
if [ ! -f "$CONFIG_FILE" ]; then
  cat > "$CONFIG_FILE" <<'TOML'
# Non-secret config only (SCS). Stitch mints access token via gcloud per call.
# TOML: slot -> alias pointer + non-secret project config.
secrets_env = "~/.agents/secrets.env"
default = "myworkspace"

STITCH_WORKSPACE01 = "myworkspace"
myworkspace_gcp_project = "123456789012"
myworkspace_project_id = "stitch-project-id"
TOML
  chmod 600 "$CONFIG_FILE"
  echo "Created $CONFIG_FILE"
else
  echo "Exists $CONFIG_FILE (unchanged)"
fi
echo "Stitch config ready. No secret token required (gcloud auth used at runtime)."
