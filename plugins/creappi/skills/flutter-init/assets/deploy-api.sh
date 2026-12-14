#!/usr/bin/env bash
# Déploie l'API Dart Frog sur Cloud Run : ./deploy.sh
# Variables surchargeables : PROJECT_ID, REGION, SERVICE.
# Prérequis : gcloud authentifié, API Cloud Run et Cloud Build activées.
# Les secrets passent par Secret Manager (--set-secrets), jamais par ce script.
set -euo pipefail
cd "$(dirname "$0")"

PROJECT_ID="${PROJECT_ID:-{{GCP_PROJECT_ID}}}"
REGION="${REGION:-europe-west1}"
SERVICE="${SERVICE:-{{SERVICE_NAME}}}"

command -v dart_frog >/dev/null 2>&1 \
  || { echo "dart_frog absent : dart pub global activate dart_frog_cli" >&2; exit 1; }

dart pub get
dart_frog build

gcloud run deploy "$SERVICE" \
  --source build \
  --project "$PROJECT_ID" \
  --region "$REGION" \
  --allow-unauthenticated \
  --set-env-vars "APP_ENV=production"

echo "API déployée : $SERVICE ($PROJECT_ID, $REGION)"
