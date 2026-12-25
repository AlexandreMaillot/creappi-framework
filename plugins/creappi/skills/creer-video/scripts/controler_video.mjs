import { parseArgs } from 'node:util';
import { executer, sonder, terminerEnErreur } from './commandes.mjs';
import { IMAGES_PAR_SECONDE, VOLUME, lireFormat } from './formats.mjs';

const USAGE = 'node controler_video.mjs <video.mp4> --format vertical|tiktok|reels|horizontal --duree-max <s>';
const VIGNETTES_ACCROCHE = 12;
const DUREE_ACCROCHE = 3;
const VIGNETTES_ENSEMBLE = 24;

function relever(texte, motif) {
  return [...texte.matchAll(motif)].map((resultat) => Number(resultat[1]));
}

function analyser(video, avecSon) {
  const image = 'blackdetect=d=0.2:pix_th=0.02,freezedetect=n=-60dB:d=2.5';
  const son = avecSon ? ['-af', 'ebur128=peak=true,silencedetect=n=-50dB:d=1.5'] : [];
  const sortie = executer('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-vf', image, ...son, '-f', 'null', '-']);
  const bilan = sortie.slice(sortie.lastIndexOf('Integrated loudness'));
  return {
    noirs: relever(sortie, /black_start:([\d.]+)/g),
    figees: relever(sortie, /freeze_start: ([\d.]+)/g),
    silences: relever(sortie, /silence_start: (-?[\d.]+)/g),
    volume: relever(bilan, /I:\s+(-?[\d.]+) LUFS/g)[0],
    crete: relever(bilan, /Peak:\s+(-?[\d.]+) dBFS/g)[0],
  };
}

function jugerImage({ video, duree }, format, dureeMax) {
  const defauts = [];
  const [images, secondes] = video.r_frame_rate.split('/').map(Number);
  if (video.width !== format.largeur || video.height !== format.hauteur) defauts.push(`taille ${video.width}x${video.height}`);
  if (video.codec_name !== 'h264' || video.pix_fmt !== 'yuv420p') defauts.push(`codage ${video.codec_name} ${video.pix_fmt}`);
  if (images / secondes < IMAGES_PAR_SECONDE) defauts.push(`${images / secondes} images par seconde`);
  if (duree > dureeMax + 0.1) defauts.push(`durée ${duree.toFixed(1)} s, maximum ${dureeMax}`);
  return defauts;
}

function jugerAnalyse({ noirs, figees, silences, volume, crete }) {
  const defauts = [];
  const dire = (instants) => instants.map((instant) => `${instant.toFixed(1)} s`).join(', ');
  if (noirs.length > 0) defauts.push(`image noire à ${dire(noirs)}`);
  if (figees.length > 0) defauts.push(`image figée à ${dire(figees)}`);
  if (silences.length > 0) defauts.push(`silence à ${dire(silences)}`);
  if (volume === undefined) defauts.push('aucun son');
  else if (Math.abs(volume - VOLUME.cible) > VOLUME.ecart) defauts.push(`volume ${volume} LUFS, visé ${VOLUME.cible}`);
  if (crete > VOLUME.creteMax) defauts.push(`crête ${crete} dBTP, maximum ${VOLUME.creteMax}`);
  return defauts;
}

function dessinerPlanche(video, sortie, { duree, nombre, format }) {
  const zones = format.zones.map((z) => `drawbox=${z.gauche}:${z.haut}:${z.droite - z.gauche}:${z.bas - z.haut}:red@0.6:4`);
  const vignettes = `fps=${nombre / duree},scale=300:-2,tile=6x${Math.ceil(nombre / 6)}:padding=6:color=gray`;
  executer('ffmpeg', ['-y', '-t', `${duree}`, '-i', video, '-vf', [...zones, vignettes].join(','), '-frames:v', '1', '-q:v', '3', sortie]);
}

function controler(video, nomFormat, dureeMax) {
  const format = lireFormat(nomFormat);
  const infos = sonder(video);
  const analyse = analyser(video, Boolean(infos.audio));
  const planches = [`${video}.accroche.jpg`, `${video}.ensemble.jpg`];
  dessinerPlanche(video, planches[0], { duree: Math.min(DUREE_ACCROCHE, infos.duree), nombre: VIGNETTES_ACCROCHE, format });
  dessinerPlanche(video, planches[1], { duree: infos.duree, nombre: VIGNETTES_ENSEMBLE, format });
  const defauts = [...jugerImage(infos, format, dureeMax), ...jugerAnalyse(analyse)];
  return { video, duree: infos.duree, ...analyse, planches, defauts };
}

try {
  const options = { format: { type: 'string', default: 'vertical' }, 'duree-max': { type: 'string', default: '60' } };
  const { values, positionals } = parseArgs({ allowPositionals: true, options });
  if (positionals.length !== 1) throw new Error(`USAGE: ${USAGE}`);
  const rapport = controler(positionals[0], values.format, Number(values['duree-max']));
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = rapport.defauts.length > 0 ? 1 : 0;
} catch (erreur) {
  terminerEnErreur(erreur);
}
