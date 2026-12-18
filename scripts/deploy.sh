#!/usr/bin/env bash
set -euo pipefail

TAG="${1:-$(git rev-parse --short HEAD)}"
STATE_DIR="${PAYLINK_DEPLOY_STATE_DIR:-${HOME}/.paylink-deploy}"
ENV_FILE="${PAYLINK_ENV_FILE:-${STATE_DIR}/deploy.env}"
COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-paylink}"

mkdir -p "$STATE_DIR"

if command -v flock >/dev/null 2>&1; then
  exec 9>"${STATE_DIR}/deploy.lock"
  flock 9
else
  LOCK_DIR="${STATE_DIR}/deploy.lock.d"
  while ! mkdir "$LOCK_DIR" 2>/dev/null; do
    sleep 1
  done
  trap 'rmdir "$LOCK_DIR" >/dev/null 2>&1 || true' EXIT
fi

COMPOSE_ARGS=(compose --project-name "$COMPOSE_PROJECT_NAME")
if [ -f "$ENV_FILE" ]; then
  COMPOSE_ARGS+=(--env-file "$ENV_FILE")
fi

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
PAYLINK_TAG="$TAG" docker "${COMPOSE_ARGS[@]}" up -d --no-build --wait --wait-timeout 120

echo "Verifying API liveness and readiness..."
API_ADDR="$(docker "${COMPOSE_ARGS[@]}" port api 3000 | head -n 1)"
if [ -z "$API_ADDR" ]; then
  echo "Could not determine published port for api service." >&2
  exit 1
fi
PUBLISHED_API_PORT="${API_ADDR##*:}"
curl --fail --silent --show-error "http://127.0.0.1:${PUBLISHED_API_PORT}/health"
echo ""
curl --fail --silent --show-error "http://127.0.0.1:${PUBLISHED_API_PORT}/health/ready"
echo ""

echo "$TAG" > "${STATE_DIR}/current-tag"
echo "Deployment succeeded for tag: $TAG"
