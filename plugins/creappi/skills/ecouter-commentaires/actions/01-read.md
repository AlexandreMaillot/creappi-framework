# 01 - Read

Collect the comments not read yet.

## Input

The marketing folder named in [contrat.md](../references/contrat.md), and the user's words.

## Process

1. Read the remarks file, for the last date read on each network.
   - No file: start from the comments of the last thirty days.
2. List the posts published in the last sixty days, from the network or the publishing tool, else from the week files.
   - Post that no week file holds: keep it, with its link.
3. Read the comments left since that date under these posts, in each connected tool that gives their text.
   - Tool that gives only their number: compare it with the last number written, zero the first time, and keep the link of the post that got more.
   - Network nobody can read: note it, and go on.
   - Reading that failed: keep the old date for this network, so that the next run reads again, and add one to its failed readings.
4. Leave out the comments written by the project's own account.
5. Read [sort](02-sort.md).
   - No new comment, no higher number and no network at its third failed reading in a row: write the date read, then stop, with one line to the user when they asked by hand.

## Output

The new comments with their post, network, date and link, and the networks that could not be read.
