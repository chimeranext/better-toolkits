#!/usr/bin/env bash
# /google-workspace-oauth-setup — flujo guiado (v1.1.0)
# Configura remote(s) rclone de Google Drive con TU propio OAuth client.
# NO usa client compartido (retirado por Google/rclone en 2026) ni embebe credenciales.
# Evidencia:
# - https://rclone.org/drive/#making-your-own-client-id
# - https://forum.rclone.org/t/google-drive-and-google-photos-users-action-required/54005
# - https://developers.google.com/terms (developer credentials, b.1)
set -euo pipefail

cat <<'TXT'
==========================================
  google-workspace-apps — OAuth setup (client propio, OBLIGATORIO)

  El MCP (google-apps-multi-workspace) usa rclone. Cada remote debe tener
  TU PROPIO client_id/client_secret en su sección de rclone.conf.
  El client compartido de rclone se retira y dejará de funcionar en 2026.

  1) Crea TU propio client_id (NO compartido, NO embebido):
     https://console.cloud.google.com/ → APIs & Services → Credentials
     → OAuth client ID → Desktop app. Habilita Google Drive API.

  2) Configura rclone con tu client:
     rclone config
     (storage=drive; pega client_id/client_secret; NO los dejes en blanco)

  3) Si el remote YA existía / tenía token con client compartido (OBLIGATORIO):
     rclone config reconnect <remote>:
     -> responde Y a "Already have a token - refresh?"
     Repite por CADA remote.

  4) Verifica:
     rclone listremotes
     rclone lsf <remote>:

  5) (Opcional) default:
     export RCLONE_REMOTE=<remote>

  Referencia: ./google-workspace-oauth-setup.md
==========================================
TXT

CONFIG_JSON="$HOME/.config/google-workspace/.rclone-config.json"
CONFIG_RCLONE_GW="$HOME/.config/google-workspace/rclone.conf"
CONFIG_RCLONE_STD="$HOME/.config/rclone/rclone.conf"
RCLONE_BIN="${RCLONE_BIN:-$HOME/.local/bin/rclone}"
if [ ! -x "${RCLONE_BIN}" ]; then
  RCLONE_BIN="$(command -v rclone || echo rclone)"
fi

if [[ ! -f "$CONFIG_RCLONE_GW" && ! -f "$CONFIG_RCLONE_STD" ]]; then
  echo "[WARNING] No se encontró rclone.conf. Lanzando rclone config..."
  "${RCLONE_BIN}" config
  echo "[ACTION] Tras crear el remote, si usaste un client nuevo sobre uno viejo: rclone config reconnect <remote>: (refresh=Y)"
fi

echo "Listo. Remote por defecto: ${RCLONE_REMOTE:-<resuelto por llamada>}"
