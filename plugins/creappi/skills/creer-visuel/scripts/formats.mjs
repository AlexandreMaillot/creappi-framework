export const LARGEUR_TELEPHONE = 390;
export const LARGEUR_VIGNETTE = 130;
export const CORPS_MIN_TELEPHONE = 12;
export const GRAND_CORPS_TELEPHONE = 24;
export const CONTRASTE_MIN = 4.5;
export const CONTRASTE_MIN_GRAND = 3;
export const POIDS_MAX_OCTETS = 8 * 1024 * 1024;

export const FORMATS = {
  portrait: { largeur: 1080, hauteur: 1350, marges: { haut: 60, bas: 60, cote: 64 } },
  carre: { largeur: 1080, hauteur: 1080, marges: { haut: 60, bas: 60, cote: 64 } },
  story: { largeur: 1080, hauteur: 1920, marges: { haut: 250, bas: 250, cote: 64 } },
  paysage: { largeur: 1200, hauteur: 627, marges: { haut: 40, bas: 40, cote: 60 } },
};

export function lireFormat(nom) {
  const format = FORMATS[nom];
  if (!format) throw new Error(`FORMAT_UNKNOWN: ${nom} (${Object.keys(FORMATS).join(', ')})`);
  return format;
}
