import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { executer, sonder, terminerEnErreur } from './commandes.mjs';
import { choisirInstants, VIGNETTES_PAR_PLAN } from './formats.mjs';

const PLANS_PAR_LIGNE = 2;
const LARGEUR_VIGNETTE = 300;

function extraire(clip, dossier, rangClip) {
  choisirInstants(sonder(clip).duree).forEach((instant, i) => {
    const image = join(dossier, `${String(rangClip * VIGNETTES_PAR_PLAN + i).padStart(4, '0')}.png`);
    executer('ffmpeg', ['-y', '-ss', `${instant}`, '-i', clip, '-frames:v', '1', '-vf', `scale=${LARGEUR_VIGNETTE}:-2`, image]);
  });
}

function assembler(clips, sortie) {
  const dossier = mkdtempSync(join(tmpdir(), 'planche-'));
  try {
    clips.forEach((clip, rang) => extraire(clip, dossier, rang));
    const mosaique = `tile=${PLANS_PAR_LIGNE * VIGNETTES_PAR_PLAN}x${Math.ceil(clips.length / PLANS_PAR_LIGNE)}:padding=8:color=gray`;
    executer('ffmpeg', ['-y', '-i', join(dossier, '%04d.png'), '-vf', mosaique, '-frames:v', '1', '-q:v', '3', sortie]);
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}

const [sortie, ...clips] = process.argv.slice(2);
try {
  if (!sortie || clips.length === 0 || /\.mp4$/.test(sortie)) throw new Error('USAGE: node planche_plans.mjs <planche.jpg> <clip.mp4>…');
  assembler(clips, sortie);
  console.log(sortie);
} catch (erreur) {
  terminerEnErreur(erreur);
}
