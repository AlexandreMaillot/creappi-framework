---
name: preparer-publications
description: Writes the week's posts and messages of an accepted marketing strategy through two expert agents, when the user wants to publish or prepare the week.
---

# Préparer les publications de la semaine

```mermaid
flowchart LR
  entry([week to prepare]) --> prepare["actions/01-prepare.md"]
  prepare -->|"no accepted strategy"| stopped((strategy first))
  prepare --> gather["actions/02-gather.md"]
  gather <-->|"what happened this week"| user((user answers))
  gather -->|"nothing true to tell"| empty((week left empty))
  gather --> write["actions/03-write.md"]
  write --> review["actions/04-review.md"]
  review -->|"defect"| write
  review --> deliver["actions/05-deliver.md"]
  deliver <-->|"texts to accept"| user
  deliver -->|"correction"| write
  deliver --> done((texts accepted or left as proposals))
```

## Transversal rules

- Take the product, voice, facts and networks from the project where the skill runs, never from this skill or another project.
- Serve the trials of the strategy, and prepare nothing for a channel it leaves out.
- Call one agent to write and another to review, and never do their work in the main session.
- Give the reviewer the files, never your opinion or the writer's reasons.
- Send a text back at most twice, then drop it or show it with its defect named.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the files and references.
- Publish, schedule or send nothing whose exact text the user has not accepted.
