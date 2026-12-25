---
name: bilan-marketing
description: Compares a month of social media posts with what was expected and proposes one decision, when the user wants results or a monthly review.
---

# Faire le bilan du mois

```mermaid
flowchart LR
  entry([review request]) --> collect["actions/01-collect.md"]
  collect -->|"no accepted strategy"| stopped((strategy first))
  collect --> compare["actions/02-compare.md"]
  compare --> propose["actions/03-propose.md"]
  propose --> check["actions/04-check.md"]
  check -->|"wrong figure or verdict"| compare
  check -->|"weak decision"| propose
  check --> deliver["actions/05-deliver.md"]
  deliver <-->|"decision to accept"| user((user answers))
  deliver --> done((decision accepted or left as a proposal))
```

## Transversal rules

- Judge a test by the thresholds written before it started, never by a feeling or a threshold changed after.
- Write each figure with its source and date, and `inconnu` when nobody has it.
- Judge a network or a format only when its posts were really published.
- Read the figures yourself in the tools, and go on without those nobody can read.
- Have the report checked by an agent that did not write it.
- If the host does not list the agent, call a general agent with the model of its file and have it follow that file.
- Change nothing in the strategy, stop no publication and spend nothing without the user's decision.
