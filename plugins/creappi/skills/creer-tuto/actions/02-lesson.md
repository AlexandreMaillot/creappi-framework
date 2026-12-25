# 02 - Lesson

Get the steps and the exact sentences the viewer will read.

## Input

`brief.md`.

## Process

1. Call the `tuto-pedagogue` agent with these paths.
   - `brief.md` and the project's brand sheet.
   - [practices.md](../references/practices.md) and [contract.md](../references/contract.md).
   - The files `lecon.json` and `etapes.md` to write.
2. Reread each step against the path in `brief.md`.
   - Word that is not the one on the screen: return to step 1 with the step and the right word.
   - Step that holds two results, or that the path does not have: return to step 1 with its id.
3. Read [shoot](03-shoot.md).

## Output

`lecon.json` and `etapes.md`, which say the same steps.
