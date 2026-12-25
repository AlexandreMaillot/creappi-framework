import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { executer, sonder, terminerEnErreur } from './commandes.mjs';
import { decouperPhrase, jugerNarration } from './narration.mjs';

const DEPART = 5;
const CADRE_VIDEO = { largeur: 580, hauteur: 680, centre: 960, haut: 34 };
const voisin = (nom) => fileURLToPath(new URL(nom, import.meta.url));

function ecrirePage(dossier, phrases, duree) {
  const donnees = JSON.stringify({ depart: DEPART, duree, phrases }).replaceAll('<', '\\u003c');
  const page = join(dossier, 'bande.html');
  writeFileSync(page, readFileSync(voisin('bande_rythmo.html'), 'utf8').replace('__DONNEES__', () => donnees));
  return page;
}

function assembler(video, bande, sortie) {
  const { largeur, hauteur, centre, haut } = CADRE_VIDEO;
  const image = `[1:v]scale=${largeur}:${hauteur}:force_original_aspect_ratio=decrease,tpad=start_duration=${DEPART}:start_mode=clone[film]`;
  const pose = `[0:v][film]overlay=${centre}-w/2:${haut}+(${hauteur}-h)/2`;
  executer('ffmpeg', [
    '-y', '-i', bande, '-i', video, '-filter_complex', `${image};${pose}`, '-an',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', sortie,
  ]);
}

function fabriquer(video, narration, sortie) {
  const phrases = JSON.parse(readFileSync(narration, 'utf8')).phrases.map(decouperPhrase);
  const defauts = jugerNarration(phrases);
  if (defauts.length > 0) return { defauts };
  const dossier = mkdtempSync(join(tmpdir(), 'rythmo-'));
  try {
    const bande = join(dossier, 'bande.mp4');
    const page = ecrirePage(dossier, phrases, DEPART + sonder(video).duree);
    executer(process.execPath, [voisin('rendre_plan.mjs'), page, bande, '--format', 'horizontal']);
    assembler(video, bande, sortie);
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
  return { sortie, depart: DEPART, defauts };
}

const [video, narration, sortie] = process.argv.slice(2);
try {
  if (!video || !narration || !sortie) throw new Error('USAGE: node bande_rythmo.mjs <montage.mp4> <narration.json> <bande-rythmo.mp4>');
  const rapport = fabriquer(video, narration, sortie);
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = rapport.defauts.length > 0 ? 1 : 0;
} catch (erreur) {
  terminerEnErreur(erreur);
}
