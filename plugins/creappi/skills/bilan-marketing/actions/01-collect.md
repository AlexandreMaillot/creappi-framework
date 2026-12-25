# 01 - Collect

Gather what was planned, done and obtained.

## Input

The marketing folder named in [contrat.md](../references/contrat.md), and the period, the last month by default.

## Process

1. Read the strategy, the weeks published and the last report.
   - No strategy, or a strategy not marked as accepted: tell the user it comes first, then stop.
2. List each trial with its dates, planned actions, expected result and both thresholds, word for word.
3. Look for the figures: in the project, then in the tools connected to the host, such as the publishing tool.
   - No week file: say what was published from the tool or the user.
   - Text the tool shows as sent: mark it as `publié` in its week.
4. Ask the user in one message for what no tool knows: actions really carried out, meetings, trials, payments, where each customer said they came from, what people answered.
   - Run without any means to ask: mark these figures as `inconnu`.
5. Write every figure, found or answered, in the raw figures file.
6. Read [compare](02-compare.md).

## Output

Planned actions, actions done and results, each with its source.
