#!/usr/bin/env bash
# Construit le zip du plugin à envoyer sur le compte claude.ai.
#   build_zip.sh <sortie.zip> [révision git, défaut origin/main]
# Ajoute par-dessus le plugin public les fichiers privés du Mac, rangés comme le plugin
# dans ~/.claude/creappi/prive/ (CREAPPI_PRIVATE_DIR pour un autre dossier).
# Le zip contient donc des données privées : jamais dans un dépôt ni un envoi public.
set -euo pipefail

OUT="${1:?sortie.zip manquante}"
REVISION="${2:-origin/main}"
PRIVATE_DIR="${CREAPPI_PRIVATE_DIR:-$HOME/.claude/creappi/prive}"
REPO="$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)"

[ ! -e "$OUT" ] || { echo "déjà présent, non modifié : $OUT" >&2; exit 1; }
[ -d "$PRIVATE_DIR" ] || { echo "fichiers privés introuvables : $PRIVATE_DIR" >&2; exit 1; }
mkdir -p "$(dirname "$OUT")"
OUT="$(cd "$(dirname "$OUT")" && pwd)/$(basename "$OUT")"

git -C "$REPO" archive --format=zip -o "$OUT" "$REVISION:plugins/creappi"
(cd "$PRIVATE_DIR" && zip -qr "$OUT" . -x '*.DS_Store')
unzip -tq "$OUT"
