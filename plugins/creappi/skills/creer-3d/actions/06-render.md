# 06 - Render

Get the final images and hand them over.

## Input

`fiche.md` and everything the critics accepted.

## Process

1. Call the `modele-rendu` agent with the paths of `fiche.md`, `modele.py`, `squelette.py`, the motions, the critics' opinions, [contract.md](../references/contract.md) and `scripts/planche.py`.
2. Look at the final contact sheet and at stills taken from the video.
   - Cut edge, dancing grain or image that differs from the accepted draft: return to step 1 with that defect.
3. Copy the final images, the video and the sources to the shared folder, per [contract.md](../references/contract.md).
4. Send the video to the user with what the critics had corrected, what was measured, the defects left and the moments to judge by eye.
   - Still model: send the contact sheet instead.
5. Wait for the user's remarks, and read [retouch](07-retouch.md) when one comes.

## Output

The images in the user's hands and their sources kept for the next motion.
