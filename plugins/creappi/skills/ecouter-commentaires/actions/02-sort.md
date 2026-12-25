# 02 - Sort

Find what each comment asks for.

## Input

The new comments, the remarks file, the product sheet and the posts they answer.

## Process

1. Give each comment one kind, per [trier.md](../references/trier.md).
2. Check each claim about the product or a post in the product sheet, the facts, the week file and the picture of the post.
   - True, false or not verifiable: write which one, with the file that says it.
3. Look in the remarks file for the same remark from other people, for each comment that is neither a question, a kind word nor noise.
   - Found: add this one to its line, with its date and link.
   - Not found: add a line, on [remarques.md](../assets/remarques.md).
4. Add to the material file each question and each kind word, without a name, marked `commentaire`, with its date and link.
5. Write for each network the last date read, and the total number of comments the network shows.
6. Read [tell](03-tell.md).
   - Only noise, no higher number on a network without text, and no network at its third failed reading in a row: stop, with one line to the user when they asked by hand.

## Output

The remarks file and the material file, up to date.
