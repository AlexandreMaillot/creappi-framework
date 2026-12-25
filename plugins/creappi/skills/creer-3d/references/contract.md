# Contract between the seven agents

Which files pass from one agent to the next, their exact form, and the rules they all follow.

## Files

| Path in the model's folder | Written by | Holds |
| --- | --- | --- |
| `demande.md` | main session | request, answers, references |
| `fiche.md` | direction | silhouette, palette, camera, light, motions, criteria |
| `modele.py` | sculpture | form and materials, `construire(squelette)` |
| `forme/*.png` | sculpture | four sides, reference angle, open moving parts, black silhouette, contact sheet |
| `avis-forme.md` | critic of the form | first reading, defects, verdict |
| `squelette.py` | rig | `squelette(pose)`, `points(pose)`, `rendre(pose, chemin, qualite)` |
| `extremes/*.png` | rig | extreme poses |
| `anim_<motion>.py` | animation | `pose(t)` of one motion |
| `<motion>.json` | animation | measured points, form below |
| `<motion>/*.png` | animation | draft images and contact sheet |
| `avis-<motion>.md` | critic of the motion | blind reading, measures, defects, verdict |
| `final/` | rendering | final images, contact sheet, video |
| `livraison.md` | rendering | image counts, lengths, anchor, defects left |

Shared folder: the one the project names, else `/mnt/project-files/3d/<slug>/` when `/mnt/project-files/` exists, else `~/Movies/3d/<slug>/`. The environment `env/` stays out of it.

## Rules for every agent

- Do your own task only. Report a defect of another step instead of fixing it quietly.
- Get every image from a script that gives the same images when run again: no clock, no unseeded randomness.
- Make each image a pure function of time: `pose(t)`, then `squelette(pose)`, then the model.
- Keep the Z axis up, the ground at z = 0 and the subject facing -Y, in one unit, with the height of the subject written in the sheet.
- Look at your images before handing over, large and at the real display size. State nothing that was not seen or measured.
- Work small during trials: few samples, reduced image, coarse mesh. Full quality belongs to the rendering.
- Render images in parallel, one process per core.

## `<motion>.json`

```json
{
  "ips": 24, "hauteur": 1.6, "boucle": true, "avance": [0, -2.0, 0], "sol": 0,
  "points": { "bassin": [[0, 0, 0.8], [0, 0, 0.82]], "pied_d": [], "coude_d": [], "main_d": [], "masse": [] },
  "pieds": ["pied_d"], "os": [["coude_d", "main_d"]],
  "impacts": [9], "arme": "masse", "vives": [6], "tenues": []
}
```

| Field | Rule |
| --- | --- |
| `ips` | images per second, at a regular step even when the delivered images have uneven lengths |
| `hauteur` | height of the subject, in the unit of the points |
| `boucle` | true when the last image leads back to the first |
| `avance` | speed of the subject over the ground per second, for a cycle played on the spot |
| `sol` | height of the ground |
| `points` | one 3D position per image for each joint, sole and tip of the prop |
| `pieds` | points of the soles |
| `os` | pairs of points whose distance must not change |
| `impacts` | images where something hits |
| `arme` | point that hits, required with `impacts` |
| `vives` | images of a sudden start made on purpose, each with its reason in the report |
| `tenues` | images frozen on purpose |

## Commands

| Need | Command |
| --- | --- |
| Measure a motion | `env/bin/python mesurer.py <motion>.json` |
| Contact sheet | `env/bin/python planche.py <sheet>.png <real width in pixels> <image>.png <image>.png …` |

The measure covers sliding or sunken feet, jerks, bones that stretch, dead images, the seam of a loop and the speed before an impact. Exit 0: no defect. Exit 2: defects listed. It does not judge weight, silhouette, cloth or beauty.
