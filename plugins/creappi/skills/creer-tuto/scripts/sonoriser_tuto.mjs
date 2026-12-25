import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { executer, sonder, terminerEnErreur } from '../../creer-video/scripts/commandes.mjs';

const USAGE = 'node sonoriser_tuto.mjs <images.mp4> <chronologie.json> <sortie.mp4> --musique <fichier> [--voix <fichier>] [--volume-musique 0.7]';
const FREQUENCE = 48_000;
const TAMPON_MAX = 1024 * 1024 * 1024;
const LIMITEUR = 'alimiter=limit=0.5:level=false';
const FONDU_S = 1.2;
const MUSIQUE_SOUS_VOIX = 0.28;

const enveloppe = (t, attaque, chute) => Math.min(1, t / attaque) * Math.exp(-t / chute);

const TIMBRES = {
  clic: { duree: 0.09, gain: 0.3, onde: (t, bruit) => (bruit * 0.5 + Math.sin(2 * Math.PI * 1900 * t) * 0.35) * enveloppe(t, 0.0008, 0.011) },
  touche: { duree: 0.06, gain: 0.12, onde: (t, bruit) => (bruit * 0.6 + Math.sin(2 * Math.PI * 900 * t) * 0.3) * enveloppe(t, 0.001, 0.009) },
  etape: {
    duree: 0.7,
    gain: 0.08,
    onde: (t) => [[660, 0], [990, 0.09]].reduce((somme, [note, retard]) => (t < retard ? somme : somme + cloche(note, t - retard)), 0),
  },
  fin: {
    duree: 1.8,
    gain: 0.08,
    onde: (t) => [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]].reduce((somme, [note, retard]) => (t < retard ? somme : somme + cloche(note, t - retard)), 0),
  },
};

function cloche(note, t) {
  const partiels = [[1, 1], [2.01, 0.6], [3.02, 0.12]];
  return partiels.reduce((somme, [rang, force]) => somme + Math.sin(2 * Math.PI * note * rang * t) * force * enveloppe(t, 0.004, 0.32 / rang), 0);
}

function creerBruit() {
  let graine = 1;
  return () => {
    graine = (graine * 16_807) % 2_147_483_647;
    return (graine / 2_147_483_647) * 2 - 1;
  };
}

function lirePiste(fichier, duree, estBouclee) {
  const boucle = estBouclee ? ['-stream_loop', '-1'] : [];
  const resultat = spawnSync('ffmpeg', ['-v', 'error', ...boucle, '-i', fichier, '-t', `${duree}`, '-f', 'f32le', '-ac', '2', '-ar', `${FREQUENCE}`, '-'], { maxBuffer: TAMPON_MAX });
  if (resultat.status !== 0) throw new Error(`COMMAND_FAILED: ffmpeg ${fichier}\n${resultat.stderr}`);
  const { buffer, byteOffset, byteLength } = Buffer.from(resultat.stdout);
  return new Float32Array(buffer.slice(byteOffset, byteOffset + byteLength));
}

function melanger({ sons, duree, musique, voix, volumeMusique }) {
  const total = Math.ceil(duree * FREQUENCE);
  const mixage = new Float32Array(total * 2);
  const fond = lirePiste(musique, duree, true);
  const parole = voix && lirePiste(voix, duree, false);
  const gain = volumeMusique * (parole ? MUSIQUE_SOUS_VOIX : 1);
  for (let i = 0; i < total; i += 1) {
    const t = i / FREQUENCE;
    const bord = Math.min(1, t / 0.4, (duree - t) / FONDU_S);
    for (const cote of [0, 1]) mixage[i * 2 + cote] = (fond[i * 2 + cote] ?? 0) * gain * bord + (parole?.[i * 2 + cote] ?? 0);
  }
  const bruit = creerBruit();
  for (const { t, son } of sons) poserSon(mixage, TIMBRES[son], t, bruit);
  return mixage;
}

function poserSon(mixage, { duree, gain, onde }, debut, bruit) {
  const depart = Math.round(debut * FREQUENCE);
  for (let i = 0; i < duree * FREQUENCE && (depart + i) * 2 + 1 < mixage.length; i += 1) {
    const valeur = onde(i / FREQUENCE, bruit()) * gain;
    mixage[(depart + i) * 2] += valeur;
    mixage[(depart + i) * 2 + 1] += valeur;
  }
}

function principal() {
  const options = { musique: { type: 'string' }, voix: { type: 'string' }, 'volume-musique': { type: 'string', default: '0.7' } };
  const { values, positionals } = parseArgs({ allowPositionals: true, options });
  const [images, chronologie, sortie] = positionals;
  const volumeMusique = Number(values['volume-musique']);
  if (!sortie || !values.musique || !(volumeMusique > 0)) throw new Error(`USAGE: ${USAGE}`);
  const { sons } = JSON.parse(readFileSync(chronologie, 'utf8'));
  const mixage = melanger({ sons, duree: sonder(images).duree, musique: values.musique, voix: values.voix, volumeMusique });
  const dossier = mkdtempSync(join(tmpdir(), 'son-'));
  try {
    const brut = join(dossier, 'mixage.f32');
    writeFileSync(brut, Buffer.from(mixage.buffer));
    executer('ffmpeg', ['-y', '-i', images, '-f', 'f32le', '-ar', `${FREQUENCE}`, '-ac', '2', '-i', brut, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', LIMITEUR, '-c:a', 'aac', '-b:a', '320k', '-shortest', sortie]);
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
  console.log(sortie);
}

try {
  principal();
} catch (erreur) {
  terminerEnErreur(erreur);
}
