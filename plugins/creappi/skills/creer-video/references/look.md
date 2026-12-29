# Look

Which light effects a video deserves, and how to draw them.

## Choose

Pick at most three for a video, for a reason written in the brief. None is a valid choice: a bright, simple scene gains little.

| Effect | Worth it for | Skip it for |
| --- | --- | --- |
| Colour grading | every story with several sets: one palette per place or emotion | a single flat background, a filmed product screen |
| Bloom | lamps, neon, a lit screen in the dark, a reveal, a logo | daylight, a pale set |
| Light rays | evening, spotlights, sun through a window, a proud moment | a dialogue in close-up |
| Reflection | wet or polished floor, phone or product on a table, final logo | matt ground, busy ground |
| Repetition of one object | crowd, confetti, dust, rain, a wall of phones | two or three objects, which deserve their own drawing |
| Real textures and materials | a video whose whole look is 3D | a flat drawn style: it would mix two styles |

Real textures, true reflections and light through fog need a 3D scene, so a video wholly in 3D per [render-3d.md](render-3d.md). Never place a 3D image in a drawn shot, and never imitate a photo of a material on a flat drawing.

## Draw

These recipes are for the drawn look. In 3D, light, reflections and repetition belong to the scene.

Each effect stays a pure function of time and lives in `plans/dessins/`, one file for the whole video, so every shot shares the same light.

| Effect | Recipe |
| --- | --- |
| Colour grading | SVG `feComponentTransfer` table per channel on the set layer: colder shadows, warmer lights, slightly more contrast |
| Bloom | draw the light sources alone, as simple shapes; blur them twice, narrow then wide; add with `mix-blend-mode: screen` |
| Light rays | soft gradients that fade to nothing from the source, `screen`, a slow sway of a few pixels |
| Reflection | the same layers flipped under the ground line, blurred, below half opacity, faded by a mask over a short height |
| Repetition | one drawing repeated with a seeded offset, size, speed and phase per copy |

- Never build bloom from the bright pixels of a whole layer: a pale wash over the set makes the entire image glow.
- Grade the set only. Faces, critical texts, brand colours, the mascot and real product screens keep their exact colours.
- Put light behind the characters and behind the texts.
- Fix a wide group around a layer that the camera moves, and filter the group: the effect must not slide with the camera.
- Compare the still with and without the effects, at phone size. Remove an effect that nobody would miss, or that makes the subject harder to read.
- Effects make a shot about three times longer to render: judge them on stills first.
