import {
  CARACTERES_PAR_SECONDE_MAX,
  CORPS_TEXTE_MIN,
  DUREE_TEXTE_MIN,
  HORS_ZONE_TOLERE,
  estDansLaZone,
} from './formats.mjs';

const PAS_LECTURE = 0.1;

export function lireTextesVisibles() {
  const OPACITE_LISIBLE = 0.9;
  const opacite = (element) => {
    let valeur = 1;
    for (let noeud = element; noeud instanceof Element; noeud = noeud.parentElement) {
      const style = getComputedStyle(noeud);
      if (style.visibility === 'hidden' || style.display === 'none') return 0;
      valeur *= Number(style.opacity);
    }
    return valeur;
  };
  const estLisible = (element) =>
    [element, ...element.querySelectorAll('*')].every((e) => opacite(e) >= OPACITE_LISIBLE);
  return [...document.querySelectorAll('[data-texte]')].filter(estLisible).map((element) => {
    const boite = element.getBoundingClientRect();
    const echelle = element.offsetWidth ? boite.width / element.offsetWidth : 1;
    return {
      texte: element.textContent.replace(/\s+/g, ' ').trim(),
      corps: Math.round(Number.parseFloat(getComputedStyle(element).fontSize) * echelle),
      rectangle: { gauche: boite.left, droite: boite.right, haut: boite.top, bas: boite.bottom },
    };
  });
}

export async function releverTextes(page, duree, format) {
  const releves = new Map();
  for (let instant = 0; instant < duree; instant += PAS_LECTURE) {
    await page.evaluate((ms) => window.plan.dessiner(ms), instant * 1000);
    for (const { texte, corps, rectangle } of await page.evaluate(lireTextesVisibles)) {
      const releve = releves.get(texte) ?? { texte, debut: instant, lisible: 0, corps, horsZone: 0 };
      releve.lisible += PAS_LECTURE;
      releve.corps = Math.min(releve.corps, corps);
      if (!estDansLaZone(rectangle, format)) releve.horsZone += PAS_LECTURE;
      releves.set(texte, releve);
    }
  }
  return [...releves.values()].filter(({ texte }) => texte.length > 0);
}

export function jugerTextes(releves) {
  return releves.flatMap(({ texte, lisible, corps, horsZone }) => {
    const defauts = [];
    const vitesse = texte.length / lisible;
    if (horsZone > HORS_ZONE_TOLERE) defauts.push(`hors de la zone sûre pendant ${horsZone.toFixed(1)} s`);
    if (corps < CORPS_TEXTE_MIN) defauts.push(`corps ${corps} px, minimum ${CORPS_TEXTE_MIN}`);
    if (lisible < DUREE_TEXTE_MIN) defauts.push(`lisible ${lisible.toFixed(1)} s, minimum ${DUREE_TEXTE_MIN}`);
    if (vitesse > CARACTERES_PAR_SECONDE_MAX) defauts.push(`${vitesse.toFixed(0)} caractères/s, maximum ${CARACTERES_PAR_SECONDE_MAX}`);
    return defauts.map((defaut) => `« ${texte} » : ${defaut}`);
  });
}
