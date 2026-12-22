#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-image.sh [--help]  # build the container image (CONTAINER_ENGINE, IMAGE)"
  exit 0
fi
cd "$(dirname "$0")/.."
CONTAINER_ENGINE="${CONTAINER_ENGINE:-podman}"
IMAGE="${IMAGE:-heimdall}"
"$CONTAINER_ENGINE" build -t "$IMAGE" -f Containerfile .
