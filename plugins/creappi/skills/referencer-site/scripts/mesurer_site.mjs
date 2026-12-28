import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { demanderPageSpeed, lancerLighthouse } from './google.mjs';
import { GRAVITES, jugerPage, jugerPagePrivee, jugerSite } from './juger.mjs';
import { lirePlan, lireRobotsDuSite, lireStatut, parcourir, trouverMortes } from './visiter.mjs';

const USAGE = `node mesurer_site.mjs <url> [--adresse https://site.fr] [--prive /compte/]... [--page /cachee/]...
  [--max 60] [--lighthouse /,/tarifs/] [--pagespeed /,/tarifs/] [--sortie dossier]`;
const NOMS = { bloquant: 'Bloquant', a_corriger: 'À corriger', conseil: 'Conseil' };
const PAGE_INVENTEE = '/cette-page-n-existe-pas-7f3a/';

function lireParametres() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      adresse: { type: 'string' },
      prive: { type: 'string', multiple: true, default: [] },
      page: { type: 'string', multiple: true, default: [] },
      max: { type: 'string', default: '60' },
      lighthouse: { type: 'string', default: '' },
      pagespeed: { type: 'string', default: '' },
      sortie: { type: 'string' },
    },
  });
  if (positionals.length !== 1 || !URL.canParse(positionals[0])) throw new Error(`USAGE: ${USAGE}`);
  const { origin } = new URL(positionals[0]);
  const enListe = (texte) => texte.split(',').filter(Boolean);
  return {
    ...values,
    origine: origin,
    adresseFinale: new URL(values.adresse ?? origin).origin,
    maximum: Number(values.max),
    lighthouse: enListe(values.lighthouse),
    pagespeed: enListe(values.pagespeed),
  };
}

async function mesurerPages(chemins, mesurer) {
  const resultats = [];
  for (const chemin of chemins) {
    resultats.push({ page: chemin, ...(await mesurer(chemin).catch((erreur) => ({ erreur: erreur.message.split('\n')[0] }))) });
  }
  return resultats;
}

async function trouverImagesInjoignables(requetes, pages, { origine, adresseFinale }) {
  const images = new Set(pages.map(({ partage }) => partage?.['og:image']).filter((image) => image?.startsWith('https://')));
  const statuts = await Promise.all(
    [...images].map(async (image) => [image, await requetes.get(image.replace(adresseFinale, origine)).then((reponse) => reponse.status(), () => 0)]),
  );
  return statuts.filter(([, statut]) => statut !== 200).map(([image]) => image);
}

async function auditer(chromium, parametres) {
  const { origine, adresseFinale, maximum } = parametres;
  const navigateur = await chromium.launch();
  try {
    const contextes = {
      avecScript: await navigateur.newContext(),
      sansScript: await navigateur.newContext({ javaScriptEnabled: false }),
    };
    const requetes = contextes.avecScript.request;
    const planLu = await lirePlan(requetes, origine);
    const duPlan = (planLu?.adresses ?? []).map((adresse) => new URL(adresse).pathname);
    const { pages, restantes } = await parcourir(contextes, origine, { maximum, departs: ['/', ...parametres.page, ...duPlan] });
    const estPrivee = ({ chemin }) => parametres.prive.some((debut) => chemin.startsWith(debut));
    const ouvertes = pages.filter((page) => !estPrivee(page));
    const privees = pages.filter(estPrivee);
    const imagesInjoignables = await trouverImagesInjoignables(requetes, ouvertes, parametres);
    const plan = planLu && { ...planLu, mortes: await trouverMortes(requetes, origine, planLu.adresses) };
    const defauts = [
      ...ouvertes.flatMap((page) => jugerPage(page, { adresseFinale, imagesInjoignables })),
      ...privees.flatMap(jugerPagePrivee),
      ...jugerSite(
        {
          ouvertes,
          privees,
          plan,
          robots: await lireRobotsDuSite(requetes, origine),
          ressources: [...new Set(pages.flatMap(({ ressources }) => ressources))],
          statutInconnue: await lireStatut(requetes, origine + PAGE_INVENTEE),
        },
        adresseFinale,
      ),
    ];
    return { pages, ouvertes, privees, restantes, defauts };
  } finally {
    await navigateur.close();
  }
}

function ecrireNotes(titre, resultats) {
  if (resultats.length === 0) return [];
  const lignes = resultats.map(({ page, notes, mesures, rates, erreur }) =>
    erreur
      ? `- ${page} : pas de résultat, ${erreur}`
      : `- ${page} : SEO ${notes.seo}, vitesse ${notes.performance}, affichage ${Math.round(mesures.affichage_principal_ms)} ms, décalage ${mesures.decalage?.toFixed(3)}${rates.map(({ titre: rate }) => `\n  - ${rate}`).join('')}`,
  );
  return [`## ${titre}`, ...lignes, ''];
}

function ecrireRapport({ origine, adresseFinale }, { ouvertes, privees, restantes, defauts, lighthouse, pagespeed }) {
  const parGravite = GRAVITES.flatMap((gravite) => {
    const concernes = defauts.filter((un) => un.gravite === gravite);
    return [`## ${NOMS[gravite]} : ${concernes.length}`, ...concernes.map(({ page, regle, detail }) => `- \`${regle}\` ${page} : ${detail}`), ''];
  });
  return [
    `# Référencement de ${origine}`,
    '',
    `Adresse attendue dans Google : ${adresseFinale}. Pages pour Google : ${ouvertes.length}. Pages gardées hors de Google : ${privees.length}.`,
    ...(restantes.length > 0 ? [`Pages non visitées, limite atteinte : ${restantes.length}.`] : []),
    '',
    ...parGravite,
    ...ecrireNotes('Lighthouse, sur cette machine', lighthouse),
    ...ecrireNotes('PageSpeed, chez Google', pagespeed),
  ].join('\n');
}

async function principal() {
  const parametres = lireParametres();
  const { chromium } = createRequire(import.meta.url)('playwright');
  const audit = await auditer(chromium, parametres);
  const enLigne = (chemin) => parametres.origine + chemin;
  audit.lighthouse = await mesurerPages(parametres.lighthouse, (chemin) => lancerLighthouse(enLigne(chemin), chromium.executablePath()));
  audit.pagespeed = await mesurerPages(parametres.pagespeed, (chemin) =>
    demanderPageSpeed(enLigne(chemin), { cle: process.env.PAGESPEED_API_KEY }),
  );
  const rapport = ecrireRapport(parametres, audit);
  if (parametres.sortie) {
    const dossier = resolve(parametres.sortie);
    mkdirSync(dossier, { recursive: true });
    writeFileSync(join(dossier, 'rapport.md'), rapport);
    writeFileSync(join(dossier, 'rapport.json'), JSON.stringify(audit, null, 2));
  }
  console.log(rapport);
  process.exitCode = audit.defauts.some(({ gravite }) => gravite === 'bloquant') ? 1 : 0;
}

principal().catch((erreur) => {
  console.error(erreur.message);
  process.exitCode = 2;
});
