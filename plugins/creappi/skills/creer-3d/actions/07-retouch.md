# 07 - Retouch

Change a model already made by calling only the agents concerned.

## Input

The user's remark and the folder of the model.

## Process

1. Copy the model's folder to `~/3d/<slug>/`, under a new version number.
2. Add the user's words to `demande.md`.
3. Call the critic of the part that the remark touches, `modele-critique-forme` or `modele-critique-mouvement`, to locate the cause.
   - One more motion asked: add it to `fiche.md` and skip the critic.
4. Read the step of the cause, [sculpt](03-sculpt.md), [rig](04-rig.md), [animate](05-animate.md) or [render](06-render.md), then follow the ones after it.

## Output

A new version, with the previous one kept.
