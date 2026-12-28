# 05 - Edit

Get the final video and hand it over.

## Input

`brief.md`, `concept.md`, the folder `plans/`, and the folder `voix/` when a voice was recorded.

## Process

1. Call the `video-montage` agent with these paths.
   - `brief.md`, `concept.md` and `plans/plans.json`.
   - `voix/` and its `narration.json`, when they exist.
   - [contract.md](../references/contract.md), [formats.md](../references/formats.md) and [sound.md](../references/sound.md).
   - `scripts/planche_plans.mjs`, `scripts/finaliser_video.mjs` and `scripts/controler_video.mjs`.
   - The folder `montage/` to write.
2. Run `scripts/controler_video.mjs` on the final video, look at both contact sheets and read `montage/son/sources.md`.
   - Sound without source or without permitted licence: return to step 1 with its file.
   - Defect of the edit: return to step 1 with the second and the defect.
   - Shot to redo: read [plans](04-plans.md) with its id and the defect.
3. Copy the final video and its sources to the shared folder, per [contract.md](../references/contract.md).
   - Voice in the video: export it with and without the voice, from the same images.
4. Send the video itself to the user, with a caption per network with the credits that a sound requires, what was checked, what was assumed and the moments to judge by ear.
5. Wait for the user's remarks, and read [retouch](07-retouch.md) when one comes.
   - Voice asked in the brief and not recorded yet: read [voice](06-voice.md) at once.

## Output

The video in the user's hands and its sources kept for the next one.
