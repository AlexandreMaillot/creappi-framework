# 06 - Voice

Let the user record their own voice in time with the images.

## Input

The edited video without any voice, and the narration written in `concept.md`.

## Process

1. Write `voix/narration.json` per [contract.md](../references/contract.md), with the seconds of the edited video.
2. Run `scripts/bande_rythmo.mjs`, and shorten or move a phrase that it reports as too fast.
3. Send the user the rhythm band: a silent video where each word touches a red mark at the moment to say it.
   - Ask for a calm room, one file for the whole band or one per phrase, headphones on.
4. Wait for the recordings, and put them in `voix/` unchanged.
5. Measure each take of each phrase: length in its window, noise, clipping, liveliness of level and pitch.
   - Several takes of one phrase: keep the best one, and list the others with their file so that the user can swap one phrase alone.
   - Phrase without a good take: ask for that phrase only.
6. Read [edit](05-edit.md), which places each phrase on its seconds.

## Output

The recordings and the seconds of each phrase, ready for the edit.
