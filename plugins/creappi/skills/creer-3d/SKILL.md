---
name: creer-3d
description: Makes or animates a 3D model through seven expert agents, when the user asks for a 3D object, character, rig, motion or sprites, or a fix to one.
---

# Créer de la 3D

```mermaid
flowchart LR
  entry([3D request]) --> prepare["actions/01-prepare.md"]
  entry -->|"change to a model already made"| retouch["actions/07-retouch.md"]
  prepare <-->|"what is missing"| user((user answers))
  prepare --> direct["actions/02-direct.md"]
  direct --> sculpt["actions/03-sculpt.md"]
  sculpt -->|"form judged weak"| sculpt
  sculpt -->|"moving model"| rig["actions/04-rig.md"]
  sculpt -->|"still model"| render["actions/06-render.md"]
  rig --> animate["actions/05-animate.md"]
  animate -->|"defect of the gesture"| animate
  animate -->|"defect of a joint"| rig
  animate -->|"motion accepted"| render
  render --> done((images and video delivered))
  retouch -->|"form"| sculpt
  retouch -->|"joint"| rig
  retouch -->|"motion, or one more motion"| animate
  retouch -->|"image or export"| render
```

## Transversal rules

- Take the style, references, colours and real display size from the project where the skill runs, never from this skill or another project.
- Call one agent per role, each with its own brief, and never do their work in the main session.
- Give a critic the files and the sheet, never your opinion or the maker's, and call a new critic at each pass.
- Send a corrected work back to a critic every time.
- Send a work back at most twice after the same critic, then go on with its remaining defects named.
- Look at the contact sheet yourself before each next step, because a report does not replace the image.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the scripts and references of this skill.
- Put nothing in the user's product without their agreement.
