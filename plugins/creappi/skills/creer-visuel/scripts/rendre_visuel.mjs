import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { FORMATS, LARGEUR_TELEPHONE, LARGEUR_VIGNETTE, POIDS_MAX_OCTETS, lireFormat } from './formats.mjs';
import { jugerSection, mesurerContrastes, releverSection } from './mesurer.mjs';

const USAGE = `node rendre_visuel.mjs <page.html> <dossier> --format ${Object.keys(FORMATS).join('|')}`;
const SANS_TEXTE = `[data-texte], [data-texte] * {
  color: transparent !important; fill: transparent !important; -webkit-text-fill-color: transparent !important;
}`;

function lireParametres() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { format: { type: 'string', default: 'portrait' } },
  });
  if (positionals.length !== 2) throw new Error(`USAGE: ${USAGE}`);
  return { source: resolve(positionals[0]), dossier: resolve(positionals[1]), format: lireFormat(values.format) };
}

async function ouvrirPage(navigateur, source, format) {
  const page = await navigateur.newPage({ viewport: { width: format.largeur, height: format.hauteur } });
  const erreurs = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('requestfailed', (requete) => erreurs.push(`fichier absent : ${requete.url().slice(0, 200)}`));
  await page.goto(pathToFileURL(source).href);
  await page.evaluate(async () => {
    await window.visuel?.pret;
    await document.fonts.ready;
  });
  if (erreurs.length > 0) throw new Error(`PAGE_BROKEN: ${erreurs.join(' | ')}`);
  const numeros = await page.evaluate(() => [...document.querySelectorAll('[data-image]')].map((s) => Number(s.dataset.image)));
  const attendus = numeros.map((_, i) => i + 1);
  if (numeros.length === 0 || numeros.join() !== attendus.join()) {
    throw new Error(`PAGE_CONTRACT: <section data-image="1">, "2"… expected, found ${numeros.join(', ') || 'none'}`);
  }
  return { page, numeros };
}

const enAdresse = (image) => `data:image/png;base64,${image.toString('base64')}`;

async function mesurerTout(page, outil, numeros) {
  const releves = [];
  for (const numero of numeros) releves.push(await page.evaluate(releverSection, numero));
  await page.addStyleTag({ content: SANS_TEXTE });
  const contrastes = [];
  for (const [i, numero] of numeros.entries()) {
    const fond = await page.locator(`[data-image="${numero}"]`).screenshot();
    contrastes.push(await outil.evaluate(mesurerContrastes, { image: enAdresse(fond), textes: releves[i].textes }));
  }
  return { releves, contrastes };
}

async function photographierImages(outil, sources, largeurs, chemin) {
  const balises = sources.map((source, i) => `<img src="${source}" width="${largeurs[i]}">`).join('');
  await outil.setContent(`<div style="display:inline-flex;gap:16px;align-items:flex-end;background:#888">${balises}</div>`);
  await outil.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await outil.locator('div').screenshot({ path: chemin });
}

async function ecrireApercus(outil, images, dossier) {
  const sources = images.map(enAdresse);
  for (const [i, source] of sources.entries()) {
    await photographierImages(outil, [source], [LARGEUR_TELEPHONE], join(dossier, `telephone-${i + 1}.png`));
  }
  const largeurs = [...sources.map(() => LARGEUR_TELEPHONE), LARGEUR_VIGNETTE];
  await photographierImages(outil, [...sources, sources[0]], largeurs, join(dossier, 'ensemble.png'));
}

function jugerImage(image, releve, contrastes, format) {
  const poids = image.length > POIDS_MAX_OCTETS ? [`${(image.length / 1024 / 1024).toFixed(1)} Mo, maximum 8`] : [];
  return [...jugerSection(releve, contrastes, format), ...poids];
}

async function rendre(navigateur, { source, dossier, format }) {
  mkdirSync(dossier, { recursive: true });
  const { page, numeros } = await ouvrirPage(navigateur, source, format);
  const outil = await navigateur.newPage();
  const images = [];
  for (const numero of numeros) {
    images.push(await page.locator(`[data-image="${numero}"]`).screenshot({ path: join(dossier, `${numero}.png`) }));
  }
  await ecrireApercus(outil, images, dossier);
  const { releves, contrastes } = await mesurerTout(page, outil, numeros);
  return numeros.map((numero, i) => ({
    image: join(dossier, `${numero}.png`),
    textes: releves[i].textes.map(({ texte }) => texte),
    defauts: jugerImage(images[i], releves[i], contrastes[i], format),
  }));
}

async function principal() {
  const parametres = lireParametres();
  const { chromium } = createRequire(import.meta.url)('playwright');
  const navigateur = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  try {
    const rapport = await rendre(navigateur, parametres);
    writeFileSync(join(parametres.dossier, 'rapport.json'), JSON.stringify(rapport, null, 2));
    console.log(JSON.stringify(rapport, null, 2));
    process.exitCode = rapport.some(({ defauts }) => defauts.length > 0) ? 1 : 0;
  } finally {
    await navigateur.close();
  }
}

principal().catch((erreur) => {
  console.error(erreur.message);
  process.exit(2);
});
