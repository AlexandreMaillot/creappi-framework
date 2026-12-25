# 03 - Investigate

Get the facts the choices will stand on.

## Input

The product sheet and the conversations file.

## Process

1. Write the questions to answer: the alternatives, including doing nothing, what they cost, their weak points told by their users, the groups of customers with their size, where each group looks for a solution, and the words it uses.
   - Return from another step: only the missing facts.
2. Call the `marketing-enquete` agent with these questions, the two files, and the path of the facts file in [contrat.md](../references/contrat.md).
3. Open three sources at random, and compare them with what the file says.
   - Source that does not say it: send the file back with that line.
4. Read [decide](04-decide.md).

## Output

The facts file, one source per fact.
