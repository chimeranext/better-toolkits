#!/usr/bin/env bash
# Provision Google Workspace MCP config pointers (non-secret).
# Secrets/tokens stay in rclone config and gmail token files (not in TOML).
set -euo pipefail
CONFIG_DIR="$HOME/.config/google-workspace"
CONFIG_FILE="$CONFIG_DIR/remotes.toml"
mkdir -p "$CONFIG_DIR"
if [ ! -f "$CONFIG_FILE" ]; then
  cat > "$CONFIG_FILE" <<'TOML'
# Non-secret config only. Maps alias -> rclone remote name.
# Secrets stay in rclone.conf; Gmail tokens stay in gmail-tokens/<account>.json.
default = "personal"
personal = "gdrive-personal"
TOML
  chmod 600 "$CONFIG_FILE"
  echo "Created $CONFIG_FILE"
else
  echo "Exists $CONFIG_FILE (unchanged)"
fi
echo "Google Workspace: configure rclone remote and gmail token files per README."
