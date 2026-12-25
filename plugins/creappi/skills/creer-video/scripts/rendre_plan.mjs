import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { cpus, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { executer, terminerEnErreur } from './commandes.mjs';
import { IMAGES_PAR_SECONDE, lireFormat } from './formats.mjs';
import { jugerTextes, releverTextes } from './textes_plan.mjs';

const USAGE = 'node rendre_plan.mjs <plan.html> <sortie.mp4 | planche.jpg> --format vertical|tiktok|reels|horizontal [--instants 0,0.5,1]';
const PAGES_MAX = 4;
const QUALITE_IMAGE = 95;
const LARGEUR_VIGNETTE = 360;

function lireParametres() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { format: { type: 'string', default: 'vertical' }, instants: { type: 'string' } },
  });
  if (positionals.length !== 2) throw new Error(`USAGE: ${USAGE}`);
  const instants = values.instants?.split(',').map(Number);
  if (instants?.some(Number.isNaN)) throw new Error(`USAGE: ${USAGE}`);
  return { source: resolve(positionals[0]), sortie: resolve(positionals[1]), format: lireFormat(values.format), instants };
}

async function ouvrirPlan(navigateur, source, format) {
  const page = await navigateur.newPage({ viewport: { width: format.largeur, height: format.hauteur } });
  const erreurs = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('requestfailed', (requete) => erreurs.push(`fichier absent : ${requete.url().slice(0, 200)}`));
  await page.goto(pathToFileURL(source).href);
  await page.evaluate(async () => {
    await window.plan?.pret;
    await document.fonts.ready;
  });
  const duree = await page.evaluate(() => (typeof window.plan?.dessiner === 'function' ? window.plan.duree : null));
  if (erreurs.length > 0) throw new Error(`PLAN_BROKEN: ${erreurs.join(' | ')}`);
  if (!(duree > 0)) throw new Error('PLAN_CONTRACT: window.plan = { duree (ms), dessiner(ms) } is required');
  return { page, duree: duree / 1000, erreurs };
}

async function photographier({ page, erreurs }, instants, nommer) {
  for (const [rang, instant] of instants) {
    await page.evaluate((ms) => window.plan.dessiner(ms), instant * 1000);
    await page.screenshot({ path: nommer(rang), type: 'jpeg', quality: QUALITE_IMAGE });
  }
  if (erreurs.length > 0) throw new Error(`PLAN_BROKEN: ${erreurs.join(' | ')}`);
}

async function photographierEnParallele(plans, instants, nommer) {
  const numerotes = [...instants.entries()];
  const taille = Math.ceil(numerotes.length / plans.length);
  await Promise.all(plans.map((plan, i) => photographier(plan, numerotes.slice(i * taille, (i + 1) * taille), nommer)));
}

function assemblerVideo(dossier, sortie) {
  executer('ffmpeg', [
    '-y', '-framerate', `${IMAGES_PAR_SECONDE}`, '-i', join(dossier, '%06d.jpg'),
    '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '12', sortie,
  ]);
}

function assemblerPlanche(dossier, sortie, nombre) {
  const colonnes = Math.min(nombre, 6);
  const mosaique = `scale=${LARGEUR_VIGNETTE}:-2,tile=${colonnes}x${Math.ceil(nombre / colonnes)}:padding=8:color=gray`;
  executer('ffmpeg', ['-y', '-i', join(dossier, '%06d.jpg'), '-vf', mosaique, '-frames:v', '1', '-q:v', '3', sortie]);
}

async function rendre(navigateur, { source, sortie, format, instants }) {
  const dossier = mkdtempSync(join(tmpdir(), 'plan-'));
  mkdirSync(dirname(sortie), { recursive: true });
  try {
    const nombrePages = instants ? 1 : Math.min(PAGES_MAX, cpus().length);
    const plans = await Promise.all(Array.from({ length: nombrePages }, () => ouvrirPlan(navigateur, source, format)));
    const { duree, page } = plans[0];
    const tous = Array.from({ length: Math.round(duree * IMAGES_PAR_SECONDE) }, (_, i) => i / IMAGES_PAR_SECONDE);
    await photographierEnParallele(plans, instants ?? tous, (rang) => join(dossier, `${String(rang).padStart(6, '0')}.jpg`));
    if (instants) assemblerPlanche(dossier, sortie, instants.length);
    else assemblerVideo(dossier, sortie);
    const textes = await releverTextes(page, duree, format);
    return { sortie, duree, textes, defauts: jugerTextes(textes) };
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}

async function principal() {
  const parametres = lireParametres();
  const { chromium } = createRequire(import.meta.url)('playwright');
  const navigateur = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  try {
    const rapport = await rendre(navigateur, parametres);
    if (!parametres.instants) writeFileSync(`${parametres.sortie}.json`, JSON.stringify(rapport, null, 2));
    console.log(JSON.stringify(rapport, null, 2));
    process.exitCode = rapport.defauts.length > 0 ? 1 : 0;
  } finally {
    await navigateur.close();
  }
}

principal().catch(terminerEnErreur);
