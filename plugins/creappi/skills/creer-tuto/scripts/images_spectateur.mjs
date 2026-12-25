import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { executer, sonder, terminerEnErreur } from '../../creer-video/scripts/commandes.mjs';

const USAGE = 'node images_spectateur.mjs <video.mp4> <dossier> [secondes entre deux images]';
const LARGEUR = 1000;
const HAUTEUR = 1000;
const INTERVALLE_DEFAUT = 1.5;

function extraire(video, dossier, intervalle) {
  mkdirSync(dossier, { recursive: true });
  readdirSync(dossier).filter((nom) => /^vue-[\d.]+s\.jpg$/.test(nom)).forEach((nom) => rmSync(join(dossier, nom)));
  const { duree } = sonder(video);
  const images = [];
  for (let instant = intervalle / 2; instant < duree; instant += intervalle) {
    const image = join(dossier, `vue-${instant.toFixed(1).padStart(5, '0')}s.jpg`);
    const taille = `scale=${LARGEUR}:${HAUTEUR}:force_original_aspect_ratio=decrease:force_divisible_by=2`;
    executer('ffmpeg', ['-y', '-ss', `${instant}`, '-i', video, '-frames:v', '1', '-vf', taille, '-q:v', '3', image]);
    images.push(image);
  }
  return images;
}

const [video, dossier, intervalle = INTERVALLE_DEFAUT] = process.argv.slice(2);
try {
  if (!video || !dossier || !(Number(intervalle) > 0)) throw new Error(`USAGE: ${USAGE}`);
  console.log(extraire(video, dossier, Number(intervalle)).join('\n'));
} catch (erreur) {
  terminerEnErreur(erreur);
}
