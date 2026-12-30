#!/usr/bin/env bash
# Idempotent headed Chrome with remote debugging (CDP).
# MfS: Make targets must call this script — never inline docker/chrome recipes.
set -euo pipefail

PORT="${BROWSER_CDP_PORT:-9222}"
CDP_URL="${BROWSER_CDP_URL:-http://127.0.0.1:${PORT}}"
PROFILE_DIR="${BROWSER_CDP_USER_DATA_DIR:-${HOME}/.cache/devtools-e2e-browser/chrome-profile}"
LOCK_DIR="${HOME}/.cache/devtools-e2e-browser"
LOCK_FILE="${LOCK_DIR}/chrome-cdp.lock"
LOG_FILE="${LOCK_DIR}/chrome-cdp-up.log"
PROBE_OUT="${LOCK_DIR}/curl-probe.out"

mkdir -p "${LOCK_DIR}" "${PROFILE_DIR}"

# Headless is forbidden — fail closed before spawn.
if [[ "${HEADLESS:-}" =~ ^(1|true|yes|on)$ ]]; then
  echo "devtools-e2e-browser: HEADLESS=${HEADLESS} is forbidden (headed Chrome only)" >&2
  exit 2
fi
if [[ "${CHROME_HEADLESS:-}" =~ ^(1|true|yes|on)$ ]]; then
  echo "devtools-e2e-browser: CHROME_HEADLESS is forbidden (headed Chrome only)" >&2
  exit 2
fi
for arg in "$@"; do
  if [[ "${arg}" == --headless || "${arg}" == --headless=* ]]; then
    echo "devtools-e2e-browser: headless flag forbidden: ${arg}" >&2
    exit 2
  fi
done

if curl -fsS "${CDP_URL%/}/json/version" >"${LOCK_DIR}/version.json" 2>>"${LOG_FILE}"; then
  if grep -q 'HeadlessChrome' "${LOCK_DIR}/version.json"; then
    echo "devtools-e2e-browser: CDP is up but reports HeadlessChrome — refuse" >&2
    exit 2
  fi
  echo "devtools-e2e-browser: CDP already up at ${CDP_URL}"
  cat "${LOCK_DIR}/version.json"
  exit 0
fi

pick_chrome() {
  local candidate
  for candidate in google-chrome-stable google-chrome chromium-browser chromium; do
    if candidate_path="$(command -v "${candidate}")"; then
      printf '%s\n' "${candidate_path}"
      return 0
    fi
  done
  echo "devtools-e2e-browser: no Chrome/Chromium binary on PATH" >&2
  exit 1
}

CHROME_BIN="$(pick_chrome)"

# flock: one launcher across worktrees
exec 9>"${LOCK_FILE}"
if ! flock -n 9; then
  # Another launcher holds the lock — wait briefly for CDP
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    if curl -fsS "${CDP_URL%/}/json/version" >"${PROBE_OUT}" 2>>"${LOG_FILE}"; then
      echo "devtools-e2e-browser: CDP became ready at ${CDP_URL}"
      exit 0
    fi
    sleep 0.5
  done
  echo "devtools-e2e-browser: lock busy and CDP not ready" >&2
  exit 1
fi

# Re-check under lock
if curl -fsS "${CDP_URL%/}/json/version" >"${LOCK_DIR}/version.json" 2>>"${LOG_FILE}"; then
  echo "devtools-e2e-browser: CDP already up at ${CDP_URL}"
  exit 0
fi

nohup "${CHROME_BIN}" \
  --remote-debugging-port="${PORT}" \
  --user-data-dir="${PROFILE_DIR}" \
  --no-first-run \
  --no-default-browser-check \
  about:blank \
  >>"${LOG_FILE}" 2>&1 &

echo $! >"${LOCK_DIR}/chrome.pid"

for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
  if curl -fsS "${CDP_URL%/}/json/version" >"${LOCK_DIR}/version.json" 2>>"${LOG_FILE}"; then
    if grep -q 'HeadlessChrome' "${LOCK_DIR}/version.json"; then
      echo "devtools-e2e-browser: launched Chrome is headless — abort" >&2
      exit 2
    fi
    echo "devtools-e2e-browser: headed Chrome CDP ready at ${CDP_URL}"
    cat "${LOCK_DIR}/version.json"
    exit 0
  fi
  sleep 0.25
done

echo "devtools-e2e-browser: timed out waiting for ${CDP_URL}" >&2
exit 1
