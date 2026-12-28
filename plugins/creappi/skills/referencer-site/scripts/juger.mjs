const TITRE_LONG = 65;
const DESCRIPTION_COURTE = 50;
const DESCRIPTION_LONGUE = 165;
const IMAGE_LOURDE_OCTETS = 300_000;
const PART_VUE_SANS_SCRIPT = 0.5;
const TEXTE_MINIMUM = 200;
const LIENS_VAGUES = ['ici', 'cliquez ici', 'en savoir plus', 'lire la suite', 'voir plus', 'here', 'click here', 'read more', 'learn more'];

export const GRAVITES = ['bloquant', 'a_corriger', 'conseil'];

/** Ce que Google demande pour afficher un résultat enrichi ; les autres types ne sont pas contrôlés. */
const CHAMPS_DEMANDES = {
  VideoObject: ['name', 'thumbnailUrl', 'uploadDate'],
  BreadcrumbList: ['itemListElement'],
  Organization: ['name', 'url'],
  WebSite: ['name', 'url'],
  Product: ['name'],
  Article: ['headline'],
};
const AFFICHAGES_RETIRES = ['FAQPage', 'HowTo'];

const defaut = (gravite, page, regle, detail) => ({ gravite, page, regle, detail });
const estInterdite = (valeur) => /\b(noindex|none)\b/i.test(valeur ?? '');
export const estFermee = ({ robots, enTeteRobots }) => estInterdite(robots) || estInterdite(enTeteRobots);

const lister = (valeur) => (Array.isArray(valeur) ? valeur : [valeur]);

function lireDonnees(blocs) {
  const objets = [];
  const illisibles = [];
  for (const bloc of blocs) {
    try {
      const contenu = JSON.parse(bloc);
      objets.push(...lister(contenu).flatMap((objet) => (objet['@graph'] ? lister(objet['@graph']) : [objet])));
    } catch (erreur) {
      illisibles.push(erreur.message);
    }
  }
  return { objets, illisibles };
}

function jugerDonnees({ chemin, donnees, videos }) {
  const { objets, illisibles } = lireDonnees(donnees);
  const defauts = illisibles.map((message) => defaut('a_corriger', chemin, 'donnees_illisibles', message));
  const types = objets.flatMap((objet) => lister(objet['@type']));
  for (const objet of objets) {
    for (const type of lister(objet['@type'])) {
      const absents = (CHAMPS_DEMANDES[type] ?? []).filter((champ) => !objet[champ]);
      if (absents.length > 0) defauts.push(defaut('a_corriger', chemin, 'donnees_incompletes', `${type} : ${absents.join(', ')}`));
      if (AFFICHAGES_RETIRES.includes(type)) {
        defauts.push(defaut('conseil', chemin, 'donnees_sans_effet', `${type} : Google ne l’affiche plus`));
      }
      if (type === 'VideoObject' && !objet.contentUrl && !objet.embedUrl) {
        defauts.push(defaut('a_corriger', chemin, 'donnees_incompletes', 'VideoObject : contentUrl ou embedUrl'));
      }
    }
  }
  if (videos === 1 && !types.includes('VideoObject')) {
    defauts.push(defaut('a_corriger', chemin, 'video_non_decrite', 'une vidéo sans VideoObject'));
  }
  return defauts;
}

function jugerEnTete({ chemin, titre, descriptions, titres, langue, mobile }) {
  const defauts = [];
  const description = descriptions[0]?.trim() ?? '';
  if (titres === 0 || !titre) defauts.push(defaut('bloquant', chemin, 'titre_absent', 'pas de <title>'));
  else if (titre.length > TITRE_LONG) defauts.push(defaut('conseil', chemin, 'titre_long', `${titre.length} caractères : ${titre}`));
  if (!description) defauts.push(defaut('a_corriger', chemin, 'description_absente', 'pas de meta description'));
  else if (description.length < DESCRIPTION_COURTE || description.length > DESCRIPTION_LONGUE) {
    defauts.push(defaut('conseil', chemin, 'description_longueur', `${description.length} caractères`));
  }
  if (descriptions.length > 1) defauts.push(defaut('a_corriger', chemin, 'description_double', `${descriptions.length} descriptions`));
  if (!langue) defauts.push(defaut('a_corriger', chemin, 'langue_absente', '<html> sans lang'));
  if (!mobile) defauts.push(defaut('a_corriger', chemin, 'telephone', 'pas de meta viewport'));
  return defauts;
}

function jugerCanonique({ chemin, canoniques }, adresseFinale) {
  const attendue = new URL(chemin, adresseFinale).href;
  if (canoniques.length === 0) return [defaut('a_corriger', chemin, 'canonique_absente', `attendue : ${attendue}`)];
  if (canoniques.length > 1) return [defaut('a_corriger', chemin, 'canonique_double', canoniques.join(', '))];
  if (canoniques[0] !== attendue) {
    return [defaut('bloquant', chemin, 'canonique_ailleurs', `${canoniques[0]} au lieu de ${attendue}`)];
  }
  return [];
}

function jugerContenu({ chemin, titresPrincipaux, texte, texteSansScript, imagesSansAlt, imagesLourdes, liensVides, liens }) {
  const defauts = [];
  if (titresPrincipaux.length === 0) defauts.push(defaut('a_corriger', chemin, 'h1_absent', 'aucun titre principal visible'));
  if (texte.length < TEXTE_MINIMUM) defauts.push(defaut('conseil', chemin, 'peu_de_texte', `${texte.length} caractères visibles`));
  if (texteSansScript.length < texte.length * PART_VUE_SANS_SCRIPT) {
    defauts.push(defaut('a_corriger', chemin, 'texte_par_script', `${texteSansScript.length} caractères sans JavaScript, ${texte.length} avec`));
  }
  if (imagesSansAlt.length > 0) defauts.push(defaut('a_corriger', chemin, 'image_sans_alt', imagesSansAlt.join(', ')));
  for (const { adresse, octets } of imagesLourdes.filter((image) => image.octets > IMAGE_LOURDE_OCTETS)) {
    defauts.push(defaut('conseil', chemin, 'image_lourde', `${adresse} : ${Math.round(octets / 1000)} ko`));
  }
  if (liensVides.length > 0) defauts.push(defaut('a_corriger', chemin, 'lien_sans_texte', liensVides.join(', ')));
  const vagues = liens.filter(({ texte: mot }) => LIENS_VAGUES.includes(mot.toLowerCase()));
  if (vagues.length > 0) defauts.push(defaut('conseil', chemin, 'lien_vague', vagues.map(({ texte: mot, vers }) => `${mot} (${vers})`).join(', ')));
  return defauts;
}

function jugerPartage({ chemin, partage }, imagesInjoignables) {
  const absents = ['og:title', 'og:description', 'og:image', 'og:url'].filter((nom) => !partage[nom]);
  const defauts = absents.length > 0 ? [defaut('conseil', chemin, 'partage_incomplet', absents.join(', '))] : [];
  const image = partage['og:image'];
  if (image && !/^https:\/\//.test(image)) defauts.push(defaut('a_corriger', chemin, 'image_de_partage', `adresse incomplète : ${image}`));
  if (imagesInjoignables.includes(image)) defauts.push(defaut('a_corriger', chemin, 'image_de_partage', `ne répond pas : ${image}`));
  return defauts;
}

/** Une page que la personne veut voir dans Google. */
export function jugerPage(page, { adresseFinale, imagesInjoignables = [] }) {
  if (page.statut !== 200) {
    return [defaut('bloquant', page.chemin, 'page_injoignable', `HTTP ${page.statut}, liée depuis ${page.depuis}`)];
  }
  const fermee = estFermee(page) ? [defaut('bloquant', page.chemin, 'fermee_a_google', page.robots || page.enTeteRobots)] : [];
  return [
    ...fermee,
    ...jugerEnTete(page),
    ...jugerCanonique(page, adresseFinale),
    ...jugerContenu(page),
    ...jugerPartage(page, imagesInjoignables),
    ...jugerDonnees(page),
  ];
}

/** Une page que la personne veut garder hors de Google. */
export function jugerPagePrivee(page) {
  if (page.statut !== 200) return [defaut('a_corriger', page.chemin, 'page_injoignable', `HTTP ${page.statut}, liée depuis ${page.depuis}`)];
  return estFermee(page) ? [] : [defaut('bloquant', page.chemin, 'privee_ouverte', 'ni meta robots noindex, ni X-Robots-Tag')];
}

function trouverDoubles(pages, lire, regle) {
  const parValeur = Map.groupBy(pages.filter((page) => lire(page)), lire);
  return [...parValeur]
    .filter(([, memes]) => memes.length > 1)
    .map(([valeur, memes]) => defaut('a_corriger', memes.map(({ chemin }) => chemin).join(', '), regle, valeur));
}

function jugerPlan({ plan }, ouvertes, privees, adresseFinale) {
  if (!plan) return [defaut('a_corriger', '/sitemap.xml', 'plan_absent', 'aucun plan du site')];
  const defauts = [];
  const attendues = ouvertes.map(({ chemin }) => new URL(chemin, adresseFinale).href);
  const oubliees = attendues.filter((adresse) => !plan.adresses.includes(adresse));
  const enTrop = privees.map(({ chemin }) => new URL(chemin, adresseFinale).href).filter((adresse) => plan.adresses.includes(adresse));
  const ailleurs = plan.adresses.filter((adresse) => !adresse.startsWith(new URL('/', adresseFinale).href));
  if (oubliees.length > 0) defauts.push(defaut('a_corriger', plan.chemin, 'plan_incomplet', oubliees.join(', ')));
  if (enTrop.length > 0) defauts.push(defaut('bloquant', plan.chemin, 'plan_page_privee', enTrop.join(', ')));
  if (ailleurs.length > 0) defauts.push(defaut('bloquant', plan.chemin, 'plan_autre_site', ailleurs.join(', ')));
  if (plan.mortes.length > 0) defauts.push(defaut('a_corriger', plan.chemin, 'plan_page_morte', plan.mortes.join(', ')));
  return defauts;
}

/** `*` et `$` sont les deux seuls signes que Google comprend dans une règle. */
const enMotif = (regle) =>
  new RegExp(`^${regle.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replaceAll('*', '.*').replace(/\$(?!$)/g, '\\$')}`);

export function lireRobots(texte) {
  const regles = [];
  const plans = [];
  let concerne = false;
  let enTete = false;
  for (const ligne of texte.split(/\r?\n/)) {
    const [, champ, valeur] = /^\s*([a-z-]+)\s*:\s*([^#]*)/i.exec(ligne) ?? [];
    const nom = champ?.toLowerCase();
    if (nom === 'user-agent') {
      concerne = (enTete && concerne) || ['*', 'googlebot'].includes(valeur.trim().toLowerCase());
      enTete = true;
      continue;
    }
    if (nom === 'sitemap') plans.push(valeur.trim());
    if (nom === 'allow' || nom === 'disallow') {
      enTete = false;
      if (concerne && valeur.trim()) regles.push({ permet: nom === 'allow', regle: valeur.trim() });
    }
  }
  return { regles, plans };
}

/** La règle la plus longue gagne ; à égalité, celle qui permet. */
export function estPermis(chemin, regles) {
  const [gagnante] = regles
    .filter(({ regle }) => enMotif(regle).test(chemin))
    .sort((une, autre) => autre.regle.length - une.regle.length || autre.permet - une.permet);
  return gagnante?.permet ?? true;
}

function jugerRobots({ robots, ressources }, pages) {
  if (robots === null) return [defaut('conseil', '/robots.txt', 'robots_absent', 'Google lit tout, sans connaître le plan du site')];
  const { regles, plans } = lireRobots(robots);
  const defauts = [];
  const bloquees = pages.map(({ chemin }) => chemin).filter((chemin) => !estPermis(chemin, regles));
  const fichiers = ressources.filter((chemin) => !estPermis(chemin, regles));
  if (bloquees.length > 0) {
    defauts.push(defaut('bloquant', '/robots.txt', 'page_bloquee', `${bloquees.join(', ')} : Google n’y lira même pas un noindex`));
  }
  if (fichiers.length > 0) defauts.push(defaut('a_corriger', '/robots.txt', 'fichier_bloque', fichiers.join(', ')));
  if (plans.length === 0) defauts.push(defaut('conseil', '/robots.txt', 'plan_non_annonce', 'pas de ligne Sitemap'));
  return defauts;
}

export function jugerSite({ ouvertes, privees, plan, robots, ressources, statutInconnue }, adresseFinale) {
  const lisibles = ouvertes.filter(({ statut }) => statut === 200);
  const defauts = [
    ...trouverDoubles(lisibles, ({ titre }) => titre, 'titre_repete'),
    ...trouverDoubles(lisibles, ({ descriptions }) => descriptions[0], 'description_repetee'),
    ...jugerPlan({ plan }, lisibles, privees, adresseFinale),
    ...jugerRobots({ robots, ressources }, [...ouvertes, ...privees]),
  ];
  if (![404, 410].includes(statutInconnue)) {
    defauts.push(defaut('a_corriger', '*', 'page_inconnue', `une adresse inventée répond ${statutInconnue} au lieu de 404`));
  }
  return defauts;
}
