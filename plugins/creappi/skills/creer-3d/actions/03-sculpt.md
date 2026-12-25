# 03 - Sculpt

Get a form that is recognised at a glance.

## Input

`fiche.md`.

## Process

1. Call the `modele-sculpture` agent with the paths of `fiche.md`, [contract.md](../references/contract.md) and `scripts/planche.py`.
2. Call a new `modele-critique-forme` agent with the paths of `forme/`, `fiche.md` and the references.
   - Verdict `à reprendre`: return to step 1 with `avis-forme.md`.
3. Show the user the image from the reference angle, without waiting for an answer.
4. Read [rig](04-rig.md).
   - Still model: read [render](06-render.md) instead.

## Output

`modele.py` and its images, accepted by a critic.
