# Contract between the agents

Which files pass from one agent to the next, and their exact form.

## Files

| Path in the tuto's folder | Written by | Holds |
| --- | --- | --- |
| `brief.md` | main session | request, answers, path on the screen, environment |
| `lecon.json` | `tuto-pedagogue` | title, steps, recap |
| `etapes.md` | `tuto-pedagogue` | the same steps in writing, for whoever prefers to read |
| `tournage.mjs` | `tuto-tournage` | gestures, replayable |
| `prise/prise.json`, `prise/*.jpg` | `filmer_ecran.mjs` | gestures filmed, with their targets and images |
| `montage/reglages.json` | `tuto-montage` | format, brand, zooms, pauses |
| `montage/chronologie.json` | `preparer_montage.mjs` | second of each step, image and sound |
| `montage/tuto.html` | `preparer_montage.mjs` | page to render, never edited by hand |
| `montage/<slug>-<format>.mp4` | `tuto-montage` | final video |
| `spectateur/`, `spectateur.md` | main session | images shown to the viewer, and its answer |

Shared folder: the one the brand sheet names, else `/mnt/project-files/videos/tutos/<slug>/` when `/mnt/project-files/` exists, else `~/Movies/tutos/<slug>/`. The main session copies there everything above except `spectateur/`.

## `lecon.json`

```json
{
  "titre": "Publier un cours",
  "etapes": [{ "id": "ouvrir", "texte": "Ouvrez Programmation", "resultat": "la semaine s'affiche" }],
  "recap": ["Programmation", "Nouvelle séance", "Publier"],
  "mots": { "recap": "En résumé" }
}
```

| Field | Rule |
| --- | --- |
| `titre` | the result, 30 characters at most |
| `etapes[].id` | short, without accent, the same in `tournage.mjs` |
| `etapes[].texte` | one sentence, 45 characters at most, starts with the verb of the gesture; a last step may state the result instead |
| `etapes[].resultat` | what the screen shows when it worked, for the shoot, not displayed |
| `recap` | 3 to 5 lines of 28 characters at most |

## `montage/reglages.json`

```json
{
  "format": "horizontal",
  "charte": { "fond": "#111", "surface": "#222", "texte": "#fff", "accent": "#fc0", "surAccent": "#111", "logo": "/path.svg", "policeTitre": "/path.ttf", "policeTexte": "/path.ttf" },
  "temps": { "ouverture": 3, "finEtape": 0.9 },
  "etapes": { "ouvrir": { "cadre": "entier", "zoom": 1.7, "fin": 1.2 } },
  "gestes": { "ouvrir-01": { "cadre": { "x": 0, "y": 0, "l": 700, "h": 400 }, "tenir": 1, "vitesse": 1 } }
}
```

| Field | Rule |
| --- | --- |
| `format` | `horizontal` for a computer screen, `vertical` for a phone screen |
| `charte` | colours required, logo and fonts as absolute paths |
| `temps` | seconds: `ouverture`, `approche`, `tenir`, `tenirCadre`, `finEtape`, `camera`, `recapLigne`, `recapTenir` |
| `etapes`, `gestes` | optional: without them, the camera frames all the targets of the step, and goes back to the whole screen on an awaited result |
| `cadre` | `"entier"`, or a zone in points of the filmed screen, shown exactly: take in every window that opens during the step, so that none is cut |
| `zoom` | largest zoom of the automatic framing, 1.7 by default |

## Commands

| Need | Command |
| --- | --- |
| Film | `node filmer_ecran.mjs tournage.mjs prise` |
| Build the page to render | `node preparer_montage.mjs <folder of the tuto>` |
| Look at stills | `node <creer-video>/rendre_plan.mjs montage/tuto.html stills.jpg --format horizontal --instants 0.5,4,8` |
| Render without sound | `node <creer-video>/rendre_plan.mjs montage/tuto.html montage/images.mp4 --format horizontal` |
| Add the sound | `node sonoriser_tuto.mjs montage/images.mp4 montage/chronologie.json montage/son.mp4 --musique music.wav` |
| Export | `node <creer-video>/finaliser_video.mjs montage/son.mp4 montage/<slug>-horizontal.mp4` |
| Check | `node <creer-video>/controler_video.mjs <video> --format horizontal --duree-max 90` |
| Images for the viewer | `node images_spectateur.mjs <video> spectateur` |

`<creer-video>` is the folder `scripts/` of the skill `creer-video`. Exit 0: no defect. Exit 1: defects listed. Exit 2: the command failed. `ffmpeg` and Playwright are needed; where `playwright` is not installed globally, set `NODE_PATH` to a folder that has it.
