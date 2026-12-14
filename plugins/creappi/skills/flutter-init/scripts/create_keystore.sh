#!/usr/bin/env bash
# Crée la clé de signature Android et android/key.properties.
#   create_keystore.sh <dossier android> <slug> <dname>
# Mot de passe : KEYSTORE_PASSWORD s'il est défini, sinon tiré au hasard. Il n'est
# jamais affiché ni passé en argument, il va seulement dans key.properties.
set -euo pipefail

ANDROID_DIR="${1:?dossier android manquant}"
SLUG="${2:?slug manquant}"
DNAME="${3:?dname manquant}"
KEYSTORE="$ANDROID_DIR/${SLUG}_keystore.jks"
PROPERTIES="$ANDROID_DIR/key.properties"

[ -d "$ANDROID_DIR" ] || { echo "dossier introuvable : $ANDROID_DIR" >&2; exit 1; }
for file in "$KEYSTORE" "$PROPERTIES"; do
  [ ! -e "$file" ] || { echo "déjà présent, rien n'est modifié : $file" >&2; exit 1; }
done

export KEYSTORE_PASSWORD="${KEYSTORE_PASSWORD:-$(openssl rand -hex 24)}"

keytool -genkeypair -keystore "$KEYSTORE" -keyalg RSA -keysize 2048 -validity 10000 \
  -alias "${SLUG}_keystore" -dname "$DNAME" \
  -storepass:env KEYSTORE_PASSWORD -keypass:env KEYSTORE_PASSWORD

umask 077
cat > "$PROPERTIES" <<PROPS
storePassword=$KEYSTORE_PASSWORD
keyPassword=$KEYSTORE_PASSWORD
keyAlias=${SLUG}_keystore
storeFile=../${SLUG}_keystore.jks
PROPS
echo "écrits : $KEYSTORE et $PROPERTIES (à sauvegarder hors du dépôt)"
