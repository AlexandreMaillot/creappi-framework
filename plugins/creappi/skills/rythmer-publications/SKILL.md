---
name: rythmer-publications
description: Runs the social media posts and the monthly review on a schedule, when the user wants them prepared by themselves, paused, or some posts sent alone.
---

# Donner un rythme aux publications

```mermaid
flowchart LR
  start([rhythm asked]) --> prepare["actions/01-prepare.md"]
  prepare -->|"no accepted strategy"| first((strategy first))
  prepare --> install["actions/02-install.md"]
  install <-->|"days to accept"| user((user answers))
  install -->|"no scheduler, or days not accepted"| manual((left as a proposal))
  install --> running((rhythm running))
  week([weekly run]) --> run["actions/03-week.md"]
  run -->|"week already prepared, or rhythm paused"| running
  run -->|"two weeks without an answer"| adjust["actions/06-adjust.md"]
  run -->|"four weeks answered"| extend["actions/05-extend.md"]
  run --> running
  extend <-->|"kinds to accept"| user
  extend --> running
  month([monthly run]) --> review["actions/04-month.md"]
  review --> running
  change([change, pause or stop asked]) --> adjust
  adjust --> settled((rhythm changed, paused or stopped))
```

## Transversal rules

- Leave the writing of the posts, their pictures, the review and the reading of the comments to the skills the host lists for them, with their own waits.
- Create, change or remove a scheduled task only with the user's agreement, except the pause of [adjust](actions/06-adjust.md).
- Extend what is sent alone only with the user's own words, never because time has passed or nobody answered.
- Run nothing twice: read what the files and the publishing tool already hold before preparing or scheduling.
- Save the marketing folder at the end of each run the way the project keeps its files, so that the next run finds it.
