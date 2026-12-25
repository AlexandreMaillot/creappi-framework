# 03 - Concept

Get one strong idea and its timed script.

## Input

`brief.md`.

## Process

1. Call the `video-concept` agent with the path of `brief.md` and the path to write, `concept.md` in the same folder.
2. Read `concept.md` against the brief.
   - Hook that needs sound or a long sentence to be understood: return to step 1 with that defect.
   - Fact, price or feature absent from the brief: return to step 1 with that defect.
   - More than one message: return to step 1 with that defect.
3. Tell the user the idea in two sentences, without waiting for an answer.
4. Read [plans](04-plans.md).

## Output

`concept.md`, true to the brief.
