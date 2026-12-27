# 02 - Draw

Have the pictures drawn, rendered and measured.

## Input

The folders of the posts, plus the opinion of the critic or the user's correction on a return.

## Process

1. Call the `visuel-dessin` agent with the folders, the brand sheet, the signs, the objects already drawn, [contract.md](../references/contract.md), [formats.md](../references/formats.md), [composer.md](../references/composer.md) and `scripts/rendre_visuel.mjs`.
   - Several posts: call it once for all of them, so that they look alike.
   - Return: name the pictures to correct, and leave the others alone.
2. Read `rapport.json` in each folder.
   - Defect left: send it back to the agent before going on.
3. Read [judge](03-judge.md).

## Output

In each folder, the pictures, their page, their description and a report without defect.
