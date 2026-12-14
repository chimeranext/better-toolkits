#!/usr/bin/env bash
# /gdrive-mcp wrapper — lists the root of the resolved rclone remote.
# Remote: .rclone-config.json "remote" field, else first section of rclone.conf.
# Credentials: only the remote section's own client_id/secret (or rclone
# defaults when blank). Nothing is injected — forcing a different client than
# the token issuer breaks refresh (unauthorized_client).
set -euo pipefail

CONFIG_FILE="${HOME}/.config/google-workspace/rclone.conf"
if [ ! -f "${CONFIG_FILE}" ]; then
  CONFIG_FILE="${HOME}/.config/rclone/rclone.conf"
fi
DEFAULT_JSON="${HOME}/.config/google-workspace/.rclone-config.json"
RCLONE_BIN="${HOME}/.local/bin/rclone"
if [ ! -x "${RCLONE_BIN}" ]; then
  RCLONE_BIN="$(command -v rclone || echo rclone)"
fi

REMOTE="$(python3 -c 'import json,sys
try:
    d = json.load(open(sys.argv[1]))
    print(d.get("remote") or d.get("defaultRemote") or "")
except Exception:
    print("")' "${DEFAULT_JSON}")"
if [ -z "${REMOTE}" ]; then
  REMOTE="$(sed -n 's/^\[\(.*\)\]$/\1/p' "${CONFIG_FILE}" | head -n 1)"
fi
if [ -z "${REMOTE}" ]; then
  echo "gdrive-mcp: no remote found (see ${DEFAULT_JSON} or ${CONFIG_FILE})"
  exit 1
fi

echo "gdrive-mcp: rclone ls ${REMOTE}: (config ${CONFIG_FILE})"
exec "${RCLONE_BIN}" --config "${CONFIG_FILE}" ls "${REMOTE}:"
