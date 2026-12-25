# 05 - Understand

Prove that someone who has never seen the screen can do the task after the video.

## Input

The edited video and `lecon.json`.

## Process

1. Run `node scripts/images_spectateur.mjs <video> <folder>/spectateur`.
2. Call a new `tuto-spectateur` agent with the paths of these images, the length of the video and one line on who the viewer is.
3. Save its answer in `spectateur.md`, and compare it with `lecon.json`, step by step.
   - Step retold wrong, forgotten or guessed, that the video does show: read [edit](04-edit.md) with the step and the viewer's words.
   - Step or word missing from the lesson itself: read [lesson](02-lesson.md) with the viewer's words.
   - Third viewing already done: go on to step 4 with the steps still misunderstood.
4. Read [deliver](06-deliver.md).

## Output

`spectateur.md`, with the number of steps understood out of the total.
