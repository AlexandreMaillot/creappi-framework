# 06 - Deliver

Get each text accepted, then put it where it waits for its day.

## Input

The reviewed week file.

## Process

1. Show the user each text in full, with its network, day and visual.
2. End the turn and wait for the user's answer.
   - Preference that will hold for the next weeks: add it to the product sheet.
   - Text refused: mark it as refused, with the reason.
   - Run without any means to ask: leave the texts as proposals, then stop.
3. Mark each accepted text as accepted, with the date.
   - Text that shows a person: accept it only once the user confirms that person's agreement, then write it in the material file.
4. Look for a publishing tool connected to the host.
   - Tool found: schedule the accepted texts at their day, word for word, then read them back and mark them as scheduled with their link.
   - No tool, network not connected, or limit reached: give the text ready to paste, and say so.
   - Group or forum: give the text to the user as an option.
5. Tell the user what is scheduled, what they must do themselves and on which day.
6. Read [illustrate](05-illustrate.md) with the user's words, when they correct a visual.
7. Read [write](03-write.md) with the user's words, when they correct a text.

## Output

The week file with the state of each text.

## Rules

- Schedule again only after a new acceptance when a single word changed.
- Skip the wait only for a kind of text listed in the permissions file of the contract, which the user alone extends.
