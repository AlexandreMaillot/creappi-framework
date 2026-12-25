# 04 - Edit

Get the video, with its zooms, cues, sentences and sound.

## Input

`brief.md`, `lecon.json` and `prise/`.

## Process

1. Call the `tuto-montage` agent with these paths.
   - `brief.md`, `lecon.json`, `prise/` and the project's brand sheet.
   - [practices.md](../references/practices.md) and [contract.md](../references/contract.md).
   - The folder `scripts/` of this skill, and the folder `scripts/` of the skill `creer-video` beside it.
   - The folder `montage/` to write.
   - The recorded voice, when the brief has one.
2. Read the report of the check, and look at one still per gesture.
   - Target hidden, cut or outside the frame: return to step 1 with the second and the defect.
   - Gesture missing or wrong in the images: read [shoot](03-shoot.md) with its id.
3. Read [understand](05-understand.md).

## Output

`montage/<slug>-<format>.mp4`, without defect in the check.
