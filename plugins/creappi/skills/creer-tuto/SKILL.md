---
name: creer-tuto
description: Makes a tutorial video from the real screens of an app through four expert agents, when the user asks for a tuto or a change to one.
---

# Créer un tuto

```mermaid
flowchart LR
  entry([tutorial request]) --> define["actions/01-define.md"]
  entry -->|"change to a tuto already made"| retouch["actions/07-retouch.md"]
  define <-->|"what is missing"| user((user answers))
  define --> lesson["actions/02-lesson.md"]
  lesson -->|"unclear step"| lesson
  lesson --> shoot["actions/03-shoot.md"]
  shoot -->|"step impossible on the screen"| lesson
  shoot --> edit["actions/04-edit.md"]
  edit -->|"gesture to film again"| shoot
  edit --> understand["actions/05-understand.md"]
  understand -->|"step not understood"| edit
  understand -->|"missing step or wrong word"| lesson
  understand --> deliver["actions/06-deliver.md"]
  deliver --> done((tuto delivered))
  retouch -->|"words or steps"| lesson
  retouch -->|"screen changed"| shoot
  retouch -->|"pace, zoom or sound"| edit
```

## Transversal rules

- Take the brand, facts, words of the interface and sample data from the project where the skill runs, never from this skill or another project.
- Film the real screens with invented people and data, on a test environment, never on production.
- Call the agents one after the other, each with its own brief, and never do their work in the main session.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the scripts and references of this skill.
- Call a new viewer agent for each viewing, and tell it nothing of the lesson.
- Send a tuto back at most twice to the same agent, then deliver it with its remaining defects named.
- Publish nothing: the user publishes.
