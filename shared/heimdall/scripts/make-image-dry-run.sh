#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  echo "Usage: make-image-dry-run.sh [--help]  # build image and run fixture in container"
  exit 0
fi
cd "$(dirname "$0")/.."
./scripts/make-image.sh
CONTAINER_ENGINE="${CONTAINER_ENGINE:-podman}"
IMAGE="${IMAGE:-heimdall}"
"$CONTAINER_ENGINE" run --rm -e NVIDIA_API_KEY="${NVIDIA_API_KEY:-}" "$IMAGE"
