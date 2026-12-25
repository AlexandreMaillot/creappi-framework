# 03 - Judge

Have the pictures seen by someone who did not draw them.

## Input

The pictures and `demande.md` of each post.

## Process

1. Call a new `visuel-critique` agent with the folders, the signs, [composer.md](../references/composer.md) and the pictures of the last four weeks.
2. Read its verdict for each post.
   - To correct, first or second time: return to [draw](02-draw.md) with its lines.
   - To correct, third time: keep the post with its defects named.
3. Read [deliver](04-deliver.md).

## Output

A verdict per post.
