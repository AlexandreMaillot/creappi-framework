# 03 - Decide

Choose the target, the message, the networks, the subjects and the program of the month.

## Input

The product sheet and the facts, plus the critic's opinion or the user's correction on a return.

## Process

1. Call the `marketing-strategie` agent with these files, [methode.md](../references/methode.md), the template [strategie.md](../assets/strategie.md) and the path of the strategy in [contrat.md](../references/contrat.md).
2. Read the strategy against the files.
   - Fact absent from the files: send it back with that line.
   - Choice that needs a fact nobody looked for: return to [investigate](02-investigate.md) with it, once.
   - Step outside the optional part that needs the user to meet, call or film someone: send it back with that line.
   - More than three pages: send it back to be cut.
3. Read [challenge](04-challenge.md).

## Output

The strategy, in three pages at most.
