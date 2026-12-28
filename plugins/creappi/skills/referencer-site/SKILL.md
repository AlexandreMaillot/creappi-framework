---
name: referencer-site
description: Makes a website easy to find on Google through two expert agents, when the user asks for a website or its SEO, or a change to one.
---

# Référencer un site

```mermaid
flowchart LR
  entry([website request]) --> frame["actions/01-frame.md"]
  frame -->|"no page yet"| waiting((site to make first))
  frame --> measure["actions/02-measure.md"]
  measure --> correct["actions/03-correct.md"]
  correct --> judge["actions/04-judge.md"]
  judge -->|"defect"| correct
  judge --> deliver["actions/05-deliver.md"]
  deliver <-->|"choices to make"| user((user answers))
  deliver -->|"correction"| correct
  deliver --> done((site delivered))
```

## Transversal rules

- Take the name, offer, prices, tone and forbidden words from the project where the skill runs, never from this skill or another project.
- Call one agent to correct and another to judge, and never do their work in the main session.
- Give the critic the address, the measures and the facts, never your opinion or the reasons of the one who corrected.
- Send the site back at most twice after the critic, then deliver it with its remaining defects named.
- Keep the model written in each agent's file, unless the user names another one.
- If the host does not list an agent, call a general agent with that model and have it follow the agent's file.
- Give the agents absolute paths to the scripts, references and files.
- Promise no position on Google: report only what was measured.
- Publish nothing, open nothing to Google and buy nothing without the user's agreement.
