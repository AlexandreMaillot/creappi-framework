# 03 - Correct

Have the pages answer what people look for, then measure again.

## Input

`cadre.md` and the last report, plus the opinion of the critic or the user's correction on a return.

## Process

1. Call the `seo-expert` agent with `cadre.md`, the report, [regles.md](../references/regles.md) and `scripts/mesurer_site.mjs`.
   - Return: name the defects to correct, and leave the rest alone.
2. Measure again with the same options as the first time, into another folder.
   - Defect left, other than a page closed on purpose: send it back to the agent before going on.
3. Run the project's own checks on the pages that changed.
   - Check red: send it back to the agent.
4. Read [judge](04-judge.md).

## Output

The corrected site, `recherches.md`, and a second report.
