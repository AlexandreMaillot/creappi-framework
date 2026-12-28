import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const LIGHTHOUSE = 'lighthouse@13.9.1';
const PAGESPEED = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const CATEGORIES = ['performance', 'seo'];
const DELAI_MS = 180_000;
const SORTIE_MAX_OCTETS = 64 * 1024 * 1024;
const NOTE_PARFAITE = 0.9;
const MOTIF_MAX = 200;
const MESURES = {
  affichage_principal_ms: 'largest-contentful-paint',
  decalage: 'cumulative-layout-shift',
  blocage_ms: 'total-blocking-time',
};

/** Lighthouse et PageSpeed rendent le même rapport : une seule lecture. */
export function lireRapport({ categories, audits }) {
  const notes = Object.fromEntries(Object.entries(categories).map(([nom, { score }]) => [nom, score === null ? null : Math.round(score * 100)]));
  const mesures = Object.fromEntries(Object.entries(MESURES).map(([nom, cle]) => [nom, audits[cle]?.numericValue ?? null]));
  const rates = (categories.seo?.auditRefs ?? [])
    .map(({ id }) => audits[id])
    .filter(({ score, scoreDisplayMode }) => scoreDisplayMode === 'binary' && score !== null && score < NOTE_PARFAITE)
    .map(({ id, title }) => ({ id, titre: title }));
  return { notes, mesures, rates };
}

export async function lancerLighthouse(adresse, navigateur) {
  const { stdout } = await promisify(execFile)(
    'npx',
    [
      '--yes', LIGHTHOUSE, adresse,
      `--only-categories=${CATEGORIES.join(',')}`,
      '--output=json', '--quiet', '--no-enable-error-reporting',
      '--chrome-flags=--headless --no-sandbox',
    ],
    { env: { ...process.env, CHROME_PATH: navigateur }, timeout: DELAI_MS, maxBuffer: SORTIE_MAX_OCTETS },
  );
  return lireRapport(JSON.parse(stdout));
}

function lireMotif(texte) {
  try {
    return JSON.parse(texte).error.message;
  } catch {
    return texte.slice(0, MOTIF_MAX);
  }
}

const estLocale = (adresse) => /^(localhost|127\.|\[::1\])/.test(new URL(adresse).hostname);

/** Google visite la page lui-même : elle doit être en ligne. */
export async function demanderPageSpeed(adresse, { cle, telephone = true, appeler = fetch }) {
  if (estLocale(adresse)) throw new Error('PAGESPEED_LOCAL_ADDRESS: Google cannot reach this machine');
  const demande = new URL(PAGESPEED);
  demande.searchParams.set('url', adresse);
  demande.searchParams.set('strategy', telephone ? 'mobile' : 'desktop');
  CATEGORIES.forEach((categorie) => demande.searchParams.append('category', categorie));
  const reponse = await appeler(demande, {
    headers: cle ? { 'X-Goog-Api-Key': cle } : {},
    signal: AbortSignal.timeout(DELAI_MS),
  });
  const texte = await reponse.text();
  if (!reponse.ok) throw new Error(`PAGESPEED_${reponse.status}: ${lireMotif(texte)}`);
  return lireRapport(JSON.parse(texte).lighthouseResult);
}
