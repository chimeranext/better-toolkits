#!/usr/bin/env bash
# Dogfood: project hook delegates to shared deny-delete-main-dev SSOT.
REPO_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
exec bash "$REPO_ROOT/shared/hooks/deny-delete-main-dev/adapters/cursor-before-shell.sh"
