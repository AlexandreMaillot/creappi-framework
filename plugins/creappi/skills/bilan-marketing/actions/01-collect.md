# 01 - Collect

Gather what was planned, published and obtained.

## Input

The marketing folder named in [contrat.md](../references/contrat.md), and the period, the last month by default.

## Process

1. Read the strategy, the weeks published and the last report.
   - No strategy, or a strategy not marked as accepted: tell the user it comes first, then stop.
2. List each test with its dates, planned posts, figure and both thresholds, word for word.
3. Read the figures in the tools connected to the host: publishing tool, networks, statistics of the site, shops, database of the project.
   - Post the tool shows as sent: mark it as `publié` in its week.
   - No week file: say what was published from the tool.
   - Figure no tool gives: mark it as `inconnu`, name where the user can read it, and go on.
4. Read the remarks file, and keep the objections, questions and words that come back, without names.
   - No remarks file: read the comments the tools show.
5. Write every figure in the raw figures file, with its source and date.
6. Read [compare](02-compare.md).

## Output

Posts planned, posts published and results, each with its source.
