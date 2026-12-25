# 04 - Decide

Make the choices: target, place, goal and trials.

## Input

The product sheet, the conversations and the facts, plus the critic's opinion or the user's correction on a return.

## Process

1. Call the `marketing-strategie` agent with these files, [methode.md](../references/methode.md), the template [strategie.md](../assets/strategie.md) and the path of the strategy in [contrat.md](../references/contrat.md).
2. Read the strategy against the files.
   - Fact absent from the files: send it back with that line.
   - Choice that needs a fact nobody looked for: return to [investigate](03-investigate.md) with it, once.
   - More than two pages: send it back to be cut.
3. Read [challenge](05-challenge.md).

## Output

The strategy, in two pages at most.
