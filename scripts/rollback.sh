#!/usr/bin/env bash
set -euo pipefail

STATE_DIR=".deploy"
API_PORT="${API_PORT:-3000}"
TARGET_TAG="${1:-}"

if [ -z "$TARGET_TAG" ]; then
  if [ -f "${STATE_DIR}/previous-tag" ]; then
    TARGET_TAG="$(cat "${STATE_DIR}/previous-tag")"
  else
    echo "Usage: bash scripts/rollback.sh <previous-image-tag>" >&2
    echo "No ${STATE_DIR}/previous-tag file found." >&2
    exit 1
  fi
fi

if ! docker image inspect "paylink-app:${TARGET_TAG}" >/dev/null 2>&1; then
  echo "Image paylink-app:${TARGET_TAG} not found locally." >&2
  exit 1
fi

if ! docker image inspect "paylink-mocks:${TARGET_TAG}" >/dev/null 2>&1; then
  echo "Image paylink-mocks:${TARGET_TAG} not found locally." >&2
  exit 1
fi

echo "Rolling back PayLink stack to PAYLINK_TAG=${TARGET_TAG}"
PAYLINK_TAG="$TARGET_TAG" docker compose up -d --no-build --wait --wait-timeout 120

echo "Verifying API liveness and readiness after rollback..."
curl --fail --silent --show-error "http://127.0.0.1:${API_PORT}/health"
echo ""
curl --fail --silent --show-error "http://127.0.0.1:${API_PORT}/health/ready"
echo ""

echo "$TARGET_TAG" > "${STATE_DIR}/current-tag"
echo "Rollback succeeded to tag: $TARGET_TAG"
