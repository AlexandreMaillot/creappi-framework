---
name: creer-video
description: Makes a finished video through three expert agents, when the user asks for a video, Reel, TikTok or teaser, or a change to one.
---

# Créer une vidéo

```mermaid
flowchart LR
  entry([video request]) --> define["actions/01-define.md"]
  entry -->|"change to a video already made"| retouch["actions/07-retouch.md"]
  define <-->|"what is missing"| user((user answers))
  define --> brief["actions/02-brief.md"]
  brief --> concept["actions/03-concept.md"]
  concept -->|"idea too weak"| concept
  concept <-->|"3D: story to approve"| user
  concept --> plans["actions/04-plans.md"]
  plans -->|"weak or unreadable shot"| plans
  plans <-->|"3D: stills to approve"| user
  plans --> edit["actions/05-edit.md"]
  edit -->|"shot to redo"| plans
  edit -->|"the user records a voice"| voice["actions/06-voice.md"]
  voice --> edit
  edit --> done((video delivered))
  retouch -->|"idea or text"| concept
  retouch -->|"image"| plans
  retouch -->|"pace or sound"| edit
```

## Transversal rules

- Take the brand, characters, colours and facts from the project where the skill runs, never from this skill or another project.
- Call the three agents one after the other, each with its own brief, and never do their work in the main session.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Keep one look for the whole video, drawn or 3D, never a mix of both.
- Give the agents absolute paths to the scripts and references of this skill.
- Work in a local folder and copy to the shared folder only at the delivery, because a render writes hundreds of images.
- Send a video back at most twice to the same agent, then deliver it with its remaining defects named.
- Publish nothing on a network: the user publishes.
