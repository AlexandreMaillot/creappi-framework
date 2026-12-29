"""Calcule les images d'un film 3D avec Blender, reprend là où il s'est arrêté et écrit la carte des images."""
import argparse
import importlib.util
import json
import os
import sys
import time

PUCES = ("OPTIX", "CUDA", "METAL", "HIP", "ONEAPI")
FONDU = 24
GRAINE = 3


def lire_liste(texte, nombre):
    """« 0,12,36-53 » : numéros d'images, bornes comprises."""
    if texte == "tout":
        return list(range(nombre))
    images = []
    for morceau in texte.split(","):
        debut, _, fin = morceau.partition("-")
        images.extend(range(int(debut), int(fin or debut) + 1))
    hors = [image for image in images if not 0 <= image < nombre]
    if hors:
        raise ValueError(f"IMAGE_UNKNOWN: {hors} (0 to {nombre - 1})")
    return images


def lire_film(chemin):
    chemin = os.path.abspath(chemin)
    sys.path.insert(0, os.path.dirname(chemin))
    fiche = importlib.util.spec_from_file_location("film", chemin)
    film = importlib.util.module_from_spec(fiche)
    fiche.loader.exec_module(film)
    manque = [nom for nom in ("IMAGES_PAR_SECONDE", "NOMBRE_IMAGES", "LARGEUR", "HAUTEUR", "poser") if not hasattr(film, nom)]
    if manque:
        raise ValueError(f"FILM_CONTRACT: missing {', '.join(manque)}")
    return film


def trouver_modeles(film):
    """Pour chaque image du film, la première image qui montre exactement la même chose."""
    signature = getattr(film, "signature", lambda image: image)
    vues = {}
    return [vues.setdefault(signature(image), image) for image in range(film.NOMBRE_IMAGES)]


def lire_zone(film, image, modeles):
    """(image de fond, cadre à recalculer) ou None quand l'image entière est à calculer."""
    zone = getattr(film, "zone", lambda _: None)(image)
    if zone is None:
        return None
    fond, cadre = modeles[zone[0]], zone[1]
    if getattr(film, "zone", lambda _: None)(fond) is not None:
        raise ValueError(f"ZONE_REFERENCE: image {fond}, reference of {image}, must be a whole image")
    return fond, cadre


def ordonner(film, demandees, modeles):
    """Les images à calculer, fonds d'abord."""
    utiles = sorted({modeles[image] for image in demandees})
    zones = {image: lire_zone(film, image, modeles) for image in utiles}
    fonds = {zone[0] for zone in zones.values() if zone}
    entieres = sorted(fonds | {image for image in utiles if zones[image] is None})
    return [(image, None) for image in entieres] + [(image, zones[image]) for image in utiles if zones[image]]


def dresser_carte(modeles, faites):
    """Image à montrer à chaque instant ; en attendant, la dernière calculée avant elle, sinon la première."""
    triees = sorted(faites)
    if not triees:
        return []
    return [modele if modele in faites else max((n for n in triees if n <= modele), default=triees[0]) for modele in modeles]


def choisir_puce(scene, appareil):
    import bpy

    scene.cycles.device = "CPU"
    if appareil == "cpu":
        return "processeur"
    reglages = bpy.context.preferences.addons["cycles"].preferences
    for sorte in PUCES:
        try:
            reglages.compute_device_type = sorte
        except TypeError:
            continue
        reglages.get_devices()
        for puce in reglages.devices:
            puce.use = puce.type == sorte
        noms = [puce.name for puce in reglages.devices if puce.use]
        if noms:
            scene.cycles.device = "GPU"
            return f"{sorte} : {', '.join(noms)}"
    if appareil == "gpu":
        raise RuntimeError("GPU_MISSING: no graphics chip that Blender can use")
    return "processeur"


def coller(fond, morceau, coin, sortie):
    import numpy
    from PIL import Image

    base = numpy.asarray(Image.open(fond).convert("RGB"), numpy.float32).copy()
    neuf = numpy.asarray(Image.open(morceau).convert("RGB"), numpy.float32)
    (hauteur, largeur), (x, y) = neuf.shape[:2], coin
    bord = min(FONDU, largeur // 4, hauteur // 4)
    pente = (numpy.arange(bord) + 0.5) / bord
    colonnes, lignes = numpy.ones(largeur), numpy.ones(hauteur)
    if x > 0: colonnes[:bord] = pente
    if x + largeur < base.shape[1]: colonnes[-bord:] = pente[::-1]
    if y > 0: lignes[:bord] = pente
    if y + hauteur < base.shape[0]: lignes[-bord:] = pente[::-1]
    masque = (lignes[:, None] * colonnes)[..., None]
    base[y:y + hauteur, x:x + largeur] = base[y:y + hauteur, x:x + largeur] * (1 - masque) + neuf * masque
    Image.fromarray(numpy.clip(base + 0.5, 0, 255).astype("uint8")).save(sortie)


class Calcul:
    def __init__(self, film, dossier, largeur, echantillons):
        import bpy

        self.film, self.dossier, self.bpy = film, dossier, bpy
        self.echelle = largeur / film.LARGEUR
        self.largeur, self.hauteur = largeur, round(film.HAUTEUR * self.echelle)
        self.echantillons = echantillons

    def chemin(self, image):
        return os.path.join(self.dossier, f"{image:05d}.png")

    def rendre(self, sortie, cadre=None):
        scene = self.bpy.context.scene
        rendu = scene.render
        rendu.engine = "CYCLES"
        rendu.resolution_x, rendu.resolution_y, rendu.resolution_percentage = self.largeur, self.hauteur, 100
        rendu.image_settings.file_format = "PNG"
        scene.cycles.samples, scene.cycles.seed = self.echantillons, GRAINE
        rendu.use_border = rendu.use_crop_to_border = cadre is not None
        if cadre:
            gauche, haut, droite, bas = cadre
            rendu.border_min_x, rendu.border_max_x = (gauche + 0.5) / self.largeur, (droite + 0.5) / self.largeur
            rendu.border_min_y = (self.hauteur - bas + 0.5) / self.hauteur
            rendu.border_max_y = (self.hauteur - haut + 0.5) / self.hauteur
        rendu.filepath = sortie
        self.bpy.ops.render.render(write_still=True)

    def mettre_a_l_echelle(self, cadre):
        gauche, haut, droite, bas = (round(bord * self.echelle) for bord in cadre)
        return max(0, gauche), max(0, haut), min(self.largeur, droite), min(self.hauteur, bas)

    def calculer(self, image, zone):
        self.film.poser(image)
        provisoire = os.path.join(self.dossier, f"{image:05d}.en-cours.png")
        if zone is None:
            self.rendre(provisoire)
        else:
            fond, cadre = zone[0], self.mettre_a_l_echelle(zone[1])
            morceau = os.path.join(self.dossier, "morceau.en-cours.png")
            self.rendre(morceau, cadre)
            coller(self.chemin(fond), morceau, cadre[:2], provisoire)
            os.remove(morceau)
        os.replace(provisoire, self.chemin(image))


def ecrire_carte(film, sortie, qualite, modeles):
    faites = {int(nom[:5]) for nom in os.listdir(os.path.join(sortie, qualite)) if nom[:5].isdigit() and nom[5:] == ".png"}
    manquantes = len(set(modeles) - faites)
    carte = {
        "images_par_seconde": film.IMAGES_PAR_SECONDE,
        "manquantes": manquantes,
        "images": [f"{qualite}/{image:05d}.png" for image in dresser_carte(modeles, faites)],
    }
    with open(os.path.join(sortie, "carte.js"), "w", encoding="utf-8") as fichier:
        fichier.write(f"window.IMAGES_3D = {json.dumps(carte)};\n")
    return manquantes


def lire_parametres():
    lecteur = argparse.ArgumentParser(description=__doc__)
    lecteur.add_argument("film", help="film.py")
    lecteur.add_argument("sortie", help="dossier des images")
    lecteur.add_argument("--images", default="tout", help="tout, ou 0,12,36-53")
    lecteur.add_argument("--echantillons", type=int, default=24)
    lecteur.add_argument("--largeur", type=int)
    lecteur.add_argument("--appareil", choices=("auto", "gpu", "cpu"), default="auto")
    lecteur.add_argument("--refaire", action="store_true", help="recalcule aussi les images déjà faites")
    return lecteur.parse_args()


def principal():
    parametres = lire_parametres()
    film = lire_film(parametres.film)
    modeles = trouver_modeles(film)
    travail = ordonner(film, lire_liste(parametres.images, film.NOMBRE_IMAGES), modeles)
    largeur = parametres.largeur or film.LARGEUR
    qualite = f"{largeur}-{parametres.echantillons}"
    dossier = os.path.abspath(os.path.join(parametres.sortie, qualite))
    os.makedirs(dossier, exist_ok=True)

    import bpy

    calcul = Calcul(film, dossier, largeur, parametres.echantillons)
    print("Calcul sur", choisir_puce(bpy.context.scene, parametres.appareil), flush=True)
    a_faire = [(i, zone) for i, zone in travail if parametres.refaire or not os.path.exists(calcul.chemin(i))]
    durees = []
    for rang, (image, zone) in enumerate(a_faire, 1):
        debut = time.time()
        calcul.calculer(image, zone)
        durees.append(time.time() - debut)
        reste = sum(durees) / rang * (len(a_faire) - rang) / 60
        print(f"image {image} : {durees[-1]:.1f} s, {rang}/{len(a_faire)}, reste {reste:.0f} min", flush=True)
    manquantes = ecrire_carte(film, parametres.sortie, qualite, modeles)
    print(json.dumps({"dossier": dossier, "calculees": len(a_faire), "images_differentes": len(set(modeles)), "manquantes": manquantes}))


if __name__ == "__main__":
    try:
        principal()
    except (ValueError, RuntimeError, OSError, ImportError) as erreur:
        sys.exit(str(erreur))
