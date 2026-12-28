const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const scripts = path.join(__dirname, "../../plugins/creappi/skills/referencer-site/scripts");
const load = (name) => import(pathToFileURL(path.join(scripts, name)).href);

const SITE = "https://site.test";
const soundPage = (changes = {}) => ({
  chemin: "/", depuis: "départ", statut: 200, titre: "Un titre clair",
  titres: 1, descriptions: ["Une description assez longue pour dire ce que la page apporte à qui la cherche."],
  robots: "", enTeteRobots: "", canoniques: [`${SITE}/`], langue: "fr", mobile: true,
  titresPrincipaux: ["Bonjour"], texte: "a".repeat(400), texteSansScript: "a".repeat(400),
  imagesSansAlt: [], imagesLourdes: [], liens: [], liensVides: [], videos: 0, donnees: [],
  partage: { "og:title": "t", "og:description": "d", "og:image": `${SITE}/i.png`, "og:url": `${SITE}/` },
  ...changes,
});
const soundSite = (changes = {}) => ({
  ouvertes: [soundPage()], privees: [], robots: `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml`,
  plan: { chemin: "/sitemap.xml", adresses: [`${SITE}/`], mortes: [] }, ressources: ["/a.css"], statutInconnue: 404,
  ...changes,
});
const rules = (defects) => defects.map(({ regle }) => regle);

async function judgePage(changes) {
  const { jugerPage } = await load("juger.mjs");
  return rules(jugerPage(soundPage(changes), { adresseFinale: SITE }));
}
async function judgeSite(changes) {
  const { jugerSite } = await load("juger.mjs");
  return rules(jugerSite(soundSite(changes), SITE));
}

test("a sound page and a sound site have no defect", async () => {
  assert.deepEqual(await judgePage(), []);
  assert.deepEqual(await judgeSite(), []);
});

test("each defect of a page is named alone", async () => {
  const cases = {
    page_injoignable: { statut: 404 },
    fermee_a_google: { robots: "noindex" },
    titre_absent: { titre: "" },
    description_absente: { descriptions: [] },
    canonique_absente: { canoniques: [] },
    canonique_ailleurs: { canoniques: ["https://autre.test/"] },
    h1_absent: { titresPrincipaux: [] },
    texte_par_script: { texteSansScript: "a" },
    image_sans_alt: { imagesSansAlt: ["/x.png"] },
    lien_sans_texte: { liensVides: ["/x"] },
    lien_vague: { liens: [{ texte: "En savoir plus", vers: "/x" }] },
    donnees_illisibles: { donnees: ["{"] },
    video_non_decrite: { videos: 1 },
  };
  for (const [rule, changes] of Object.entries(cases)) assert.deepEqual(await judgePage(changes), [rule]);
});

test("a noindex sent as a header closes the page too", async () => {
  assert.deepEqual(await judgePage({ enTeteRobots: "noindex" }), ["fermee_a_google"]);
});

test("structured data inside @graph are read, and a missing field is named", async () => {
  const { jugerPage } = await load("juger.mjs");
  const donnees = [JSON.stringify({ "@graph": [{ "@type": "VideoObject", name: "a", contentUrl: "b", thumbnailUrl: "c" }] })];
  const [defect] = jugerPage(soundPage({ videos: 1, donnees }), { adresseFinale: SITE });
  assert.equal(defect.detail, "VideoObject : uploadDate");
});

test("a private page must refuse Google", async () => {
  const { jugerPagePrivee } = await load("juger.mjs");
  assert.deepEqual(rules(jugerPagePrivee(soundPage())), ["privee_ouverte"]);
  assert.deepEqual(jugerPagePrivee(soundPage({ robots: "noindex, nofollow" })), []);
});

test("each defect of the whole site is named", async () => {
  const twin = soundPage({ chemin: "/deux/" });
  const plan = (adresses, mortes = []) => ({ plan: { chemin: "/sitemap.xml", adresses, mortes } });
  assert.deepEqual(await judgeSite({ ouvertes: [soundPage(), twin], ...plan([`${SITE}/`, `${SITE}/deux/`]) }), [
    "titre_repete",
    "description_repetee",
  ]);
  assert.deepEqual(await judgeSite({ plan: null }), ["plan_absent"]);
  assert.deepEqual(await judgeSite(plan([])), ["plan_incomplet"]);
  assert.deepEqual(await judgeSite({ privees: [soundPage({ chemin: "/moi/" })], ...plan([`${SITE}/`, `${SITE}/moi/`]) }), ["plan_page_privee"]);
  assert.deepEqual(await judgeSite(plan([`${SITE}/`], ["x (404)"])), ["plan_page_morte"]);
  assert.deepEqual(await judgeSite({ statutInconnue: 200 }), ["page_inconnue"]);
  assert.deepEqual(await judgeSite({ robots: null }), ["robots_absent"]);
  assert.deepEqual(await judgeSite({ robots: `User-agent: *\nDisallow: /*.css$\nSitemap: ${SITE}/sitemap.xml` }), ["fichier_bloque"]);
});

test("robots rules follow Google: longest wins, other robots are ignored", async () => {
  const { lireRobots, estPermis } = await load("juger.mjs");
  const { regles } = lireRobots("User-agent: Autre\nDisallow: /\n\nUser-agent: *\nDisallow: /prive\nAllow: /prive/ouvert\nDisallow:");
  assert.equal(estPermis("/", regles), true);
  assert.equal(estPermis("/prive/moi", regles), false);
  assert.equal(estPermis("/prive/ouvert/", regles), true);
});

test("PageSpeed sends the key as a header, never in the address", async () => {
  const { demanderPageSpeed } = await load("google.mjs");
  const calls = [];
  const audits = { "is-crawlable": { id: "is-crawlable", title: "Bloquée", score: 0, scoreDisplayMode: "binary" } };
  const lighthouseResult = { categories: { seo: { score: 0.6, auditRefs: [{ id: "is-crawlable" }] }, performance: { score: 0.9 } }, audits };
  const appeler = async (url, options) => {
    calls.push({ url: String(url), options });
    return new Response(JSON.stringify({ lighthouseResult }));
  };
  const { notes, rates } = await demanderPageSpeed(`${SITE}/`, { cle: "secret", appeler });
  assert.deepEqual(notes, { seo: 60, performance: 90 });
  assert.deepEqual(rates, [{ id: "is-crawlable", titre: "Bloquée" }]);
  assert.equal(calls[0].options.headers["X-Goog-Api-Key"], "secret");
  assert.doesNotMatch(calls[0].url, /secret/);
});

test("PageSpeed gives the reason of a refusal and refuses a local address", async () => {
  const { demanderPageSpeed } = await load("google.mjs");
  const appeler = async () => new Response(JSON.stringify({ error: { message: "Quota exceeded" } }), { status: 429 });
  await assert.rejects(demanderPageSpeed(`${SITE}/`, { appeler }), /PAGESPEED_429: Quota exceeded/);
  await assert.rejects(demanderPageSpeed("http://127.0.0.1:80/", { appeler }), /LOCAL_ADDRESS/);
});
