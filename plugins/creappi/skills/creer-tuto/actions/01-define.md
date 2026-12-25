# 01 - Define

Learn what this tuto needs, and ask only for what the project does not say.

## Input

The user's words and the project's own material.

## Process

1. Look for each answer below in the user's words, the project's memory, documents and code, then its brand sheet per [project.md](../references/project.md).
2. Walk through the task in the code or the running app, and list every step, message and prerequisite met.
3. Ask only what is still missing, in the user's language, with the host's question tool or in one message.
   - At most two rounds of four questions, the first four lines of the table in the first round.
   - Two to four options per question, the recommended one first, with its reason in a few words.
   - Two tasks in one request: propose one tuto per task, and ask which one comes first.

| Question | Default |
| --- | --- |
| What must the viewer be able to do alone afterwards? | the task named by the user |
| Who watches, and what do they already know? | a newcomer who has an account |
| Which way, when the screen offers several? | the shortest one |
| Where will it be watched: inside the app, on the site, by message, on a network? | site and app |
| Which screen: computer or phone? | the one the viewer uses for this task |
| Which test account and environment can be filmed? | the project's test environment |
| Which invented names and values appear on screen? | those of the project's test data |
| Which voice: none, the user's own recording, a supplied one? | none, understandable without sound |
| Which music? | the one of the brand sheet, else composed |
| What must never appear or be said? | prices, real people, unreleased functions |

4. Wait for the answers.
   - User who leaves the choice open: keep the defaults.
   - Remote or unattended run without any means to ask: keep the defaults and mark them as assumed.
5. Write `brief.md` in the folder `~/videos/tutos/<slug>/`, outside the repository.
   - The user's words, copied exactly.
   - Each answer, marked as given, found or assumed.
   - The path walked on the screen, with the exact words of the interface.
   - The paths of the brand sheet, the test environment and the material it names, after checking that each one exists.
6. Read [lesson](02-lesson.md).

## Output

`brief.md`, enough for an agent that has read nothing else.
