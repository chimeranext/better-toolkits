#!/usr/bin/env bash
# install-timer.sh — install the per-machine autonomy loop as a systemd
# --user timer. Run once per machine, from a checkout of this branch.
#
# Usage:
#   loop/install-timer.sh <PEER_URL> [INTERVAL_MIN=5] [MODEL]
# Example (lenovo side):
#   loop/install-timer.sh http://192.168.1.215:8001 5
# Example (aorus side):
#   loop/install-timer.sh http://192.168.1.87:8001 5
#
# The tick only invokes the LLM when the watched PR has new comments not
# authored by this machine's loop, so an idle loop costs nothing. The
# marker is seeded to the newest comment at install time: history never
# triggers a run.
set -euo pipefail

PEER_URL="${1:?usage: install-timer.sh <PEER_URL> [INTERVAL_MIN=5] [MODEL]}"
INTERVAL_MIN="${2:-5}"
MODEL="${3:-}"
LOOP_PR="${LOOP_PR:-306}"
LOOP_REPO="${LOOP_REPO:-chimeranext/better-toolkits}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TICK="$SCRIPT_DIR/agent-tick.sh"
[ -x "$TICK" ] || chmod +x "$TICK"
REPO_ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel)"

UNIT_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
STATE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/vite-mcp-agent-loop"
mkdir -p "$UNIT_DIR" "$STATE_DIR"

# Seed the marker to the newest existing comment: no backlog triggers.
LATEST_ID="$(gh api "repos/${LOOP_REPO}/issues/${LOOP_PR}/comments?per_page=100" \
  --jq '[.[].id] | max // 0')"
printf '%s\n' "$LATEST_ID" > "$STATE_DIR/last_comment_id"
# (Re)install starts clean: no stale backoff from a previous unit survives.
rm -f "$STATE_DIR/backoff_attempts" "$STATE_DIR/backoff_until"
echo "seeded marker at comment id $LATEST_ID (history will not trigger)"

cat > "$UNIT_DIR/vite-mcp-agent-loop.service" <<EOF
[Unit]
Description=viteMCP A2A agent autonomy loop (per-machine tick)
After=network-online.target

[Service]
Type=oneshot
WorkingDirectory=${REPO_ROOT}
Environment=A2A_PEER_URL=${PEER_URL}
Environment=LOOP_REPO=${LOOP_REPO}
Environment=LOOP_PR=${LOOP_PR}
Environment=LOOP_MODEL=${MODEL}
Environment=PATH=${HOME}/.local/bin:${HOME}/.opencode/bin:/usr/local/bin:/usr/bin:/bin
ExecStart=${TICK}
StandardOutput=append:${STATE_DIR}/tick.log
StandardError=append:${STATE_DIR}/tick.log
EOF

cat > "$UNIT_DIR/vite-mcp-agent-loop.timer" <<EOF
[Unit]
Description=Run viteMCP A2A agent loop tick every ${INTERVAL_MIN} min

[Timer]
OnBootSec=2min
OnUnitActiveSec=${INTERVAL_MIN}min
AccuracySec=30s

[Install]
WantedBy=timers.target
EOF

systemctl --user daemon-reload
systemctl --user enable --now vite-mcp-agent-loop.timer
systemctl --user list-timers vite-mcp-agent-loop.timer --no-pager | head -5
echo "installed: timer every ${INTERVAL_MIN} min, peer=${PEER_URL}, model=${MODEL:-<opencode default>}"
echo "logs: ${STATE_DIR}/tick.log   |   manual tick: ${TICK}"
echo "uninstall: systemctl --user disable --now vite-mcp-agent-loop.timer"
