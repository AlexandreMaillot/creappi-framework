# 06 - Adjust

Change, pause or stop the rhythm.

## Input

The rhythm file, and the user's words, a new rhythm in the strategy, or two weeks without an answer.

## Process

1. Find what changes.
   - Two weeks without an answer: pause the weekly task, tell the user once how to start again and that the review of the month goes on, then go to step 4.
   - Pause or stop asked by the user: go to step 3.
   - Rhythm restarted: enable the tasks again, and go to step 4.
2. Show the user the new days or the new number of posts, then end the turn and wait for their answer.
   - Refused: keep the rhythm as it is, then stop.
3. Change the scheduled tasks named in the rhythm file, then read them back.
   - Stop, or pause: ask whether the texts already scheduled go out or are withdrawn, and touch none before the answer.
4. Write the new state and its date in the rhythm file.

## Output

The scheduled tasks and the rhythm file, telling the same thing.
