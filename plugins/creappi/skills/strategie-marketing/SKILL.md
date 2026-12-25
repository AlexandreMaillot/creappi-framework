---
name: strategie-marketing
description: Decides a marketing strategy through three expert agents, when the user wants to make a product known, find customers, or revise that strategy.
---

# Décider une stratégie marketing

```mermaid
flowchart LR
  entry([strategy request]) --> prepare["actions/01-prepare.md"]
  entry -->|"strategy already accepted"| revise["actions/07-revise.md"]
  prepare <-->|"what is missing"| user((user answers))
  prepare --> listen["actions/02-listen.md"]
  listen --> investigate["actions/03-investigate.md"]
  investigate --> decide["actions/04-decide.md"]
  decide -->|"fact missing"| investigate
  decide --> challenge["actions/05-challenge.md"]
  challenge -->|"serious defect"| decide
  challenge --> deliver["actions/06-deliver.md"]
  deliver <-->|"strategy to accept"| user
  deliver -->|"correction"| decide
  deliver --> done((strategy accepted))
  revise -->|"new conversations only"| listen
  revise -->|"market or product changed"| investigate
  revise -->|"trial result, or a remark on a choice"| decide
  revise -->|"nothing to change"| kept((strategy kept))
```

## Transversal rules

- Take the product, customers, prices and proofs from the project where the skill runs, never from this skill or another project.
- Keep every file of the strategy in the folder named by the contract, in the user's language and in plain words.
- Call one agent per role, each with its own brief, and never do their work in the main session.
- Give the critic the files, never your opinion or the strategist's reasons, and call a new critic at each pass.
- Send a strategy back at most twice after the critic, then go on with its remaining defects named.
- Keep a fact only with its source, and mark everything else as a hypothesis to test.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the files and references.
- Publish, send and spend nothing.
