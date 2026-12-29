# Contract between the three agents

Which files pass from one agent to the next, and their exact form.

## Files

| Path in the video's folder | Written by | Holds |
| --- | --- | --- |
| `brief.md` | main session | request, answers, facts, format, brand |
| `concept.md` | concept | script, beat by beat, with seconds and exact texts |
| `plans/plans.json` | shots | the shot list below |
| `plans/<id>.html` | shots | source of one shot |
| `plans/dessins/` | shots | characters, sets and props, one file each |
| `plans/scene/film.py` | shots | 3D look: the scene and its acting, per [render-3d.md](render-3d.md) |
| `plans/images/` | `calculer_images.py` | 3D look: computed images and `carte.js`, which says which one to show |
| `plans/<id>.mp4` | shots | rendered shot, silent |
| `plans/<id>.mp4.json` | `rendre_plan.mjs` | length, measured texts, defects |
| `plans/polices/` | shots | fonts used by the shots |
| `plans/planche.jpg` | `planche_plans.mjs` | three stills per shot, in order |
| `voix/narration.json` | main session | phrases to record, with their seconds |
| `voix/bande-rythmo.mp4` | `bande_rythmo.mjs` | silent guide to record the voice |
| `voix/*` | the user | recordings, left unchanged |
| `montage/monter.*` | edit | script that joins the shots and mixes the sound |
| `montage/son/` | edit | music and effects |
| `montage/son/sources.md` | edit | source and licence of each sound, per [sound.md](sound.md) |
| `montage/<slug>-<format>.mp4` | edit | final video |

Shared folder: the one the brand sheet names, else `/mnt/project-files/videos/<slug>/` when `/mnt/project-files/` exists, else `~/Movies/<slug>/`. The main session copies there everything above except the rendered shots. In 3D, it copies the final images too: computing them again would take long.

## A shot page

| Point | Form |
| --- | --- |
| Entry | `window.plan = { duree, dessiner(ms), pret }` |
| `duree` | length in milliseconds, handles included |
| `dessiner(ms)` | draws the whole frame for that instant, in any order of calls |
| `pret` | optional promise, resolved once images and fonts are loaded |
| Size | the page fills exactly the width and height of the format |
| Files | local paths only, fonts included |
| Critical text | attribute `data-texte` on the HTML element that holds the whole sentence, drawn at its place from the first readable image |

A text inside a product screen or a set is decor: no `data-texte`, and the story must hold without it.

Reading time is measured inside one clip. A critical text appears and ends in the same shot: when it needs longer than the action, the shot holds, or the text is split.

## `plans.json`

```json
{
  "format": "vertical",
  "images_par_seconde": 30,
  "plans": [
    {
      "id": "01-accroche",
      "action": "Léa rate le dernier créneau",
      "cadre": "gros plan, caméra fixe",
      "clip": "01-accroche.mp4",
      "duree": 2.7,
      "poignees": { "debut": 0, "fin": 0.2 },
      "vers_suivant": "coupe franche sur le geste de la main",
      "reperes": [{ "a": 0.4, "geste": "le téléphone tombe", "son": "choc mat" }]
    }
  ]
}
```

| Field | Rule |
| --- | --- |
| `duree` | seconds, handles included, equal to the clip |
| `poignees` | seconds of extra motion, 0 to 0.4, dropped on a straight cut and used only by a crossing transition |
| `reperes.a` | seconds from the start of the clip, outside the handles; the sound may ring over the next shot |

## `voix/narration.json`

```json
{ "phrases": [{ "debut": 0.3, "fin": 2.9, "texte": "Et si tout tenait dans une app ?" }] }
```

Seconds of the edited video. A comma or a full stop makes a short pause. `mot:3` after a word sets its number of syllables when the count is wrong.

## Commands

| Need | Command |
| --- | --- |
| Look at stills | `node rendre_plan.mjs <id>.html <id>.jpg --format vertical --instants 0,0.6,1.2` |
| Render a shot | `node rendre_plan.mjs <id>.html <id>.mp4 --format vertical` |
| Compute 3D images | `env/bin/python calculer_images.py plans/scene/film.py plans/images`, options in [render-3d.md](render-3d.md) |
| Contact sheet of the shots | `node planche_plans.mjs planche.jpg <clip>.mp4 <clip>.mp4 …` |
| Rhythm band | `node bande_rythmo.mjs <montage>.mp4 narration.json bande-rythmo.mp4` |
| Export | `node finaliser_video.mjs <montage>.mp4 <finale>.mp4` |
| Check | `node controler_video.mjs <finale>.mp4 --format vertical --duree-max 30` |

`--format` takes a name of [formats.md](formats.md). The checks do not judge sync, cuts, loop or beauty: look and say what was not judged.

Exit 0: no defect. Exit 1: defects listed in `defauts`. Exit 2: the command failed. `ffmpeg` and Playwright are needed; where `playwright` is not installed globally, set `NODE_PATH` to a folder that has it.
