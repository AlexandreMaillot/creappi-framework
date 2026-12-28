const DELAI_MS = 30_000;
const PAGES_A_LA_FOIS = 4;
const FICHIER = /\.(pdf|zip|png|jpe?g|webp|svg|mp4)$/i;
const ADRESSES_DU_PLAN = /<loc>\s*([^<]+?)\s*<\/loc>/g;

/** S'exécute dans la page : ce que Google y lit une fois les scripts passés. */
function releverDansLaPage() {
  const tous = (selecteur) => [...document.querySelectorAll(selecteur)];
  const contenu = (selecteur) => tous(selecteur).map((element) => element.content);
  const nettoyer = (texte) => (texte ?? '').replace(/\s+/g, ' ').trim();
  const nommer = (lien) =>
    nettoyer(lien.ariaLabel || lien.textContent || tous('img').filter((image) => lien.contains(image)).map(({ alt }) => alt).join(' '));
  const liens = tous('a[href]').map((lien) => ({ vers: lien.href, texte: nommer(lien) }));
  return {
    titre: nettoyer(document.title),
    titres: tous('head > title').length,
    descriptions: contenu('meta[name="description" i]'),
    robots: contenu('meta[name="robots" i], meta[name="googlebot" i]').join(', '),
    canoniques: tous('link[rel~="canonical" i]').map(({ href }) => href),
    langue: document.documentElement.lang,
    mobile: Boolean(document.querySelector('meta[name="viewport" i]')),
    titresPrincipaux: tous('h1').map(({ textContent }) => nettoyer(textContent)).filter(Boolean),
    texte: nettoyer(document.body?.innerText),
    imagesSansAlt: tous('img:not([alt])').map((image) => image.getAttribute('src')),
    liens,
    liensVides: liens.filter(({ texte }) => !texte).map(({ vers }) => vers),
    videos: tous('video').filter((video) => video.currentSrc || video.getAttribute('src') || video.querySelector('source')).length,
    partage: Object.fromEntries(tous('meta[property^="og:"]').map((element) => [element.getAttribute('property'), element.content])),
    donnees: tous('script[type="application/ld+json"]').map(({ textContent }) => textContent),
  };
}

const PAGE_VIDE = { liens: [], imagesLourdes: [], ressources: [] };

export async function visiterPage(contextes, origine, { chemin, depuis }) {
  const page = await contextes.avecScript.newPage();
  const recus = [];
  page.on('response', (reponse) => recus.push(reponse));
  try {
    const reponse = await page.goto(origine + chemin, { waitUntil: 'load', timeout: DELAI_MS });
    await page.waitForLoadState('networkidle', { timeout: DELAI_MS }).catch(() => {});
    const statut = reponse.request().redirectedFrom() ? 301 : reponse.status();
    if (statut !== 200) return { ...PAGE_VIDE, chemin, depuis, statut };
    const releve = await page.evaluate(releverDansLaPage);
    const imagesLourdes = [];
    for (const recu of recus.filter((r) => r.request().resourceType() === 'image' && r.status() === 200)) {
      imagesLourdes.push({ adresse: new URL(recu.url()).pathname, octets: (await recu.body().catch(() => '')).length });
    }
    return {
      ...releve,
      chemin,
      depuis,
      statut,
      enTeteRobots: reponse.headers()['x-robots-tag'] ?? '',
      texteSansScript: await lireSansScript(contextes.sansScript, origine + chemin),
      imagesLourdes,
      ressources: recus
        .filter((r) => r.url().startsWith(origine) && ['script', 'stylesheet', 'image'].includes(r.request().resourceType()))
        .map((r) => new URL(r.url()).pathname),
    };
  } finally {
    await page.close();
  }
}

async function lireSansScript(contexte, adresse) {
  const page = await contexte.newPage();
  await page.goto(adresse, { waitUntil: 'domcontentloaded', timeout: DELAI_MS });
  const texte = await page.evaluate(() => (document.body?.innerText ?? '').replace(/\s+/g, ' ').trim());
  await page.close();
  return texte;
}

function lireLienInterne(vers, origine) {
  const lien = new URL(vers);
  return lien.origin === origine && !FICHIER.test(lien.pathname) ? [{ chemin: lien.pathname }] : [];
}

/** Suit les liens du site depuis l'accueil, comme un moteur de recherche. */
export async function parcourir(contextes, origine, { maximum, departs }) {
  const file = [...new Set(departs)].map((chemin) => ({ chemin, depuis: 'départ' }));
  const vues = new Map();
  const demandees = new Set(departs);
  while (file.length > 0 && vues.size < maximum) {
    const lot = file.splice(0, Math.min(PAGES_A_LA_FOIS, maximum - vues.size));
    const pages = await Promise.all(lot.map((demande) => visiterPage(contextes, origine, demande)));
    for (const page of pages) {
      vues.set(page.chemin, page);
      for (const { chemin } of page.liens.flatMap(({ vers }) => lireLienInterne(vers, origine))) {
        if (demandees.has(chemin)) continue;
        demandees.add(chemin);
        file.push({ chemin, depuis: page.chemin });
      }
    }
  }
  return { pages: [...vues.values()], restantes: file.map(({ chemin }) => chemin) };
}

async function lireTexte(requetes, adresse) {
  const reponse = await requetes.get(adresse, { timeout: DELAI_MS });
  const estUnePage = (reponse.headers()['content-type'] ?? '').includes('text/html');
  return reponse.ok() && !estUnePage ? reponse.text() : null;
}

export const lireRobotsDuSite = (requetes, origine) => lireTexte(requetes, `${origine}/robots.txt`);

export async function lirePlan(requetes, origine, chemin = '/sitemap.xml') {
  const texte = await lireTexte(requetes, origine + chemin);
  if (texte === null) return null;
  const adresses = [...texte.matchAll(ADRESSES_DU_PLAN)].map(([, adresse]) => adresse.replaceAll('&amp;', '&'));
  if (texte.includes('<sitemapindex')) {
    const plans = await Promise.all(adresses.map((adresse) => lirePlan(requetes, origine, new URL(adresse).pathname)));
    return { chemin, adresses: plans.flatMap((plan) => plan?.adresses ?? []) };
  }
  return { chemin, adresses };
}

export async function trouverMortes(requetes, origine, adresses) {
  const mortes = [];
  for (const adresse of new Set(adresses)) {
    const reponse = await requetes.get(origine + new URL(adresse).pathname, { maxRedirects: 0, timeout: DELAI_MS });
    if (reponse.status() !== 200) mortes.push(`${adresse} (${reponse.status()})`);
  }
  return mortes;
}

export async function lireStatut(requetes, adresse) {
  return (await requetes.get(adresse, { maxRedirects: 0, timeout: DELAI_MS })).status();
}
