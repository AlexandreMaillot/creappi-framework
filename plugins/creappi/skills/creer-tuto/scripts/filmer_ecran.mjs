import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { terminerEnErreur } from '../../creer-video/scripts/commandes.mjs';
import { Camera } from './camera.mjs';

const USAGE = 'node filmer_ecran.mjs <tournage.mjs> <dossier de la prise>';
const ECRAN = { largeur: 1440, hauteur: 810, echelle: 2, tactile: false, langue: 'fr-FR', fuseau: 'Europe/Paris' };
const DELAI_MS = 30_000;
const AVANCE_HORLOGE_MS = 1000;

function viderPrise(dossier) {
  mkdirSync(dossier, { recursive: true });
  const anciennes = readdirSync(dossier).filter((nom) => /^\d{5}\.jpg$|^prise\.json$|^echec\.jpg$/.test(nom));
  anciennes.forEach((nom) => rmSync(join(dossier, nom)));
}

async function chargerTournage(fichier) {
  if (!existsSync(fichier)) throw new Error(`SHOOT_MISSING: ${fichier}`);
  const tournage = await import(pathToFileURL(fichier).href);
  if (typeof tournage.preparer !== 'function' || typeof tournage.jouer !== 'function') {
    throw new Error('SHOOT_CONTRACT: export { ecran?, preparer({ page, contexte }), jouer(camera, page) }');
  }
  return { ...tournage, ecran: { ...ECRAN, ...tournage.ecran } };
}

function ouvrirContexte(navigateur, { largeur, hauteur, echelle, tactile, langue, fuseau }) {
  return navigateur.newContext({
    viewport: { width: largeur, height: hauteur },
    deviceScaleFactor: echelle,
    isMobile: tactile,
    hasTouch: tactile,
    locale: langue,
    timezoneId: fuseau,
  });
}

async function figerHorloge(page) {
  await page.clock.install();
  const maintenant = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(maintenant + AVANCE_HORLOGE_MS);
}

async function filmer(navigateur, tournage, dossier) {
  const contexte = await ouvrirContexte(navigateur, tournage.ecran);
  const page = await contexte.newPage();
  page.setDefaultTimeout(DELAI_MS);
  const camera = new Camera(page, dossier);
  try {
    await tournage.preparer({ page, contexte });
    await figerHorloge(page);
    await tournage.jouer(camera, page);
  } catch (erreur) {
    await page.screenshot({ path: join(dossier, 'echec.jpg'), type: 'jpeg', timeout: DELAI_MS }).catch(() => {});
    throw new Error(`SHOOT_FAILED after ${camera.gestes.length} gestures, see echec.jpg\n${erreur.message}`);
  }
  return { ecran: tournage.ecran, gestes: camera.gestes };
}

async function principal() {
  const [fichier, sortie] = process.argv.slice(2);
  if (!fichier || !sortie) throw new Error(`USAGE: ${USAGE}`);
  const dossier = resolve(sortie);
  const tournage = await chargerTournage(resolve(fichier));
  viderPrise(dossier);
  const { chromium } = createRequire(import.meta.url)('playwright');
  const navigateur = await chromium.launch();
  try {
    const prise = await filmer(navigateur, tournage, dossier);
    writeFileSync(join(dossier, 'prise.json'), JSON.stringify(prise, null, 2));
    const resume = prise.gestes.map(({ id, type, images }) => `${id} ${type} (${images.length} images)`);
    console.log(resume.join('\n'));
  } finally {
    await navigateur.close();
  }
}

principal().catch(terminerEnErreur);
