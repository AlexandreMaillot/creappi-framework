#!/usr/bin/env bash
# Démarre l'API Dart Frog en local. Lancé par VS Code (tâche run-api-dev) ou à la main :
#   ./scripts/run-api-dev.sh
# VS Code attend la ligne « Running on http://… » avant de lancer l'app.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../apps/{{SLUG}}_api"

[ -f .env ] || { echo "apps/{{SLUG}}_api/.env introuvable : copier .env.example en .env." >&2; exit 1; }
command -v dart_frog >/dev/null 2>&1 \
  || { echo "dart_frog absent : dart pub global activate dart_frog_cli" >&2; exit 1; }

set -a
# shellcheck disable=SC1091
. ./.env
set +a

dart pub get
exec dart_frog dev --port "${PORT:-8080}"
