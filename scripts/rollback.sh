#!/usr/bin/env bash
set -euo pipefail

STATE_DIR="${PAYLINK_DEPLOY_STATE_DIR:-${HOME}/.paylink-deploy}"
ENV_FILE="${PAYLINK_ENV_FILE:-${STATE_DIR}/deploy.env}"
COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-paylink}"
TARGET_TAG="${1:-}"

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

COMPOSE_ARGS=(compose --project-name "$COMPOSE_PROJECT_NAME")
if [ -f "$ENV_FILE" ]; then
  COMPOSE_ARGS+=(--env-file "$ENV_FILE")
fi

echo "Rolling back PayLink stack to PAYLINK_TAG=${TARGET_TAG}"
PAYLINK_TAG="$TARGET_TAG" docker "${COMPOSE_ARGS[@]}" up -d --no-build --wait --wait-timeout 120

echo "Verifying API liveness and readiness after rollback..."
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

echo "$TARGET_TAG" > "${STATE_DIR}/current-tag"
echo "Rollback succeeded to tag: $TARGET_TAG"
