# Contract between the agents

Where each file is, and what it holds.

## Folder

The one the project names for its marketing, else `aidd_docs/marketing/` when `aidd_docs/` exists, else `docs/marketing/`.

| Path in the folder | Written by | Holds |
| --- | --- | --- |
| `strategie.md` | the strategy skill | the signs that come back in every post, the tone, what is never said |
| `visuels/signes.md` | the one who draws, main session for the user's preferences | colours, font, recurring objects and their files, how the product's name is signed |
| `visuels/objets/` | the one who draws | one file per object drawn, reusable |
| `visuels/<year>-S<week>-<n>/` | both | one post; `visuels/<date>-<subject>/` outside a week |

The brand sheet is the project's `marque-video.md` or `brand-video.md` when it exists. It wins over `signes.md`, which only adds what it lacks.

## Folder of a post

| File | Written by | Holds |
| --- | --- | --- |
| `demande.md` | main session | network, format, person who sees it, what they must understand, then per picture: exact words, scene, source |
| `sources/` | main session | real screens, photos and figures |
| `page.html` | the one who draws | the pictures, before rendering |
| `1.png`, `2.png`… | `rendre_visuel.mjs` | the pictures to publish, in order |
| `telephone-1.png`… | `rendre_visuel.mjs` | each picture at the width of a phone |
| `ensemble.png` | `rendre_visuel.mjs` | the series side by side, then the first picture as a thumbnail |
| `rapport.json` | `rendre_visuel.mjs` | texts measured and defects |
| `descriptions.md` | the one who draws | one sentence per picture for people who cannot see it |

## Page to render

- One `<section data-image="1">` per picture, numbered from 1, exactly the size of the format, without a scrollbar.
- `data-texte` on each block of words to read. `data-decor` on words that belong to the drawing: neither they nor words drawn as paths are measured, so they are checked by eye at the size of a phone.
- Fonts, pictures and scripts are local files. Nothing moves and nothing depends on the hour or on chance.
- `window.visuel = { pret }` when something loads late, `pret` being a promise.

```sh
node rendre_visuel.mjs <page.html> <folder> --format portrait
```

The command prints the report and exits with 1 when a defect is left, 2 when the page cannot be rendered.
