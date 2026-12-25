---
name: preparer-publications
description: Writes the week's posts of an accepted social media strategy through two expert agents, when the user wants to publish or prepare the week.
---

# Préparer les publications de la semaine

```mermaid
flowchart LR
  entry([week to prepare]) --> prepare["actions/01-prepare.md"]
  prepare -->|"no accepted strategy"| stopped((strategy first))
  prepare -->|"week already written"| deliver
  prepare --> gather["actions/02-gather.md"]
  gather --> write["actions/03-write.md"]
  write --> review["actions/04-review.md"]
  review -->|"defect"| write
  review --> illustrate["actions/05-illustrate.md"]
  illustrate -->|"visual that cannot be made"| write
  illustrate --> deliver["actions/06-deliver.md"]
  deliver <-->|"posts to accept"| user((user answers))
  deliver -->|"text to correct"| write
  deliver -->|"visual to correct"| illustrate
  deliver --> done((texts scheduled, accepted or left as proposals))
```

## Transversal rules

- Take the product, voice, facts and networks from the project where the skill runs, never from this skill or another project.
- Follow the program of the strategy, and prepare nothing for a network it leaves out.
- Find the material yourself, and take what the user tells as a bonus, never as a condition.
- Call one agent to write and another to review, and never do their work in the main session.
- Give the reviewer the files, never your opinion or the writer's reasons.
- Send a text back at most twice, then drop it or show it with its defect named.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the files and references.
- Publish, schedule or send only a text whose exact words the user accepted, or that their permissions file allows.
