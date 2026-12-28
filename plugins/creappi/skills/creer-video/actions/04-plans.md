# 04 - Plans

Get the animated shots, checked one by one.

## Input

`brief.md` and `concept.md`.

## Process

1. Call the `video-plans` agent with these paths.
   - `brief.md` and `concept.md`.
   - [contract.md](../references/contract.md), [formats.md](../references/formats.md), [look.md](../references/look.md) and the project's brand sheet.
   - `scripts/rendre_plan.mjs` and `scripts/planche_plans.mjs`.
   - The folder `plans/` to write.
2. Look at the contact sheet and at the check report of every shot.
   - Shot that does not say its beat without text: return to step 1 with its id and the defect.
   - Defect listed by the check: return to step 1 with its id and the defect.
   - Object laid on its container instead of inside it, floating, or that appears, disappears or changes between two images or two shots: return to step 1 with its id and the defect.
3. Read [edit](05-edit.md).

## Output

`plans/plans.json` and one rendered clip per shot, without defect.
