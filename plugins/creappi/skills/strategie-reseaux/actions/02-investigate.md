# 02 - Investigate

Know the target and what already works in front of it.

## Input

The product sheet.

## Process

1. Write the questions to answer.
   - The target: who feels the problem most, what annoys them, their exact words, what they do today instead.
   - The networks: where this target is, with figures for its country, and what it looks at there.
   - The others: three to five competitors or accounts the target follows, what they publish, how often, what gets answers, and what nobody does.
   - The calendar: seasons, events and dates that matter to the target in the next three months.
   - Return from another step: only the missing facts.
2. Call the `marketing-enquete` agent with these questions, the product sheet, and the path of the facts file in [contrat.md](../references/contrat.md).
3. Open three sources at random, and compare them with what the file says.
   - Source that does not say it: send the file back with that line.
4. Read [decide](03-decide.md).

## Output

The facts file, one source per fact.

## Rules

- Treat a question left without an answer as a hypothesis for the strategist, never as a reason to stop.
