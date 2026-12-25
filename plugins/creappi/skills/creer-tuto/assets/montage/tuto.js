const donnees = window.donnees;
const { ecran, format, charte } = donnees;
const VERTICAL = format.hauteur > format.largeur;
const APPARITION = 0.35;
const IMAGES_GARDEES = 24;
const zone = format.zones[0];
const elements = Object.fromEntries([...document.querySelectorAll('[id]')].map((element) => [element.id, element]));
const titre = document.querySelector('h1');
const contexte = elements.ecran.getContext('2d');
const cache = new Map();

const borner = (valeur) => Math.min(Math.max(valeur, 0), 1);
const adoucir = (valeur) => {
  const x = borner(valeur);
  return x * x * (3 - 2 * x);
};
const surgir = (valeur) => 1 - (1 - borner(valeur)) ** 3;
const dernierAvant = (liste, t) => liste.findLastIndex((element) => element.t <= t + 1e-6);
const passage = (t, debut, fin) => Math.min(borner((t - debut) / APPARITION), borner((fin - t) / 0.2));

const bandeauHaut = VERTICAL ? zone.haut : 54;
const bandeauHauteur = VERTICAL ? 190 : 104;
const panneau = (() => {
  const haut = bandeauHaut + bandeauHauteur + 24;
  const placeL = VERTICAL ? format.largeur - 120 : format.largeur - 192;
  const placeH = format.hauteur - haut - (VERTICAL ? 90 : 40);
  const echelle = Math.min(placeL / ecran.largeur, placeH / ecran.hauteur);
  const l = Math.round(ecran.largeur * echelle);
  const h = Math.round(ecran.hauteur * echelle);
  return { x: Math.round((format.largeur - l) / 2), y: haut, l, h };
})();

function installer() {
  const racine = document.documentElement.style;
  for (const couleur of ['fond', 'surface', 'texte', 'accent', 'surAccent']) racine.setProperty(`--${couleur}`, charte[couleur]);
  Object.assign(document.body.style, { width: `${format.largeur}px`, height: `${format.hauteur}px` });
  Object.assign(elements.panneau.style, { left: `${panneau.x}px`, top: `${panneau.y}px`, width: `${panneau.l}px`, height: `${panneau.h}px` });
  Object.assign(elements.ecran, { width: panneau.l, height: panneau.h });
  const bord = VERTICAL ? zone.gauche : panneau.x;
  Object.assign(elements.bandeau.style, { left: `${bord}px`, top: `${bandeauHaut}px`, height: `${bandeauHauteur}px`, width: `${VERTICAL ? zone.droite - zone.gauche : panneau.l}px` });
  elements.points.innerHTML = donnees.etapes.map(() => '<i></i>').join('');
  elements.points.hidden = VERTICAL;
  titre.textContent = donnees.titre;
  if (VERTICAL) titre.style.fontSize = '92px';
  document.querySelector('h2').textContent = donnees.mots.recap;
  document.querySelector('ol').append(...donnees.recap.lignes.map(creerLigne));
  if (charte.logo) document.querySelectorAll('.logo').forEach((logo) => { logo.src = charte.logo; });
}

function creerLigne({ texte }, rang) {
  const ligne = document.createElement('li');
  const numero = document.createElement('b');
  const phrase = document.createElement('span');
  numero.textContent = rang + 1;
  phrase.textContent = texte;
  phrase.dataset.texte = '';
  ligne.append(numero, phrase);
  return ligne;
}

async function chargerPolices() {
  const polices = [['TutoTitre', charte.policeTitre], ['TutoTexte', charte.policeTexte]].filter(([, fichier]) => fichier);
  await Promise.all(polices.map(async ([nom, fichier]) => {
    const police = new FontFace(nom, `url(${fichier})`, { weight: '100 900' });
    document.fonts.add(await police.load());
  }));
}

async function chargerImage(nom) {
  if (!cache.has(nom)) {
    const image = new Image();
    image.src = `${donnees.prise}/${nom}`;
    cache.set(nom, image.decode().then(() => image));
    if (cache.size > IMAGES_GARDEES) cache.delete(cache.keys().next().value);
  }
  return cache.get(nom);
}

function lireCadre(t) {
  const rang = dernierAvant(donnees.cameras, t);
  const { cadre, duree, t: debut } = donnees.cameras[rang];
  if (rang === 0) return cadre;
  const avant = donnees.cameras[rang - 1].cadre;
  const part = adoucir((t - debut) / duree);
  return Object.fromEntries(Object.keys(cadre).map((cle) => [cle, avant[cle] + (cadre[cle] - avant[cle]) * part]));
}

function lireCurseur(t) {
  const rang = dernierAvant(donnees.curseurs, t);
  const arrivee = donnees.curseurs[rang];
  if (rang === 0) return arrivee;
  const depart = donnees.curseurs[rang - 1];
  const part = adoucir((t - arrivee.t) / arrivee.duree);
  const bosse = Math.sin(part * Math.PI) * Math.min(40, Math.abs(arrivee.x - depart.x) * 0.08);
  return { x: depart.x + (arrivee.x - depart.x) * part, y: depart.y + (arrivee.y - depart.y) * part - bosse };
}

function dessinerEcran(image, cadre) {
  const echelle = image.naturalWidth / ecran.largeur;
  contexte.imageSmoothingQuality = 'high';
  contexte.drawImage(image, cadre.x * echelle, cadre.y * echelle, cadre.l * echelle, cadre.h * echelle, 0, 0, panneau.l, panneau.h);
}

function placer(element, cadre, { x, y }) {
  const echelle = panneau.l / cadre.l;
  element.style.left = `${(x - cadre.x) * echelle}px`;
  element.style.top = `${(y - cadre.y) * echelle}px`;
}

function dessinerViseur(t, cadre) {
  const viseur = donnees.viseurs.findLast(({ debut }) => debut <= t);
  const estVisible = viseur && t < viseur.fin;
  elements.viseur.style.opacity = estVisible ? passage(t, viseur.debut, viseur.fin) : 0;
  if (!estVisible) return;
  const echelle = panneau.l / cadre.l;
  const marge = 5 + 10 * (1 - surgir((t - viseur.debut) / 0.4));
  placer(elements.viseur, cadre, { x: viseur.cible.x - marge, y: viseur.cible.y - marge });
  elements.viseur.style.width = `${(viseur.cible.l + marge * 2) * echelle}px`;
  elements.viseur.style.height = `${(viseur.cible.h + marge * 2) * echelle}px`;
}

function dessinerCurseur(t, cadre) {
  const clic = donnees.sons.findLast(({ son, t: instant }) => son === 'clic' && instant <= t);
  const age = clic ? t - clic.t : 1;
  placer(elements.curseur, cadre, lireCurseur(t));
  elements.curseur.style.transform = `scale(${1 - 0.18 * Math.sin(borner(age / 0.22) * Math.PI)})`;
  elements.onde.style.opacity = age < 0.5 ? 1 - age / 0.5 : 0;
  if (age >= 0.5) return;
  placer(elements.onde, cadre, clic);
  elements.onde.style.transform = `scale(${0.35 + surgir(age / 0.5) * 0.85})`;
}

function dessinerBandeau(t) {
  const rang = donnees.etapes.findLastIndex(({ debut }) => debut <= t);
  const etape = donnees.etapes[rang];
  const estVisible = etape && t < donnees.recap.debut;
  elements.bandeau.style.visibility = estVisible ? 'visible' : 'hidden';
  if (!estVisible) return;
  const arrivee = surgir((t - etape.debut) / APPARITION);
  elements.numero.textContent = etape.numero;
  elements.phrase.textContent = etape.texte;
  elements.phrase.style.opacity = arrivee;
  elements.phrase.style.transform = `translateX(${(1 - arrivee) * 40}px)`;
  elements.numero.style.transform = `scale(${1 + 0.25 * Math.sin(borner((t - etape.debut) / 0.4) * Math.PI)})`;
  [...elements.points.children].forEach((point, i) => { point.className = i < rang ? 'fait' : i === rang ? 'encours' : ''; });
}

function dessinerCartes(t) {
  const { ouverture, recap } = donnees;
  const opaciteOuverture = t < ouverture.fin ? borner((ouverture.fin - t) / 0.4) : 0;
  elements.ouverture.style.opacity = opaciteOuverture;
  elements.ouverture.style.visibility = opaciteOuverture > 0 ? 'visible' : 'hidden';
  const montee = surgir(t / 0.5);
  titre.style.transform = `translateY(${(1 - montee) * 50}px) scale(${1 + t * 0.008})`;
  const estRecap = t >= recap.debut;
  elements.recap.style.visibility = estRecap ? 'visible' : 'hidden';
  elements.recap.style.opacity = estRecap ? borner((t - recap.debut) / APPARITION) : 0;
  recap.lignes.forEach((ligne, i) => {
    const element = document.querySelectorAll('li')[i];
    const part = surgir((t - ligne.t) / 0.4);
    element.style.opacity = part;
    element.style.transform = `translateX(${(1 - part) * -60}px)`;
  });
  document.querySelector('ol').style.transform = `scale(${1 + Math.max(0, t - recap.debut) * 0.005})`;
}

async function dessiner(ms) {
  const t = ms / 1000;
  const image = await chargerImage(donnees.images[dernierAvant(donnees.images, t)].image);
  const cadre = lireCadre(t);
  dessinerEcran(image, cadre);
  dessinerViseur(t, cadre);
  dessinerCurseur(t, cadre);
  elements.curseur.style.opacity = t < donnees.ouverture.fin ? 0 : 1;
  dessinerBandeau(t);
  dessinerCartes(t);
}

installer();
window.plan = { duree: donnees.duree * 1000, dessiner, pret: chargerPolices() };
