import { spawnSync } from 'node:child_process';

const TAMPON_MAX = 64 * 1024 * 1024;

export function executer(programme, parametres) {
  const resultat = spawnSync(programme, parametres, { encoding: 'utf8', maxBuffer: TAMPON_MAX });
  if (resultat.error) throw new Error(`COMMAND_MISSING: ${programme} (${resultat.error.message})`);
  if (resultat.status !== 0) throw new Error(`COMMAND_FAILED: ${programme}\n${resultat.stderr.slice(-2000)}`);
  return `${resultat.stdout}\n${resultat.stderr}`;
}

export function sonder(fichier) {
  const sortie = executer('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', fichier]);
  const { streams, format } = JSON.parse(sortie);
  return {
    video: streams.find((flux) => flux.codec_type === 'video'),
    audio: streams.find((flux) => flux.codec_type === 'audio'),
    duree: Number(format.duration),
  };
}

export function terminerEnErreur(erreur) {
  console.error(erreur.message);
  process.exit(2);
}
