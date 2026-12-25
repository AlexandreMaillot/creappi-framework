#!/usr/bin/env python3
"""Trie les fichiers du projet pour une passation : ne garde que ce qui n'a pas déjà été transmis.

  trier_fichiers.py SOURCE --deja LISTE.md [--deja ANCIEN.zip] [--exclure REGLES.txt]
                    --liste fichiers-transmis.md --zips DOSSIER --projet NOM

L'empreinte ignore les métadonnées des images et des vidéos : le dossier du
projet en ajoute à l'écriture, le même fichier y change donc de taille.
Chaque zip porte le nom du projet, dans son nom et dans le dossier qu'il contient.
Règles d'exclusion : une par ligne, « motif | raison » (motif glob sur le chemin).
"""

import argparse
import fnmatch
import hashlib
import os
import re
import struct
import sys
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import date

LIGNE = re.compile(r"^([0-9a-f]{20}) (.+)$")
NOM_DE_PROJET = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
POIDS_PAR_ZIP = 180_000_000
RACINE = "fichiers-du-projet-"
DEJA_COMPRESSES = (".png", ".jpg", ".jpeg", ".webp", ".mp4", ".mp3", ".ogg", ".gz", ".zip", ".npz")


def _png(octets):
    place = 8
    while place + 8 <= len(octets):
        taille, genre = struct.unpack(">I4s", octets[place : place + 8])
        if genre in (b"IHDR", b"PLTE", b"tRNS", b"IDAT", b"acTL", b"fcTL", b"fdAT"):
            yield octets[place + 4 : place + 8 + taille]
        place += 12 + taille


def _jpeg(octets):
    place = 2
    while place + 4 <= len(octets) and octets[place] == 0xFF:
        marque = octets[place + 1]
        if marque == 0xDA:
            yield octets[place:]
            return
        taille = struct.unpack(">H", octets[place + 2 : place + 4])[0]
        if not (0xE0 <= marque <= 0xEF or marque == 0xFE):
            yield octets[place : place + 2 + taille]
        place += 2 + taille


def _mp4(octets):
    place = 0
    while place + 8 <= len(octets):
        taille, genre = struct.unpack(">I4s", octets[place : place + 8])
        entete = 8
        if taille == 1:
            taille, entete = struct.unpack(">Q", octets[place + 8 : place + 16])[0], 16
        elif taille == 0:
            taille = len(octets) - place
        if taille < entete:
            return
        if genre == b"mdat":
            yield octets[place + entete : place + taille]
        place += taille


def _riff(octets):
    place = 12
    while place + 8 <= len(octets):
        genre, taille = struct.unpack("<4sI", octets[place : place + 8])
        if genre in (b"VP8 ", b"VP8L", b"ALPH", b"ANMF", b"fmt ", b"data"):
            yield octets[place : place + 8 + taille]
        place += 8 + taille + taille % 2


def _contenu_utile(octets):
    if octets[:8] == b"\x89PNG\r\n\x1a\n":
        return _png(octets)
    if octets[:3] == b"\xff\xd8\xff":
        return _jpeg(octets)
    if octets[4:8] == b"ftyp":
        return _mp4(octets)
    if octets[:4] == b"RIFF":
        return _riff(octets)
    return iter([octets])


def empreinte(octets):
    condense = hashlib.sha256()
    vide = True
    for morceau in _contenu_utile(octets):
        condense.update(morceau)
        vide = False
    if vide:
        condense.update(octets)
    return condense.hexdigest()[:20]


def empreinte_du_fichier(chemin):
    with open(chemin, "rb") as fichier:
        return empreinte(fichier.read())


def sans_racine(chemin):
    premier, _, reste = chemin.partition("/")
    return reste if reste and premier.startswith(RACINE) else chemin


def lire_deja(chemin):
    if chemin.endswith(".zip"):
        with zipfile.ZipFile(chemin) as archive:
            return {
                (empreinte(archive.read(entree)), sans_racine(entree.filename))
                for entree in archive.infolist()
                if not entree.is_dir()
            }
    with open(chemin, encoding="utf-8") as liste:
        return {trouve.groups() for ligne in liste if (trouve := LIGNE.match(ligne.rstrip("\n")))}


def lire_regles(chemin):
    if not chemin:
        return []
    regles = []
    with open(chemin, encoding="utf-8") as fichier:
        for ligne in fichier:
            if ligne.strip() and not ligne.startswith("#"):
                motif, _, raison = ligne.partition("|")
                regles.append((motif.strip(), raison.strip() or "sans raison donnée"))
    return regles


def lister(source):
    for dossier, sous_dossiers, noms in os.walk(source):
        if dossier == source and "passation" in sous_dossiers:
            sous_dossiers.remove("passation")
        for nom in noms:
            chemin = os.path.join(dossier, nom)
            if not os.path.islink(chemin):
                yield os.path.relpath(chemin, source)


def ranger_en_zips(source, chemins, dossier, projet):
    """Range par ordre de chemin ; chaque zip s'ouvre seul, dans un dossier au nom du projet."""
    os.makedirs(dossier, exist_ok=True)
    paquets, poids = [[]], 0
    for chemin in chemins:
        taille = os.path.getsize(os.path.join(source, chemin))
        if paquets[-1] and poids + taille > POIDS_PAR_ZIP:
            paquets.append([])
            poids = 0
        paquets[-1].append(chemin)
        poids += taille
    for numero, paquet in enumerate(paquets, 1):
        if not paquet:
            continue
        sortie = os.path.join(dossier, f"fichiers-nouveaux-{projet}-{date.today().isoformat()}-{numero}.zip")
        with zipfile.ZipFile(sortie, "x") as archive:
            for chemin in paquet:
                compresse = chemin.lower().endswith(DEJA_COMPRESSES)
                mode = zipfile.ZIP_STORED if compresse else zipfile.ZIP_DEFLATED
                archive.write(os.path.join(source, chemin), f"{RACINE}{projet}/{chemin}", mode)
        print(f"{sortie} : {len(paquet)} fichiers, {os.path.getsize(sortie) / 1e6:.0f} Mo")


def ecrire_liste(chemin, transmis, ecartes):
    with open(chemin, "w", encoding="utf-8") as liste:
        liste.write(
            "# Fichiers déjà transmis d'un abonnement à l'autre\n\n"
            f"Mise à jour : {date.today().isoformat()}. Relue à la passation suivante : "
            "ce qui est ici n'est plus exporté. Une ligne = empreinte du contenu, puis chemin.\n\n"
        )
        if ecartes:
            liste.write("## Écartés de cet export (restés dans l'ancien projet)\n\n")
            liste.write("| Motif | Raison | Fichiers | Mo |\n|---|---|---|---|\n")
            for (motif, raison), (nombre, poids) in ecartes.items():
                liste.write(f"| `{motif}` | {raison} | {nombre} | {poids / 1e6:.0f} |\n")
            liste.write("\n")
        liste.write("## Transmis\n\n```\n")
        for condense, nom in sorted(transmis, key=lambda ligne: (ligne[1], ligne[0])):
            liste.write(f"{condense} {nom}\n")
        liste.write("```\n")


def main():
    arguments = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    arguments.add_argument("source")
    arguments.add_argument("--deja", action="append", default=[])
    arguments.add_argument("--exclure")
    arguments.add_argument("--liste", required=True)
    arguments.add_argument("--zips", help="sans ce dossier, affiche le tri sans rien zipper")
    arguments.add_argument("--projet", help="nom du projet, en minuscules et sans espaces ; exigé avec --zips")
    options = arguments.parse_args()
    if options.zips and not NOM_DE_PROJET.fullmatch(options.projet or ""):
        arguments.error("--zips demande --projet : minuscules, chiffres et tirets")

    with ThreadPoolExecutor(4) as equipe:
        transmis = set().union(*equipe.map(lire_deja, options.deja))
    connus = {condense for condense, _ in transmis}
    regles = lire_regles(options.exclure)
    ecartes, candidats = {}, []
    for chemin in sorted(lister(options.source)):
        regle = next((r for r in regles if fnmatch.fnmatchcase(chemin, r[0])), None)
        if regle:
            nombre, poids = ecartes.get(regle, (0, 0))
            taille = os.path.getsize(os.path.join(options.source, chemin))
            ecartes[regle] = (nombre + 1, poids + taille)
        else:
            candidats.append(chemin)

    with ThreadPoolExecutor(8) as equipe:
        condenses = list(
            equipe.map(lambda chemin: empreinte_du_fichier(os.path.join(options.source, chemin)), candidats)
        )
    nouveaux = [(c, chemin) for c, chemin in zip(condenses, candidats) if c not in connus]
    par_dossier = {}
    for _, chemin in nouveaux:
        cle = "/".join(chemin.split("/")[:2]) if "/" in chemin else "(racine)"
        nombre, poids = par_dossier.get(cle, (0, 0))
        par_dossier[cle] = (nombre + 1, poids + os.path.getsize(os.path.join(options.source, chemin)))
    print(f"{len(candidats) - len(nouveaux)} déjà transmis, {len(nouveaux)} à transmettre")
    for cle, (nombre, poids) in sorted(par_dossier.items(), key=lambda x: -x[1][1]):
        print(f"  {poids / 1e6:7.1f} Mo  {nombre:5}  {cle}")

    if options.zips:
        ranger_en_zips(options.source, [chemin for _, chemin in nouveaux], options.zips, options.projet)
        ecrire_liste(options.liste, transmis | set(nouveaux), ecartes)
    return 0


if __name__ == "__main__":
    sys.exit(main())
