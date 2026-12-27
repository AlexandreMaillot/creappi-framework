# 03 - Tell

Inform the user in a message read in one minute.

## Input

The lines added or changed in the remarks file, the questions and kind words just kept, and what could not be read.

## Process

1. Write the message in this order.
   - Urgent remarks first, a danger or a customer who is stuck before the rest, each with the words that matter, the link and what is true in it.
   - Then the other remarks, one line each, with the number of people who said the same.
   - Then the questions and kind words kept, in one line, with the answer the product sheet gives to a question.
   - Then what could not be read, with the link of a post whose number went up, and any network at its third failed reading in a row.
   - Urgent remark of an earlier day still `à décider`: name it in one line at the end, for seven days.
2. Add to each remark what you propose to do, per [trier.md](../references/trier.md).
3. Show the message.
   - No remark `à décider` in it: stop.
4. End the turn and wait for the user's answer.
   - Run without any means to ask: leave the lines as `à décider`, then stop.
5. Read [apply](04-apply.md) with the user's words.

## Output

A user who knows what was said, and what is proposed for each remark.
