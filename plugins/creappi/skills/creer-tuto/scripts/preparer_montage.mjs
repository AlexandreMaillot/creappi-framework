import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { terminerEnErreur } from '../../creer-video/scripts/commandes.mjs';
import { lireFormat } from '../../creer-video/scripts/formats.mjs';
import { composerChronologie } from './chronologie.mjs';

const USAGE = 'node preparer_montage.mjs <dossier du tuto>';
const PAGE = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/montage');
const CHARTE = ['fond', 'surface', 'texte', 'accent', 'surAccent'];

function lireJson(fichier) {
  if (!existsSync(fichier)) throw new Error(`FILE_MISSING: ${fichier}`);
  return JSON.parse(readFileSync(fichier, 'utf8'));
}

function verifierLecon({ titre, etapes, recap }) {
  if (!titre || !etapes?.length || !recap?.length) throw new Error('LESSON_CONTRACT: titre, etapes and recap are required');
  const incomplete = etapes.find(({ id, texte }) => !id || !texte);
  if (incomplete) throw new Error(`LESSON_CONTRACT: step without id or texte ${JSON.stringify(incomplete)}`);
}

function importerCharte(charte, dossier) {
  const absente = CHARTE.filter((couleur) => !charte?.[couleur]);
  if (absente.length > 0) throw new Error(`BRAND_CONTRACT: missing ${absente.join(', ')}`);
  const importer = (fichier) => {
    if (!existsSync(fichier)) throw new Error(`FILE_MISSING: ${fichier}`);
    cpSync(fichier, join(dossier, basename(fichier)));
    return basename(fichier);
  };
  return {
    ...charte,
    logo: charte.logo && importer(charte.logo),
    policeTitre: charte.policeTitre && importer(charte.policeTitre),
    policeTexte: charte.policeTexte && importer(charte.policeTexte),
  };
}

function preparer(dossier) {
  const montage = join(dossier, 'montage');
  const lecon = lireJson(join(dossier, 'lecon.json'));
  const prise = lireJson(join(dossier, 'prise/prise.json'));
  const reglages = lireJson(join(montage, 'reglages.json'));
  verifierLecon(lecon);
  const chronologie = composerChronologie(lecon, prise, reglages);
  mkdirSync(montage, { recursive: true });
  cpSync(PAGE, montage, { recursive: true });
  const donnees = {
    ...chronologie,
    titre: lecon.titre,
    mots: { recap: 'En résumé', ...lecon.mots },
    format: lireFormat(reglages.format),
    prise: relative(montage, join(dossier, 'prise')),
    charte: importerCharte(reglages.charte, montage),
  };
  writeFileSync(join(montage, 'donnees.js'), `window.donnees = ${JSON.stringify(donnees)};\n`);
  writeFileSync(join(montage, 'chronologie.json'), JSON.stringify(chronologie, null, 2));
  return chronologie;
}

try {
  const [dossier] = process.argv.slice(2);
  if (!dossier) throw new Error(`USAGE: ${USAGE}`);
  const { duree, etapes } = preparer(resolve(dossier));
  const lignes = etapes.map(({ numero, texte, debut, fin }) => `${debut.toFixed(1)}-${fin.toFixed(1)} s  ${numero}. ${texte}`);
  console.log([`${duree.toFixed(1)} s`, ...lignes].join('\n'));
} catch (erreur) {
  terminerEnErreur(erreur);
}
