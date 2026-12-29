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
   - 3D look: [render-3d.md](../references/render-3d.md), `scripts/calculer_images.py`, `scripts/plan_3d.js`, and the order to stop after one still per shot.
2. 3D look only: show the stills to the user and wait for their agreement.
   - Change asked: return to step 1 with the shot and the user's words.
   - Agreement: call the agent again for the trial of the motion, then the final images.
3. Look at the contact sheet and at the check report of every shot.
   - Shot that does not say its beat without text: return to step 1 with its id and the defect.
   - Defect listed by the check: return to step 1 with its id and the defect.
   - Object laid on its container instead of inside it, floating, or that appears, disappears or changes between two images or two shots: return to step 1 with its id and the defect.
4. Read [edit](05-edit.md).

## Output

`plans/plans.json` and one rendered clip per shot, without defect.
