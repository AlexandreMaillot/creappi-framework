import { executer, sonder, terminerEnErreur } from './commandes.mjs';
import { VOLUME } from './formats.mjs';

const REGLAGE = `loudnorm=I=${VOLUME.cible}:TP=${VOLUME.creteVisee}:LRA=11`;

function mesurerVolume(entree) {
  const sortie = executer('ffmpeg', ['-hide_banner', '-i', entree, '-vn', '-af', `${REGLAGE}:print_format=json`, '-f', 'null', '-']);
  const mesure = JSON.parse(sortie.slice(sortie.lastIndexOf('{'), sortie.lastIndexOf('}') + 1));
  if (!Number.isFinite(Number(mesure.input_i))) throw new Error('AUDIO_SILENT: the sound track is empty');
  return mesure;
}

function composerFiltre(mesure) {
  return [
    REGLAGE,
    `measured_I=${mesure.input_i}`,
    `measured_TP=${mesure.input_tp}`,
    `measured_LRA=${mesure.input_lra}`,
    `measured_thresh=${mesure.input_thresh}`,
    `offset=${mesure.target_offset}`,
    'linear=true',
    'print_format=json',
  ].join(':');
}

function finaliser(entree, sortie) {
  if (!sonder(entree).audio) throw new Error('AUDIO_MISSING: no sound track');
  const journal = executer('ffmpeg', [
    '-y', '-i', entree, '-af', composerFiltre(mesurerVolume(entree)),
    '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-crf', '17', '-maxrate', '16M', '-bufsize', '32M',
    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', sortie,
  ]);
  if (/"normalization_type"\s*:\s*"dynamic"/.test(journal)) {
    console.error('LOUDNESS_DYNAMIC: peaks too high for a plain gain, the level moves with the sound; lower the peaks in the mix');
  }
}

const [entree, sortie] = process.argv.slice(2);
try {
  if (!entree || !sortie) throw new Error('USAGE: node finaliser_video.mjs <montage.mp4> <finale.mp4>');
  finaliser(entree, sortie);
  console.log(sortie);
} catch (erreur) {
  terminerEnErreur(erreur);
}
