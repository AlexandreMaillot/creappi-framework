# 05 - Animate

Get each motion fluid, measured and understood.

## Input

`fiche.md` and `squelette.py`.

## Process

1. Call one `modele-animation` agent per motion, all at once, each with its motion and the paths of `fiche.md`, `squelette.py`, [contract.md](../references/contract.md), `scripts/mesurer.py` and `scripts/planche.py`.
2. Call a new `modele-critique-mouvement` agent per motion, with the paths of its images, its `<motion>.json`, `fiche.md` and `scripts/mesurer.py`.
   - Defect given to `animation`: return to step 1 for that motion with `avis-<motion>.md`.
   - Defect given to `squelette`: read [rig](04-rig.md) with that defect.
   - Defect given to `sculpture`: read [sculpt](03-sculpt.md) with that defect.
3. Read [render](06-render.md) once every motion is accepted.

## Output

One draft series per motion, with the verdict `bon`.
