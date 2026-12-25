---
name: strategie-reseaux
description: Decides a social media strategy through three expert agents, when the user wants to make a product known online or revise that strategy.
---

# Décider une stratégie de réseaux sociaux

```mermaid
flowchart LR
  entry([strategy request]) --> prepare["actions/01-prepare.md"]
  entry -->|"strategy already accepted"| revise["actions/06-revise.md"]
  prepare --> investigate["actions/02-investigate.md"]
  investigate --> decide["actions/03-decide.md"]
  decide -->|"fact missing"| investigate
  decide --> challenge["actions/04-challenge.md"]
  challenge -->|"serious defect"| decide
  challenge --> deliver["actions/05-deliver.md"]
  deliver <-->|"strategy to accept"| user((user answers))
  deliver -->|"correction"| decide
  deliver --> done((strategy accepted))
  revise -->|"market or product changed"| investigate
  revise -->|"result, or a remark on a choice"| decide
  revise -->|"nothing to change"| kept((strategy kept))
```

## Transversal rules

- Work like a marketer the user has hired: find what is missing yourself, decide, and go on.
- Let nothing depend on a meeting, a call, an event or an answer from the user, and put such ideas in the optional part of the strategy.
- Take the product, prices and proofs from the project where the skill runs, never from this skill or another project.
- Keep every file of the strategy in the folder named by the contract, in the user's language and in plain words.
- Call one agent per role, each with its own brief, and never do their work in the main session.
- Give the critic the files, never your opinion or the strategist's reasons, and call a new critic at each pass.
- Send a strategy back at most twice after the critic, then go on with its remaining defects named.
- Keep a fact only with its source, and mark everything else as a hypothesis.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the files and references.
- Publish, send and spend nothing.
