#!/usr/bin/env bash
# Construit l'APK release d'un flavor et l'envoie aux testeurs (Firebase App Distribution).
#   FIREBASE_ANDROID_APP_ID=1:...:android:... ./deploy.sh [development|staging|production]
# Facultatif : TESTER_GROUPS, BUILD_NUMBER, RELEASE_NOTES.
set -euo pipefail
cd "$(dirname "$0")"

FLAVOR="${1:-production}"
: "${FIREBASE_ANDROID_APP_ID:?Définir FIREBASE_ANDROID_APP_ID (console Firebase, app Android)}"
# Pas GROUPS : variable réservée par bash.
TESTER_GROUPS="${TESTER_GROUPS:-testeurs}"

[ -f android/key.properties ] || { echo "Signature absente : android/key.properties" >&2; exit 1; }

flutter build apk --flavor "$FLAVOR" --target "lib/main_${FLAVOR}.dart" --release \
  ${BUILD_NUMBER:+--build-number "$BUILD_NUMBER"}

firebase appdistribution:distribute "build/app/outputs/flutter-apk/app-${FLAVOR}-release.apk" \
  --app "$FIREBASE_ANDROID_APP_ID" \
  --groups "$TESTER_GROUPS" \
  ${RELEASE_NOTES:+--release-notes "$RELEASE_NOTES"}

echo "APK $FLAVOR envoyé au groupe : $TESTER_GROUPS"
