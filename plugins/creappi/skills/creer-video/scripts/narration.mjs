import { SYLLABES_PAR_SECONDE_MAX } from './formats.mjs';

const PAUSES = { ',': 0.5, ';': 0.8, ':': 0.8, '.': 1.2, '!': 1.2, '?': 1.2, '…': 1.5 };
const VOYELLES = /[aeiouyàâäéèêëîïôöùûüœæ]+/g;
const FINALE_MUETTE = /[^aeiouyàâäéèêëîïôöùûüœæ](?:e|es|(?<!m)ent)$/;

export function compterSyllabes(mot) {
  const lettres = mot.toLowerCase().replace(/[^\p{L}]/gu, '');
  const groupes = lettres.match(VOYELLES)?.length ?? 1;
  return Math.max(1, FINALE_MUETTE.test(lettres) ? groupes - 1 : groupes);
}

export function decouperPhrase({ debut, fin, texte }) {
  const morceaux = texte.replace(/\s+([?!:;])/g, '\u00a0$1').split(' ').filter(Boolean).map((morceau) => {
    const [, mot, impose] = morceau.match(/^(.+?)(?::(\d+))?$/);
    return { mot, syllabes: impose ? Number(impose) : compterSyllabes(mot), pause: PAUSES[mot.at(-1)] ?? 0 };
  });
  morceaux.at(-1).pause = 0;
  const parts = morceaux.reduce((total, { syllabes, pause }) => total + syllabes + pause, 0);
  const uneSyllabe = (fin - debut) / parts;
  let instant = debut;
  const mots = morceaux.map(({ mot, syllabes, pause }) => {
    const place = { mot, debut: instant, fin: instant + syllabes * uneSyllabe };
    instant = place.fin + pause * uneSyllabe;
    return place;
  });
  return { debut, fin, texte: morceaux.map(({ mot }) => mot).join(' '), mots, debit: 1 / uneSyllabe };
}

export function jugerNarration(phrases) {
  return phrases.flatMap(({ debut, fin, texte, debit }, i) => {
    const defauts = [];
    if (!(fin > debut)) defauts.push('fin avant le début');
    if (i > 0 && debut < phrases[i - 1].fin) defauts.push('commence avant la fin de la précédente');
    if (debit > SYLLABES_PAR_SECONDE_MAX) defauts.push(`${debit.toFixed(1)} syllabes/s, maximum ${SYLLABES_PAR_SECONDE_MAX}`);
    return defauts.map((defaut) => `« ${texte} » : ${defaut}`);
  });
}
