# 3D look

How to make a whole video in 3D without waiting for hours or redoing everything.

## Choose

| Look | Worth it for |
| --- | --- |
| Drawn in code | short videos made often, tutorials, real product screens, a tight deadline |
| 3D | making a product known, one hero and its objects, matter and light that sell |

- Keep one look for the whole video. Never place 3D images on a flat drawn set, nor a drawn character in a 3D scene: it reads as pasted.
- Aim at 15 to 20 seconds, one idea, one hero, few objects and an almost empty set. Each second costs images to compute.

## Order of work

1. Reuse the character, materials, light and set the brief points to. Have a missing character or object modelled by a skill that makes 3D models, when one is available.
2. Write only what is new: the acting of this story.
3. Get the user's agreement on the story in words, before any image.
4. Render one still per shot, at final size with trial samples, and get the user's agreement on them.
5. Render the trial of the whole film at reduced width, watch the motion, then correct it.
6. Render the final images, only the ones that are missing or that changed.

## Where to render

- Prefer the user's computer when it has a graphics chip. For scale, one full vertical image took 7 to 13 seconds on a recent laptop with one, and 4 minutes on a four-core server without.
- Ask for the user's agreement before installing Blender on their computer, before starting a long computation there, and again when they are using it for something else.
- Ask them to close emulators and heavy programs first: a scene can take more than 10 GB of memory, and a full memory makes each image several times longer.
- Measure three images, then tell the user the expected time before the full render.
- Install in the video's folder: `python3 -m venv env && env/bin/pip install bpy numpy pillow`.

## The film file

`plans/scene/film.py` builds the scene once when it is read, then poses it for any image. `calculer_images.py` does the rest.

| Name | Role |
| --- | --- |
| `IMAGES_PAR_SECONDE` | 12 for a hand-made feel, 24 or 30 for smooth motion |
| `NOMBRE_IMAGES`, `LARGEUR`, `HAUTEUR` | length and final size of the film |
| `poser(image)` | sets camera, light, characters and objects for that image, whatever image came before |
| `signature(image)`, optional | same value for two images that show exactly the same thing: it is computed once |
| `zone(image)`, optional | `(reference image, (left, top, right, bottom))` in final pixels: only that part is computed and pasted on the reference |

- Set in the scene, once: denoising, few light bounces, a neutral view transform that keeps brand colours.
- Build every motion from key values read by image number: no clock, no unseeded randomness, no physics that depends on the image before.
- Use `zone` only when camera, light and set stay still. The part must hold the moving thing in both images, its shadow and its reflections included, with a margin: what leaves it is cut.
- Keep a held pose short, or move something small in it: a frozen 3D image looks like a bug.

## Shot pages

Each shot stays an HTML page of [contract.md](contract.md): a `canvas` that shows the computed images, and the texts above it in HTML, which stay sharp and measured. Letters modelled in 3D are hard to read.

```html
<canvas width="1080" height="1920"></canvas>
<p data-texte>Votre place vous attend.</p>
<script src="images/carte.js"></script>
<script src="plan_3d.js"></script>
<script>monterPlan3d({ debut: 0, nombre: 36, dessinerTextes: (ms) => {} });</script>
```

`debut` and `nombre` count images of the film. Copy `plan_3d.js` next to the pages.

## Commands

| Need | Command |
| --- | --- |
| One still per shot | `env/bin/python calculer_images.py plans/scene/film.py plans/images --images 0,40,95` |
| Trial of the motion | same, with `--largeur 540` |
| Final images | same, with `--echantillons 64` |
| One shot corrected | same, with `--images 36-71 --refaire` |

- Trials use 24 samples, the default. Keep 64 for the final images.
- Each width and number of samples has its own folder. The command skips the images already there, so an interrupted render goes on where it stopped.
- The command cannot see that the scene changed: add `--refaire` with the images of the shot corrected. When a reference image changes, redo the images pasted on it too.
- `carte.js` shows the last quality computed. A `manquantes` above 0 in the result means held images: never deliver it.
- `--appareil gpu` stops when no graphics chip is found, instead of computing for hours without one.

## Look before delivering

- Watch the motion, not only stills: noise that flickers from one image to the next, an edge around a pasted part. Raise the samples of the shot concerned, or compute its images whole.
- Thin stripes on a plain wall come from the fine relief of its material, not from the samples. Put no fine relief on a large surface seen from the front.
- Fix the shot at fault, never the whole video.
