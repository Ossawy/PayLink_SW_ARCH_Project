#!/usr/bin/env bash
set -euo pipefail

TAG="${1:-$(git rev-parse --short HEAD)}"
API_PORT="${API_PORT:-3000}"
STATE_DIR=".deploy"

mkdir -p "$STATE_DIR"

echo "Building commit-tagged PayLink images for tag: $TAG"
docker build -t "paylink-app:${TAG}" -f Dockerfile .
docker build -t "paylink-mocks:${TAG}" -f mocks/Dockerfile .

if [ -f "${STATE_DIR}/current-tag" ]; then
  CURRENT_TAG="$(cat "${STATE_DIR}/current-tag")"
  if [ "$CURRENT_TAG" != "$TAG" ]; then
    echo "$CURRENT_TAG" > "${STATE_DIR}/previous-tag"
  fi
fi

echo "Starting PayLink stack with PAYLINK_TAG=${TAG}"
PAYLINK_TAG="$TAG" docker compose up -d --no-build --wait --wait-timeout 120

echo "Verifying API liveness and readiness..."
curl --fail --silent --show-error "http://127.0.0.1:${API_PORT}/health"
echo ""
curl --fail --silent --show-error "http://127.0.0.1:${API_PORT}/health/ready"
echo ""

echo "$TAG" > "${STATE_DIR}/current-tag"
echo "Deployment succeeded for tag: $TAG"
