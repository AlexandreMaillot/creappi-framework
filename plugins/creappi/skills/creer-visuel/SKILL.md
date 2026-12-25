---
name: creer-visuel
description: Makes the pictures of a social media post through two expert agents, when the user asks for a picture, visual or carousel, or a change to one.
---

# Créer un visuel

```mermaid
flowchart LR
  entry([picture request]) --> prepare["actions/01-prepare.md"]
  entry -->|"change to pictures already made"| draw["actions/02-draw.md"]
  prepare -->|"nothing true to show"| stopped((format to change))
  prepare --> draw
  draw --> judge["actions/03-judge.md"]
  judge -->|"defect"| draw
  judge --> deliver["actions/04-deliver.md"]
  deliver <-->|"pictures to accept"| user((user answers))
  deliver -->|"correction"| draw
  deliver --> done((pictures delivered))
```

## Transversal rules

- Take the brand, colours, characters and facts from the project where the skill runs, never from this skill or another project.
- Call one agent to draw and another to judge, and never do their work in the main session.
- Give the critic the pictures and the words expected, never your opinion or the reasons of the one who drew.
- Send a post back at most twice after the critic, then deliver it with its remaining defects named.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the scripts, references and files.
- Publish nothing.
