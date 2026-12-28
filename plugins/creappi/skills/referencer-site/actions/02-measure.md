# 02 - Measure

Know the state of the site by a measure that can be repeated.

## Input

`cadre.md`, and the site served locally or online.

## Process

1. Serve the site as its host does, headers and redirections included.
2. Run `node scripts/mesurer_site.mjs <address> --adresse <final address> --prive <path> --lighthouse /,<path> --sortie <folder>`, with one `--prive` per private page.
   - Site online: add `--pagespeed /,<path>` to ask Google itself.
   - Key missing or refused: follow [cle-google.md](../references/cle-google.md), go on with Lighthouse, and say that Google was not asked.
   - Playwright missing: ask the user before installing it.
3. Keep this first report as `avant`: it is the comparison of the delivery.
4. Read [correct](03-correct.md).

## Output

`rapport.md` and `rapport.json` of the site before any correction.
