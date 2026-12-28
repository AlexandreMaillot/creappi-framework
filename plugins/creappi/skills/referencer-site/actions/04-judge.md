# 04 - Judge

Have the site read by someone who did not correct it.

## Input

The served site, `cadre.md`, `recherches.md` and the second report.

## Process

1. Call a new `seo-critique` agent with them, [regles.md](../references/regles.md) and `scripts/mesurer_site.mjs`.
2. Read its verdict.
   - To correct, first or second time: return to [correct](03-correct.md) with its lines.
   - To correct, third time: keep the site with its defects named.
3. Read [deliver](05-deliver.md).

## Output

A verdict on the site.
