# 03 - Shoot

Get the real screens, gesture by gesture.

## Input

`brief.md` and `lecon.json`.

## Process

1. Start the test environment named in `brief.md`, and check that the first screen opens.
   - Project without a test environment: tell the user what is missing, and wait.
2. Call the `tuto-tournage` agent with these paths.
   - `brief.md` and `lecon.json`.
   - [filming.md](../references/filming.md) and [contract.md](../references/contract.md).
   - `scripts/filmer_ecran.mjs`.
   - The file `tournage.mjs` and the folder `prise/` to write.
3. Look at the last image of every gesture.
   - Real person, test banner, error, empty list or broken text: return to step 2 with the gesture and the defect.
   - Step that the screen does not allow: read [lesson](02-lesson.md) with its id and what the screen shows.
4. Read [edit](04-edit.md).

## Output

`tournage.mjs`, which can be played again, and `prise/prise.json` with at least one gesture per step.
