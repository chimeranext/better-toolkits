#!/usr/bin/env bash
# Stop the headed Chrome CDP singleton started by chrome-cdp-up.sh.
set -euo pipefail

LOCK_DIR="${HOME}/.cache/devtools-e2e-browser"
PID_FILE="${LOCK_DIR}/chrome.pid"
PORT="${BROWSER_CDP_PORT:-9222}"
LOG_FILE="${LOCK_DIR}/chrome-cdp-down.log"
PROBE_OUT="${LOCK_DIR}/curl-probe-down.out"

mkdir -p "${LOCK_DIR}"

if [[ -f "${PID_FILE}" ]]; then
  pid="$(cat "${PID_FILE}")"
  if kill -0 "${pid}" 2>>"${LOG_FILE}"; then
    kill "${pid}" 2>>"${LOG_FILE}" || true
    for _ in 1 2 3 4 5 6 7 8 9 10; do
      if ! kill -0 "${pid}" 2>>"${LOG_FILE}"; then
        break
      fi
      sleep 0.2
    done
    if kill -0 "${pid}" 2>>"${LOG_FILE}"; then
      kill -9 "${pid}" 2>>"${LOG_FILE}" || true
    fi
    echo "devtools-e2e-browser: stopped Chrome pid ${pid}"
  else
    echo "devtools-e2e-browser: stale pid file (${pid})"
  fi
  rm -f "${PID_FILE}"
else
  echo "devtools-e2e-browser: no pid file at ${PID_FILE}"
fi

if curl -fsS "http://127.0.0.1:${PORT}/json/version" >"${PROBE_OUT}" 2>>"${LOG_FILE}"; then
  echo "devtools-e2e-browser: warning: something still answers on :${PORT}" >&2
  exit 1
fi

echo "devtools-e2e-browser: CDP :${PORT} is down"
