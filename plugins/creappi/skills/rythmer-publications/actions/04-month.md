# 04 - Month

Get the month reviewed without being asked.

## Input

The rhythm file and the last report.

## Process

1. Read the state in the rhythm file.
   - Stopped: do nothing, then stop.
2. Read the posts and the report of the month that ended.
   - Nothing published that month: do nothing, then stop.
   - Decision already accepted: do nothing, then stop.
3. Hand that month to the skill the host lists for the monthly review.
4. Compare the rhythm of the strategy with the rhythm file, once the decision is accepted.
   - Different: read [adjust](06-adjust.md).

## Output

The report shown to the user, with its decision accepted or proposed.
