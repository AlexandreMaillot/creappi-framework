# 05 - Challenge

Have the strategy attacked by someone who did not see it being made.

## Input

The strategy, the product sheet, the conversations and the facts.

## Process

1. Move the previous opinion into the archives, when there is one, so that the new critic does not read it.
2. Call a new `marketing-critique` agent with these files and the path of the opinion in [contrat.md](../references/contrat.md).
3. Read the opinion.
   - Verdict to redo, first or second pass: return to [decide](04-decide.md) with the opinion.
   - Verdict to redo, third pass: keep the remaining defects for the user.
   - Defect that only the user can settle: keep it as a question for the user.
4. Read [deliver](06-deliver.md).

## Output

The opinion, and the defects left if any.
