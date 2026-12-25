# 03 - Week

Get the coming week ready.

## Input

The rhythm file, the last two weeks shown to the user, whether over or not, and the permissions file.

## Process

1. Read the state in the rhythm file.
   - Paused or stopped: do nothing, then stop.
2. Look in the publishing tool for texts that failed to go out, and for texts marked `programmé` it does not hold.
   - Text found: put it back to `proposé` with that reason, so that the user sees it.
3. Bring the follow-up up to date with the state of each text of the last two weeks shown.
   - Neither week got a single answer: read [adjust](06-adjust.md) to pause, and leave the texts as they are.
4. Read the file of the coming week.
   - No file: go on.
   - Some texts still `proposé`: hand them to the skill the host lists for the posts of the week, to deliver only, then go to step 7.
   - Every text settled: show nothing, then stop.
5. Look at the texts of the last two weeks still `proposé`.
   - Text still true: put it first in the coming week, in the place of a new one, then mark the old one as `reporté` and take it out of the old week's count.
   - Text tied to a date gone by: mark it as `refusé`, with that reason.
6. Hand the coming week, with the texts carried over, to that same skill.
7. Write one line per kind of text in the follow-up, from the user's answer.
   - Text without an answer: count it under `Sans réponse`, until it is answered or carried over.
   - Kind sent alone that the user corrected, withdrew or refused: remove it from the permissions file, and say so.
8. Read [extend](05-extend.md), when four weeks were answered since the start or since the last proposal to extend.
   - A text shown still waits for an answer: leave the proposal for the next run, so that one "yes" never answers two questions.

## Output

The coming week shown to the user, and the follow-up up to date.
