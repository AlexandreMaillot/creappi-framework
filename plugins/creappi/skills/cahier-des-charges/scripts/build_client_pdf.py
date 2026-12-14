#!/usr/bin/env python3
"""Génère le cahier des charges client en PDF : build_client_pdf.py <donnees.json> <sortie.pdf>

Le format des données est celui d'assets/client-pdf.example.json. Une clé inconnue est
refusée, pour qu'une charge, une complexité ou un prix d'estimation ne parte jamais au client.
Chrome ou Chromium fait le rendu (CHROME_PATH pour en imposer un).
"""
import base64
import html
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ASSETS = pathlib.Path(__file__).resolve().parent.parent / "assets"
PALETTE = ["#6aa287", "#e9a86b", "#8b9be6", "#e58b8b", "#b99ad6"]
GREY = "#a9b3b0"
SCHEMA = {
    "document": (
        {"projet", "sous_titre", "client", "date", "presentation", "themes", "hors_perimetre"},
        {"chiffres", "espaces"},
    ),
    "chiffre": ({"valeur", "texte"}, set()),
    "espace": ({"nom", "texte"}, set()),
    "thème": ({"titre", "stories"}, {"intro"}),
    "story": ({"id", "role", "je_veux", "afin", "criteres"}, {"note"}),
}


def check(kind, item, where):
    required, optional = SCHEMA[kind]
    if not isinstance(item, dict):
        sys.exit(f"{where} : objet attendu")
    unknown = sorted(item.keys() - required - optional)
    if unknown:
        sys.exit(f"{where} : clé interdite {', '.join(unknown)} (ni temps, ni prix, ni complexité)")
    empty = sorted(key for key in required if not item.get(key))
    if empty:
        sys.exit(f"{where} : valeur manquante {', '.join(empty)}")


def validate(data):
    check("document", data, "document")
    for number in data.get("chiffres", []):
        check("chiffre", number, "chiffres")
    for space in data.get("espaces", []):
        check("espace", space, "espaces")
    seen = set()
    for theme in data["themes"]:
        check("thème", theme, f"thème {theme.get('titre', '?')}")
        for story in theme["stories"]:
            check("story", story, f"story {story.get('id', '?')}")
            if story["id"] in seen:
                sys.exit(f"story {story['id']} : identifiant en double")
            seen.add(story["id"])
    return len(seen)


def text(value):
    return html.escape(str(value))


def data_uri(path, mime):
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode()}"


def letter(index):
    return chr(65 + index) if index < 26 else str(index + 1)


def criterion(value):
    return re.sub(r"(^|, )(Étant donné|Quand|Alors|Et)\b", r"\1<b>\2</b>", text(value))


def badge(label, color, size=""):
    return f'<span class="badge {size}" style="background:{color}">{label}</span>'


def heading(label, color, title, intro):
    return (
        f'<div class="theme-h" style="background:linear-gradient(90deg,{color}22,transparent)">'
        f'{badge(label, color, "big")}<div><h2>{text(title)}</h2><p>{text(intro)}</p></div></div>'
    )


def card(story, color, role_color):
    criteria = "".join(f"<li>{criterion(c)}</li>" for c in story["criteres"])
    note = f'<div class="note">{text(story["note"])}</div>' if story.get("note") else ""
    role = text(story["role"])
    elided = story["role"][:1].lower() in "aeiouyàâéèêîô"
    as_role = f"<b>En tant qu'</b>{role}" if elided else f"<b>En tant que</b> {role}"
    return (
        f'<div class="card" style="border-top-color:{color}"><div class="card-h">'
        f'<span class="id" style="color:{color}">{text(story["id"])}</span>'
        f'<span class="role" style="background:{role_color}1f;color:{role_color}">'
        f"{role[:1].upper() + role[1:]}</span></div>"
        f'<p class="story">{as_role}, <b>je veux</b> {text(story["je_veux"])}, '
        f'<b>afin</b> {text(story["afin"])}.</p>'
        f'<div class="ac">Critères d\'acceptation</div><ul class="checks">{criteria}</ul>{note}</div>'
    )


def render(data, total):
    logo = data_uri(ASSETS / "logo-creappi.png", "image/png")
    fonts = "".join(
        f"@font-face{{font-family:Inter;font-weight:{weight};"
        f"src:url({data_uri(ASSETS / 'fonts' / f'Inter-{name}.ttf', 'font/ttf')})}}"
        for name, weight in (("Regular", 400), ("SemiBold", 600), ("Bold", 700))
    )
    css = (ASSETS / "client-pdf.css").read_text(encoding="utf-8")
    themes, excluded = data["themes"], data["hors_perimetre"]
    roles = list(dict.fromkeys(s["role"] for t in themes for s in t["stories"]))
    role_colors = {role: PALETTE[i % len(PALETTE)] for i, role in enumerate(roles)}

    toc, sections = [], []
    for index, theme in enumerate(themes):
        color = PALETTE[index % len(PALETTE)]
        toc.append(
            f'<div>{badge(letter(index), color)}<span class="t">{text(theme["titre"])}</span>'
            f'<span class="n">{len(theme["stories"])}</span></div>'
        )
        cards = [card(s, color, role_colors[s["role"]]) for s in theme["stories"]]
        sections.append(
            f'<section class="theme">{heading(letter(index), color, theme["titre"], theme.get("intro", ""))}'
            f'{"".join(cards)}</section>'
        )
    toc.append(
        f'<div>{badge("✕", GREY)}<span class="t">Hors périmètre</span>'
        f'<span class="n">{len(excluded)}</span></div>'
    )
    numbers = [{"valeur": total, "texte": "fonctionnalités décrites"}, *data.get("chiffres", [])]
    kpis = "".join(
        f'<div class="kpi"><b>{text(n["valeur"])}</b><span>{text(n["texte"])}</span></div>' for n in numbers
    )
    spaces = "".join(
        f'<div class="space">{badge(text(s["nom"])[:1].upper(), PALETTE[i % len(PALETTE)])}'
        f'<h3>{text(s["nom"])}</h3><p>{text(s["texte"])}</p></div>'
        for i, s in enumerate(data.get("espaces", []))
    )
    exclusions = "".join(f'<div class="ex"><span class="x">✕</span><span>{text(x)}</span></div>' for x in excluded)
    project = text(data["projet"])
    return f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<title>{project} - Cahier des charges</title><style>{fonts}{css}</style></head><body>
<div class="cover"><div class="blob green"></div><div class="blob yellow"></div>
<img class="logo" src="{logo}" alt="Créapp-i">
<div class="kicker">Cahier des charges fonctionnel</div>
<h1>{project}</h1><div class="sub">{text(data["sous_titre"])}</div>
<div class="meta"><div>Préparé par <b>Créapp-i</b> pour <b>{text(data["client"])}</b><br>{text(data["date"])}</div>
<span class="conf">Confidentiel</span></div></div>
<h2 class="title">En bref</h2><p class="lead">{text(data["presentation"])}</p>
<div class="row">{kpis}</div><div class="row">{spaces}</div>
<div class="how"><h3>Comment lire ce document</h3>
<p>Chaque fonctionnalité est racontée du point de vue de la personne qui l'utilise : <b>qui</b> (en tant que), <b>quoi</b> (je veux) et <b>pourquoi</b> (afin de).</p>
<p>Les <b>critères d'acceptation</b> décrivent ce qui doit se passer pour que la fonctionnalité soit considérée comme terminée. Ils serviront de base aux tests de validation.</p></div>
<h2 class="title small">Sommaire</h2><div class="toc">{"".join(toc)}</div>
<div class="newpage">{"".join(sections)}</div>
<section class="newpage">{heading("✕", GREY, "Hors périmètre", "Ces éléments ne font pas partie de la première version. Ils pourront faire l'objet d'une évolution, sur devis séparé.")}
<div class="exgrid">{exclusions}</div><div class="end"><img src="{logo}" alt="Créapp-i"></div></section>
</body></html>"""


def find_chrome():
    candidates = [
        os.environ.get("CHROME_PATH"),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/opt/pw-browsers/chromium",
        *(shutil.which(n) for n in ("google-chrome", "chromium", "chromium-browser", "chrome")),
    ]
    for path in candidates:
        if path and os.path.isfile(path) and os.access(path, os.X_OK):
            return path
    sys.exit("Chrome ou Chromium introuvable : définir CHROME_PATH")


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    source, target = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]).resolve()
    data = json.loads(source.read_text(encoding="utf-8"))
    total = validate(data)
    chrome = find_chrome()
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        page, output = pathlib.Path(folder) / "page.html", pathlib.Path(folder) / "page.pdf"
        page.write_text(render(data, total), encoding="utf-8")
        command = [
            chrome, "--headless", "--disable-gpu", "--no-pdf-header-footer",
            f"--user-data-dir={folder}/profil", f"--print-to-pdf={output}", page.as_uri(),
        ]
        if hasattr(os, "geteuid") and os.geteuid() == 0:
            command.insert(1, "--no-sandbox")
        result = subprocess.run(command, capture_output=True, text=True, timeout=120)
        if not output.is_file() or output.stat().st_size == 0:
            sys.exit(f"rendu échoué : {result.stderr.strip()[-500:]}")
        shutil.copyfile(output, target)
    print(f"écrit : {target} ({total} fonctionnalités, {len(data['hors_perimetre'])} exclusions)")


main()
