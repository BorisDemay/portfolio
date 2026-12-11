#!/usr/bin/env bash
set -euo pipefail

ENV="${1:-}"
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

usage() {
  echo "Usage: $0 {prod|preprod}" >&2
  exit 1
}

[[ "$ENV" == "prod" || "$ENV" == "preprod" ]] || usage

cd "$REPO_DIR"

BRANCH="main"
SERVICE="portfolio"

if [[ "$ENV" == "preprod" ]]; then
  BRANCH="dev"
  SERVICE="portfolio-preprod"
fi

# This clone only serves deployments: it always matches origin exactly
git fetch origin "$BRANCH"
git checkout -B "$BRANCH" "origin/$BRANCH"
git reset --hard "origin/$BRANCH"

docker compose up -d --build --force-recreate "$SERVICE"

echo "Deployed ${ENV} (${SERVICE}) from origin/${BRANCH}"
