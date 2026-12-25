# 04 - Rig

Get a model that bends without breaking.

## Input

`fiche.md` and `modele.py`.

## Process

1. Call the `modele-squelette` agent with the paths of `fiche.md`, `modele.py`, [contract.md](../references/contract.md) and `scripts/planche.py`.
   - Defect of a joint named by a critic: add `avis-<motion>.md`.
2. Look at the extreme poses.
   - Broken fold, lost volume or crossed piece: return to step 1 with the image and the defect.
3. Read [animate](05-animate.md).

## Output

`squelette.py`, proved by its extreme poses.
