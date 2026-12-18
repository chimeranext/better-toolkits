#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
CONTAINER_ENGINE="${CONTAINER_ENGINE:-podman}"
IMAGE="${IMAGE:-heimdall}"
"$CONTAINER_ENGINE" build -t "$IMAGE" -f Containerfile .
