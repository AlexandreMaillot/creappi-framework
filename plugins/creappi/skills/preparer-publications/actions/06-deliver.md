# 06 - Deliver

Get each text accepted, then put it where it waits for its day.

## Input

The reviewed week file, and the permissions file when it exists.

## Process

1. Mark as accepted `sans attendre` each text of a kind the permissions file allows.
   - Something the file always has shown first: leave the text as a proposal.
   - No permissions file: mark none.
2. Look for a publishing tool connected to the host, and put the accepted texts in it.
   - Tool found: schedule each one at its day, word for word, then read it back and mark it as scheduled with its link.
   - Text marked `sans attendre`: schedule it at its day, or at the next day of the program when less than one full day is left.
   - Already in the tool: leave it alone.
   - No tool, network not connected, limit reached, or tool that cannot carry the visual: give the text and its visual ready to paste, and say so.
   - Group or forum: give the text to the user as an option.
3. Show the user in full each text whose exact words were not shown yet for this week, with its network, day and visual.
   - Week taken up again to deliver only: show every text that waits for an answer.
   - Already scheduled: say when it goes out, and that one word from them withdraws it.
   - No text waiting for an answer, or the user asked to leave the rest for later: go to step 7.
4. End the turn and wait for the user's answer.
   - Preference that will hold for the next weeks: add it to the product sheet.
   - Text refused: mark it as refused, with the reason.
   - Run without any means to ask: leave the texts as proposals, then stop.
   - Text or visual to correct: remove it from the tool when it is already there, then mark it as `proposé`, `corrigé`.
5. Mark each accepted text as accepted, with the date.
   - Text that shows a person: accept it only once the user confirms that person's agreement, then write it in the material file.
   - Text scheduled `sans attendre` that the user withdraws: remove it from the tool, then mark it as refused.
6. Put the texts just accepted in the tool, as in step 2.
7. Tell the user what is scheduled, what they must do themselves and on which day.
8. Read [illustrate](05-illustrate.md) with the user's words, when they correct a visual.
9. Read [write](03-write.md) with the user's words, when they correct a text.

## Output

The week file with the state of each text.

## Rules

- Schedule again only after a new acceptance when a single word changed.
- Never add a kind to the permissions file from here.
