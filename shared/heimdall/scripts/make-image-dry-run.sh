#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
./scripts/make-image.sh
CONTAINER_ENGINE="${CONTAINER_ENGINE:-podman}"
IMAGE="${IMAGE:-heimdall}"
"$CONTAINER_ENGINE" run --rm -e NVIDIA_API_KEY="${NVIDIA_API_KEY:-}" "$IMAGE"
