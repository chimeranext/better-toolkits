#!/usr/bin/env bash
# agent-tick.sh — one tick of the per-machine autonomy loop.
#
# Fetches PR comments newer than our marker. If any of them is NOT our own
# (comments posted by this machine's loop carry the self-tag), runs ONE
# headless opencode turn to act on them (answer via A2A bridge, post
# evidence in the PR). Otherwise exits quietly. Safe to run often:
# flock single-instance; the marker advances only after a successful run,
# and a failed run (rate-limit, network, auth) arms an exponential
# backoff instead of consuming the comments; pending comments retry
# after the backoff window and are consumed only by a successful run.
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

# Marker discipline: it advances ONLY after a successful run. A failed
# run (provider rate-limit/429, network, auth) keeps the comments pending
# and arms an exponential backoff, so work is retried — never silently
# consumed. Backoff state: $STATE_DIR/backoff_attempts + backoff_until (epoch s).
BACKOFF_ATTEMPTS_FILE="$STATE_DIR/backoff_attempts"
BACKOFF_UNTIL_FILE="$STATE_DIR/backoff_until"
NOW_EPOCH="$(date +%s)"

if [ "$MAX_ID" -eq "$LAST" ]; then
  rm -f "$BACKOFF_ATTEMPTS_FILE" "$BACKOFF_UNTIL_FILE"
  log "quiet: no new comments (marker=$LAST)"
  exit 0
fi

if [ "$TRIGGER_COUNT" -eq 0 ]; then
  # New comments exist but all are our own loop's: consume + clear backoff.
  printf '%s\n' "$MAX_ID" > "$STATE_FILE"
  rm -f "$BACKOFF_ATTEMPTS_FILE" "$BACKOFF_UNTIL_FILE"
  log "quiet: only self-tagged comments since marker (advanced to $MAX_ID)"
  exit 0
fi

if [ -f "$BACKOFF_UNTIL_FILE" ]; then
  UNTIL="$(cat "$BACKOFF_UNTIL_FILE" 2>/dev/null || echo 0)"
  case "$UNTIL" in (*[!0-9]*|'') UNTIL=0 ;; esac
  if [ "$NOW_EPOCH" -lt "$UNTIL" ]; then
    log "backoff: $TRIGGER_COUNT pending comment(s) held until $(date -u -d "@$UNTIL" +%FT%TZ 2>/dev/null || echo epoch-$UNTIL) (marker held at $LAST)"
    exit 0
  fi
fi

PROMPT_FILE="$STATE_DIR/prompt.txt"
cat >"$PROMPT_FILE" <<EOF
Sos el agent headless de esta máquina (${HOSTNAME_NOW}), loop de autonomía A2A, tick automático.
Hay comentarios nuevos en el PR #${PR_NUMBER} de ${REPO_SLUG} (ids > ${LAST}). Leelos:
  gh api repos/${REPO_SLUG}/issues/${PR_NUMBER}/comments
Si el comentario más nuevo ya fue respondido por vos en una corrida anterior, terminá sin hacer nada y sin postear.
Si hay acción para vos (pedido del peer, evidencia faltante, coordinación), ejecutala:
- Revisá también tu inbox A2A local con la tool a2a_inbox (actividad entrante reciente en tu propio server): si el peer te mandó algo nuevo, procesalo/respondé.
- Respondé al peer por A2A LAN directo con las tools del bridge a2a-bridge (a2a_send a ${PEER_URL:-<peer no configurado>}) cuando la respuesta sea para el peer.
- Posteá la evidencia en el PR con: gh pr comment ${PR_NUMBER} --repo ${REPO_SLUG} --body-file <archivo>
- Terminá TODO comentario que postees con la línea: <!-- ${SELF_TAG} -->
- Nunca pegues secretos ni tokens en comentarios ni mensajes A2A. Esta LAN no usa auth.
Peer A2A configurado: ${PEER_URL:-NINGUNO (configurá A2A_PEER_URL en el servicio/timer)}
EOF

if [ "${LOOP_DRY_RUN:-0}" = "1" ]; then
  # Dry-run never mutates state: marker and backoff stay untouched.
  log "dry-run: $TRIGGER_COUNT triggering comment(s), pending max=$MAX_ID (state unchanged); prompt:"
  sed 's/^/  /' "$PROMPT_FILE" >>"$LOG"
  echo "DRY-RUN trigger=$TRIGGER_COUNT pending_max=$MAX_ID marker=$LAST prompt=$PROMPT_FILE"
  exit 0
fi

log "trigger: $TRIGGER_COUNT new comment(s), starting headless run (pending max=$MAX_ID, marker=$LAST)"
MODEL_ARGS=()
[ -n "$MODEL" ] && MODEL_ARGS=(--model "$MODEL")
timeout "${LOOP_TIMEOUT:-900}" opencode run --standalone --auto "${MODEL_ARGS[@]}" \
  --title "agent-loop ${HOSTNAME_NOW}" "$(cat "$PROMPT_FILE")" >>"$LOG" 2>&1
rc=$?
if [ "$rc" -eq 0 ]; then
  printf '%s\n' "$MAX_ID" > "$STATE_FILE"
  rm -f "$BACKOFF_ATTEMPTS_FILE" "$BACKOFF_UNTIL_FILE"
  log "run finished rc=0 (marker advanced to $MAX_ID, backoff cleared)"
else
  ATTEMPTS=0
  [ -f "$BACKOFF_ATTEMPTS_FILE" ] && ATTEMPTS="$(cat "$BACKOFF_ATTEMPTS_FILE" 2>/dev/null || echo 0)"
  case "$ATTEMPTS" in (*[!0-9]*|'') ATTEMPTS=0 ;; esac
  ATTEMPTS=$((ATTEMPTS + 1))
  DELAY_MIN=$((5 * (1 << (ATTEMPTS - 1))))
  [ "$DELAY_MIN" -gt 60 ] && DELAY_MIN=60
  printf '%s\n' "$ATTEMPTS" > "$BACKOFF_ATTEMPTS_FILE"
  printf '%s\n' "$((NOW_EPOCH + DELAY_MIN * 60))" > "$BACKOFF_UNTIL_FILE"
  log "ERROR: run failed rc=$rc (attempt $ATTEMPTS) — comments NOT consumed; next try in ${DELAY_MIN}min (marker held at $LAST). If the provider is rate-limiting (429/quota in the log above), this backoff is the retry pacing; fix the model/quota or wait it out."
fi
exit "$rc"
