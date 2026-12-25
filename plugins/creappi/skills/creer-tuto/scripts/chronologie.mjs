export const IMAGE_S = 1 / 30;
const LECTURE_CARACTERES_S = 15;
const LECTURE_MIN_S = 1.4;
const ANNONCE_PART = 0.6;
const FRAPPE_LETTRE_S = 0.07;
const FRAPPE_MAX_S = 2.2;
const SAISIE_PAUSE_S = 0.25;

export const TEMPS_DEFAUT = {
  ouverture: 3,
  approche: 0.7,
  tenir: 0.6,
  tenirCadre: 1.6,
  finEtape: 0.9,
  camera: 0.7,
  recapLigne: 0.6,
  recapTenir: 2.6,
};
const MARGE_CADRE = 1.7;
const ZOOM_MAX_DEFAUT = 1.7;
const PART_PLEIN_ECRAN = 0.85;

const TYPES_RESULTAT = ['cadrer', 'attendre'];

const lecture = (texte) => Math.max(LECTURE_MIN_S, texte.length / LECTURE_CARACTERES_S);

function reunir(rectangles) {
  const x = Math.min(...rectangles.map((r) => r.x));
  const y = Math.min(...rectangles.map((r) => r.y));
  const droite = Math.max(...rectangles.map((r) => r.x + r.l));
  const bas = Math.max(...rectangles.map((r) => r.y + r.h));
  return { x, y, l: droite - x, h: bas - y };
}

export function cadrerAutour(rectangle, ecran, zoomMax = ZOOM_MAX_DEFAUT) {
  const ratio = ecran.largeur / ecran.hauteur;
  const voulue = Math.max(rectangle.l * MARGE_CADRE, rectangle.h * MARGE_CADRE * ratio, ecran.largeur / zoomMax);
  if (voulue > ecran.largeur * PART_PLEIN_ECRAN) return { x: 0, y: 0, l: ecran.largeur, h: ecran.hauteur };
  const l = voulue;
  const h = l / ratio;
  const borner = (valeur, max) => Math.min(Math.max(valeur, 0), max);
  return {
    x: borner(rectangle.x + rectangle.l / 2 - l / 2, ecran.largeur - l),
    y: borner(rectangle.y + rectangle.h / 2 - h / 2, ecran.hauteur - h),
    l,
    h,
  };
}

function ajusterAuFormat({ x, y, l, h }, ecran) {
  const ratio = ecran.largeur / ecran.hauteur;
  const largeur = Math.min(Math.max(l, h * ratio), ecran.largeur);
  const hauteur = largeur / ratio;
  const borner = (valeur, max) => Math.min(Math.max(valeur, 0), max);
  return { x: borner(x + (l - largeur) / 2, ecran.largeur - largeur), y: borner(y + (h - hauteur) / 2, ecran.hauteur - hauteur), l: largeur, h: hauteur };
}

function choisirCadre(cadre, rectangles, ecran, zoomMax) {
  if (cadre === 'entier' || (!cadre && rectangles.length === 0)) return { x: 0, y: 0, l: ecran.largeur, h: ecran.hauteur };
  if (cadre) return ajusterAuFormat(cadre, ecran);
  return cadrerAutour(reunir(rectangles), ecran, zoomMax);
}

function dureeImage(geste) {
  if (geste.type !== 'ecrire') return IMAGE_S;
  return Math.min(FRAPPE_LETTRE_S, FRAPPE_MAX_S / geste.images.length);
}

class Piste {
  constructor(prise, reglages) {
    this.ecran = prise.ecran;
    this.reglages = reglages;
    this.temps = { ...TEMPS_DEFAUT, ...reglages.temps };
    this.t = 0;
    this.images = [];
    this.cameras = [];
    this.curseurs = [];
    this.viseurs = [];
    this.sons = [];
    this.etapes = [];
  }

  montrer(image) {
    if (this.images.at(-1)?.image !== image) this.images.push({ t: this.t, image });
  }

  placerCamera(cadre) {
    const dernier = this.cameras.at(-1)?.cadre;
    if (JSON.stringify(dernier) !== JSON.stringify(cadre)) this.cameras.push({ t: this.t, duree: this.temps.camera, cadre });
  }

  approcher(geste) {
    const dernier = this.curseurs.at(-1);
    const estSurPlace = dernier && dernier.x === geste.point.x && dernier.y === geste.point.y;
    this.viseurs.push({ debut: this.t, fin: this.t + this.temps.approche + 0.15, cible: geste.cible });
    if (!estSurPlace) this.curseurs.push({ t: this.t, duree: this.temps.approche, ...geste.point });
    this.t += estSurPlace ? this.temps.approche / 2 : this.temps.approche;
  }

  jouer(geste) {
    const reglage = this.reglages.gestes?.[geste.id] ?? {};
    this.montrer(geste.avant);
    const estCadrage = geste.type === 'cadrer';
    const cadre = reglage.cadre ?? (geste.type === 'attendre' ? 'entier' : undefined);
    if (cadre || estCadrage) this.placerCamera(choisirCadre(cadre, estCadrage ? [geste.cible] : [], this.ecran, reglage.zoom));
    if (geste.point) this.approcher(geste);
    if (geste.type === 'cliquer' || geste.type === 'ecrire') this.sons.push({ t: this.t, son: 'clic', ...geste.point });
    if (geste.type === 'touche') this.sons.push({ t: this.t, son: 'touche' });
    const vitesse = reglage.vitesse ?? 1;
    geste.images.forEach((image, rang) => {
      this.montrer(image);
      if (geste.type === 'ecrire' && rang > 0) this.sons.push({ t: this.t, son: 'touche' });
      this.t += (geste.type === 'ecrire' && rang === 0 ? SAISIE_PAUSE_S : dureeImage(geste)) / vitesse;
    });
    this.t += reglage.tenir ?? (TYPES_RESULTAT.includes(geste.type) ? this.temps.tenirCadre : this.temps.tenir);
  }

  etape(etape, gestes, numero) {
    const reglage = this.reglages.etapes?.[etape.id] ?? {};
    const debut = this.t;
    const cibles = gestes.filter(({ point }) => point).map(({ cible }) => cible);
    this.montrer(gestes[0].avant);
    this.placerCamera(choisirCadre(reglage.cadre, cibles, this.ecran, reglage.zoom));
    this.sons.push({ t: debut, son: 'etape' });
    this.t += lecture(etape.texte) * ANNONCE_PART;
    gestes.forEach((geste) => this.jouer(geste));
    this.t = Math.max(this.t + (reglage.fin ?? this.temps.finEtape), debut + lecture(etape.texte) + this.temps.finEtape);
    this.etapes.push({ id: etape.id, numero, texte: etape.texte, debut, fin: this.t });
  }
}

export function composerChronologie(lecon, prise, reglages) {
  const piste = new Piste(prise, reglages);
  const derniereImage = prise.gestes.at(-1).images.at(-1);
  piste.montrer(reglages.ouverture?.image ?? derniereImage);
  piste.cameras.push({ t: 0, duree: 0, cadre: choisirCadre('entier', [], prise.ecran) });
  piste.curseurs.push({ t: 0, duree: 0, x: prise.ecran.largeur * 0.6, y: prise.ecran.hauteur * 0.62 });
  piste.t = Math.max(piste.temps.ouverture, lecture(lecon.titre) + 0.6);
  const ouverture = { debut: 0, fin: piste.t };
  lecon.etapes.forEach((etape, rang) => {
    const gestes = prise.gestes.filter((geste) => geste.etape === etape.id);
    if (gestes.length === 0) throw new Error(`STEP_NOT_FILMED: ${etape.id}`);
    piste.etape(etape, gestes, rang + 1);
  });
  const debutRecap = piste.t;
  piste.sons.push({ t: debutRecap, son: 'fin' });
  const lignes = lecon.recap.map((texte, rang) => ({ texte, t: debutRecap + 0.5 + rang * piste.temps.recapLigne }));
  const lectureRecap = lecture(lecon.recap.join(' '));
  piste.t = Math.max(lignes.at(-1).t + piste.temps.recapTenir, debutRecap + 0.5 + lectureRecap);
  const { ecran, images, cameras, curseurs, viseurs, sons, etapes, t: duree } = piste;
  return { duree, ecran, ouverture, etapes, recap: { debut: debutRecap, fin: duree, lignes }, images, cameras, curseurs, viseurs, sons };
}
