# 03 - Write

Have the texts written from the material.

## Input

The list of posts with their material, plus the review, the visual that cannot be made or the user's correction on a return.

## Process

1. Call the `marketing-redaction` agent with the product sheet, the strategy, the facts, the material file, the last four weeks, [ecrire.md](../references/ecrire.md), [reseaux.md](../references/reseaux.md), the template [semaine.md](../assets/semaine.md) and the path of the week in [contrat.md](../references/contrat.md).
   - Return: name the texts to correct, and leave the others alone.
2. Check that each text of the list is there, with its material and the description of its visual.
3. Read [review](04-review.md).

## Output

The week file, one section per text.
