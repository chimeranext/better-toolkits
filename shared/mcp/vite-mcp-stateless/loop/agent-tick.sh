#!/usr/bin/env bash
# agent-tick.sh — one tick of the per-machine autonomy loop.
#
# Fetches PR comments newer than our marker. If any of them is NOT our own
# (comments posted by this machine's loop carry the self-tag), runs ONE
# headless opencode turn to act on them (answer via A2A bridge, post
# evidence in the PR). Otherwise exits quietly. Safe to run often:
# flock single-instance, marker advances before the run so a failed run
# never retriggers the same comments.
#
# Env (per machine, set by the systemd unit / your shell):
#   A2A_PEER_URL   peer machine A2A base URL (required to act; e.g. http://192.168.1.215:8001)
#   LOOP_REPO      owner/repo to watch        (default: chimeranext/better-toolkits)
#   LOOP_PR        PR number to watch         (default: 306)
#   LOOP_MODEL     opencode model for the run (default: opencode default)
#   LOOP_TIMEOUT   seconds cap per run        (default: 900)
#   LOOP_DRY_RUN   1 = print decision + prompt, never invoke opencode
set -uo pipefail

REPO_SLUG="${LOOP_REPO:-chimeranext/better-toolkits}"
PR_NUMBER="${LOOP_PR:-306}"
PEER_URL="${A2A_PEER_URL:-}"
MODEL="${LOOP_MODEL:-}"
HOSTNAME_NOW="$(hostname)"
SELF_TAG="agent-loop-self:${HOSTNAME_NOW}"
STATE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/vite-mcp-agent-loop"
STATE_FILE="$STATE_DIR/last_comment_id"
LOG="$STATE_DIR/tick.log"
LOCK="$STATE_DIR/tick.lock"
mkdir -p "$STATE_DIR"

log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" >>"$LOG"; }

exec 9>"$LOCK"
flock -n 9 || { log "skip: another tick is running"; exit 0; }

LAST=0
[ -f "$STATE_FILE" ] && LAST="$(cat "$STATE_FILE" 2>/dev/null || echo 0)"
case "$LAST" in (*[!0-9]*|'') LAST=0 ;; esac

COMMENTS="$(gh api "repos/${REPO_SLUG}/issues/${PR_NUMBER}/comments?per_page=100" 2>>"$LOG")" || {
  log "ERROR: gh api failed (rc=$?) watching ${REPO_SLUG}#${PR_NUMBER}"
  exit 1
}

PARSED="$(printf '%s' "$COMMENTS" | LOOP_LAST="$LAST" LOOP_SELF_TAG="$SELF_TAG" python3 -c "
import json, sys, os
try:
    last = int(os.environ.get('LOOP_LAST', '0'))
    self_tag = os.environ.get('LOOP_SELF_TAG', '')
    comments = json.load(sys.stdin)
except Exception:
    sys.exit(1)
new = [c for c in comments if c.get('id', 0) > last]
max_id = max([c['id'] for c in new], default=last)
trigger = [c for c in new if self_tag not in (c.get('body') or '')]
print(max_id, len(trigger))
")" || {
  log "ERROR: failed to parse gh comments output (marker NOT advanced)"
  exit 1
}
read -r MAX_ID TRIGGER_COUNT <<<"$PARSED"
case "$MAX_ID" in (*[!0-9]*|'') log "ERROR: bad max comment id '$MAX_ID' (marker NOT advanced)"; exit 1 ;; esac
case "$TRIGGER_COUNT" in (*[!0-9]*|'') log "ERROR: bad trigger count '$TRIGGER_COUNT' (marker NOT advanced)"; exit 1 ;; esac

# Advance the marker BEFORE acting: consumed comments never retrigger,
# even if the run below fails (failures stay loud in the tick log).
printf '%s\n' "$MAX_ID" > "$STATE_FILE"

if [ "$TRIGGER_COUNT" -eq 0 ]; then
  log "quiet: no new non-self comments (marker=$MAX_ID)"
  exit 0
fi

PROMPT_FILE="$STATE_DIR/prompt.txt"
cat >"$PROMPT_FILE" <<EOF
Sos el agent headless de esta máquina (${HOSTNAME_NOW}), loop de autonomía A2A, tick automático.
Hay comentarios nuevos en el PR #${PR_NUMBER} de ${REPO_SLUG} (ids > ${LAST}). Leelos:
  gh api repos/${REPO_SLUG}/issues/${PR_NUMBER}/comments
Si el comentario más nuevo ya fue respondido por vos en una corrida anterior, terminá sin hacer nada y sin postear.
Si hay acción para vos (pedido del peer, evidencia faltante, coordinación), ejecutala:
- Respondé al peer por A2A LAN directo con las tools del bridge a2a-bridge (a2a_send a ${PEER_URL:-<peer no configurado>}) cuando la respuesta sea para el peer.
- Posteá la evidencia en el PR con: gh pr comment ${PR_NUMBER} --repo ${REPO_SLUG} --body-file <archivo>
- Terminá TODO comentario que postees con la línea: <!-- ${SELF_TAG} -->
- Nunca pegues secretos ni tokens en comentarios ni mensajes A2A. Esta LAN no usa auth.
Peer A2A configurado: ${PEER_URL:-NINGUNO (configurá A2A_PEER_URL en el servicio/timer)}
EOF

if [ "${LOOP_DRY_RUN:-0}" = "1" ]; then
  log "dry-run: $TRIGGER_COUNT triggering comment(s), marker advanced to $MAX_ID; prompt:"
  sed 's/^/  /' "$PROMPT_FILE" >>"$LOG"
  echo "DRY-RUN trigger=$TRIGGER_COUNT marker=$MAX_ID prompt=$PROMPT_FILE"
  exit 0
fi

log "trigger: $TRIGGER_COUNT new comment(s), starting headless run (marker=$MAX_ID)"
MODEL_ARGS=()
[ -n "$MODEL" ] && MODEL_ARGS=(--model "$MODEL")
timeout "${LOOP_TIMEOUT:-900}" opencode run --standalone --auto "${MODEL_ARGS[@]}" \
  --title "agent-loop ${HOSTNAME_NOW}" "$(cat "$PROMPT_FILE")" >>"$LOG" 2>&1
rc=$?
log "run finished rc=$rc"
exit "$rc"
