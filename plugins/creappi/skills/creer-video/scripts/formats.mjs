export const FORMATS = {
  vertical: {
    largeur: 1080,
    hauteur: 1920,
    zones: [
      { gauche: 120, droite: 960, haut: 270, bas: 840 },
      { gauche: 120, droite: 900, haut: 840, bas: 1248 },
    ],
  },
  tiktok: {
    largeur: 1080,
    hauteur: 1920,
    zones: [
      { gauche: 120, droite: 960, haut: 240, bas: 840 },
      { gauche: 120, droite: 900, haut: 840, bas: 1260 },
    ],
  },
  reels: {
    largeur: 1080,
    hauteur: 1920,
    zones: [{ gauche: 65, droite: 1015, haut: 269, bas: 1248 }],
  },
  horizontal: {
    largeur: 1920,
    hauteur: 1080,
    zones: [{ gauche: 96, droite: 1824, haut: 54, bas: 1026 }],
  },
};

export const IMAGES_PAR_SECONDE = 30;
export const CARACTERES_PAR_SECONDE_MAX = 17;
export const DUREE_TEXTE_MIN = 0.84;
export const CORPS_TEXTE_MIN = 44;
export const SYLLABES_PAR_SECONDE_MAX = 5;
export const HORS_ZONE_TOLERE = 0.3;
export const VOLUME = { cible: -14, ecart: 1, creteMax: -1, creteVisee: -1.5 };

export function lireFormat(nom) {
  const format = FORMATS[nom];
  if (!format) throw new Error(`FORMAT_UNKNOWN: ${nom} (${Object.keys(FORMATS).join(', ')})`);
  return format;
}

export function estDansLaZone(rectangle, format) {
  const { zones } = format;
  const limites = zones.filter((z) => rectangle.bas > z.haut && rectangle.haut < z.bas);
  const haut = Math.min(...zones.map((z) => z.haut));
  const bas = Math.max(...zones.map((z) => z.bas));
  return (
    rectangle.haut >= haut - 1 &&
    rectangle.bas <= bas + 1 &&
    limites.every((z) => rectangle.gauche >= z.gauche - 1 && rectangle.droite <= z.droite + 1)
  );
}

const MOMENTS_DE_PLANCHE = [0.05, 0.5, 0.95];
export const VIGNETTES_PAR_PLAN = MOMENTS_DE_PLANCHE.length;

/** Secondes à montrer d'un clip, jamais après sa dernière image, même très court. */
export function choisirInstants(duree) {
  const derniereImage = Math.max(0, duree - 1.5 / IMAGES_PAR_SECONDE);
  return MOMENTS_DE_PLANCHE.map((moment) => Math.min(duree * moment, derniereImage));
}
