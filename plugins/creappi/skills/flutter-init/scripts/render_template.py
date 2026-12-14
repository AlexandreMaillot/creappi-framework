#!/usr/bin/env python3
"""Remplit un gabarit d'assets/ : render_template.py <gabarit> <sortie> CLE=valeur ...

Remplace chaque {{CLE}}. Dans un .html, la valeur est échappée, sauf si la clé finit
par _HTML. Refuse d'écraser un fichier existant et de laisser une case vide.
"""
import html
import pathlib
import re
import sys


def main(argv):
    if len(argv) < 3:
        sys.exit(__doc__)
    source, target = pathlib.Path(argv[1]), pathlib.Path(argv[2])
    values = {}
    for pair in argv[3:]:
        key, separator, value = pair.partition("=")
        if not separator:
            sys.exit(f"argument sans « = » : {pair}")
        values[key] = value
    if target.exists():
        sys.exit(f"déjà présent, non modifié : {target}")

    text = source.read_text(encoding="utf-8")
    missing = sorted(
        key for key in set(re.findall(r"\{\{(\w+)\}\}", text)) if not values.get(key, "").strip()
    )
    if missing:
        sys.exit(f"valeurs manquantes pour {source.name} : {', '.join(missing)}")

    def fill(match):
        key = match.group(1)
        if target.suffix == ".html" and not key.endswith("_HTML"):
            return html.escape(values[key])
        return values[key]

    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(re.sub(r"\{\{(\w+)\}\}", fill, text), encoding="utf-8")
    if source.suffix == ".sh":
        target.chmod(0o755)
    print(f"écrit : {target}")


main(sys.argv)
