import {
  CONTRASTE_MIN,
  CONTRASTE_MIN_GRAND,
  CORPS_MIN_TELEPHONE,
  GRAND_CORPS_TELEPHONE,
  LARGEUR_TELEPHONE,
} from './formats.mjs';

const RECOUVREMENT_TOLERE = 4;

export function releverSection(numero) {
  const section = document.querySelector(`[data-image="${numero}"]`);
  const cadre = section.getBoundingClientRect();
  const nettoyer = (texte) => texte.replace(/\s+/g, ' ').trim();
  const estVisible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const feuillesDe = (racine) => {
    const parcours = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    const feuilles = [];
    while (parcours.nextNode()) {
      const parent = parcours.currentNode.parentElement;
      const estLu = nettoyer(parcours.currentNode.data) && !parent.closest('style, script, title, desc, [data-decor]');
      if (estLu && estVisible(parent)) feuilles.push(parcours.currentNode);
    }
    return feuilles;
  };
  const mesurerFeuille = (noeud) => {
    const parent = noeud.parentElement;
    const style = getComputedStyle(parent);
    const etendue = document.createRange();
    etendue.selectNodeContents(noeud);
    const echelle = parent instanceof SVGElement
      ? Math.hypot(parent.getScreenCTM().a, parent.getScreenCTM().b)
      : parent.getBoundingClientRect().width / parent.offsetWidth || 1;
    return {
      corps: Number.parseFloat(style.fontSize) * echelle,
      couleur: parent instanceof SVGElement ? style.fill : style.color,
      lignes: [...etendue.getClientRects()].map((r) => ({
        gauche: r.left - cadre.left, droite: r.right - cadre.left, haut: r.top - cadre.top, bas: r.bottom - cadre.top,
      })),
    };
  };
  const blocs = [...section.querySelectorAll('[data-texte]')].filter(estVisible);
  const textes = blocs
    .map((bloc) => ({ texte: nettoyer(bloc.innerText ?? bloc.textContent), feuilles: feuillesDe(bloc).map(mesurerFeuille) }))
    .filter(({ feuilles }) => feuilles.length > 0);
  const oublies = feuillesDe(section)
    .filter((noeud) => !noeud.parentElement.closest('[data-texte]'))
    .map((noeud) => nettoyer(noeud.data));
  return { largeur: cadre.width, hauteur: cadre.height, textes, oublies };
}

export async function mesurerContrastes({ image, textes }) {
  const PART_LA_PLUS_FAIBLE = 0.05;
  const canevas = document.createElement('canvas');
  const dessin = canevas.getContext('2d', { willReadFrequently: true });
  const fond = await createImageBitmap(await (await fetch(image)).blob());
  canevas.width = fond.width;
  canevas.height = fond.height;
  const lireCouleur = (couleur) => {
    dessin.clearRect(0, 0, 1, 1);
    dessin.fillStyle = couleur;
    dessin.fillRect(0, 0, 1, 1);
    return dessin.getImageData(0, 0, 1, 1).data;
  };
  const luminance = (donnees, i) => {
    const [r, v, b] = [0, 1, 2].map((canal) => {
      const part = donnees[i + canal] / 255;
      return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * v + 0.0722 * b;
  };
  const couleurs = textes.map(({ feuilles }) => feuilles.map(({ couleur }) => luminance(lireCouleur(couleur), 0)));
  dessin.drawImage(fond, 0, 0);
  const contrasteLigne = (texte, { gauche, droite, haut, bas }) => {
    const x = Math.max(0, Math.floor(gauche));
    const y = Math.max(0, Math.floor(haut));
    const largeur = Math.min(canevas.width, Math.ceil(droite)) - x;
    const hauteur = Math.min(canevas.height, Math.ceil(bas)) - y;
    if (largeur <= 0 || hauteur <= 0) return Infinity;
    const { data } = dessin.getImageData(x, y, largeur, hauteur);
    const rapports = [];
    for (let i = 0; i < data.length; i += 4) {
      const autre = luminance(data, i);
      rapports.push((Math.max(texte, autre) + 0.05) / (Math.min(texte, autre) + 0.05));
    }
    rapports.sort((a, b) => a - b);
    return rapports[Math.floor(rapports.length * PART_LA_PLUS_FAIBLE)];
  };
  return textes.map(({ feuilles }, rang) =>
    feuilles.map(({ lignes }, i) => Math.min(...lignes.map((ligne) => contrasteLigne(couleurs[rang][i], ligne)))));
}

function jugerTexte({ texte, feuilles }, contrastes, format) {
  const { largeur, hauteur, marges } = format;
  const defauts = new Set();
  feuilles.forEach(({ corps, lignes }, i) => {
    const corpsVu = (corps * LARGEUR_TELEPHONE) / largeur;
    const contrasteMin = corpsVu >= GRAND_CORPS_TELEPHONE ? CONTRASTE_MIN_GRAND : CONTRASTE_MIN;
    if (corpsVu < CORPS_MIN_TELEPHONE) {
      defauts.add(`${corpsVu.toFixed(1)} px sur un téléphone, minimum ${CORPS_MIN_TELEPHONE}`);
    }
    if (contrastes[i] < contrasteMin) defauts.add(`contraste ${contrastes[i].toFixed(1)}, minimum ${contrasteMin}`);
    const deborde = lignes.some((l) =>
      l.gauche < marges.cote || l.droite > largeur - marges.cote || l.haut < marges.haut || l.bas > hauteur - marges.bas);
    if (deborde) defauts.add('sort des marges');
  });
  return [...defauts].map((defaut) => `« ${texte} » : ${defaut}`);
}

function seRecouvrent(un, autre) {
  return un.feuilles.some((a) => autre.feuilles.some((b) => a.lignes.some((l) => b.lignes.some((m) =>
    Math.min(l.droite, m.droite) - Math.max(l.gauche, m.gauche) > RECOUVREMENT_TOLERE &&
    Math.min(l.bas, m.bas) - Math.max(l.haut, m.haut) > RECOUVREMENT_TOLERE))));
}

export function jugerSection({ largeur, hauteur, textes, oublies }, contrastes, format) {
  const taille = largeur === format.largeur && hauteur === format.hauteur
    ? []
    : [`taille ${largeur} x ${hauteur}, attendue ${format.largeur} x ${format.hauteur}`];
  const recouverts = textes.flatMap((un, i) => textes.slice(i + 1)
    .filter((autre) => seRecouvrent(un, autre))
    .map((autre) => `« ${un.texte} » recouvre « ${autre.texte} »`));
  return [
    ...taille,
    ...textes.flatMap((texte, i) => jugerTexte(texte, contrastes[i], format)),
    ...recouverts,
    ...oublies.map((texte) => `« ${texte} » : ni data-texte ni data-decor`),
  ];
}
