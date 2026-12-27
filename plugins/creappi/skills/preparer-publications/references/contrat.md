# Contract between the agents

Which files pass from one agent to the next, and the rules they all follow.

## Files

Folder: the one the project names for its marketing, else `aidd_docs/marketing/` when `aidd_docs/` exists, else `docs/marketing/`.

| Path in the folder | Written by | Holds |
| --- | --- | --- |
| `fiche-produit.md`, `faits.md`, `strategie.md` | the strategy skill | product, target, sourced facts, choices, program, tests |
| `matiere.md` | main session | what can be told, by date: found, with its source, or said by the user, in their words |
| `publications/<year>-S<week>.md` | writer, then main session for the states | the posts of one week |
| `visuels/<year>-S<week>-<n>/` | the picture skill | the pictures of one post, in order, with their description |
| `autorisations.md` | the rhythm skill, on the user's explicit request | kinds of text that may be scheduled without waiting, and what is always shown first |

Kind of text: one subject of the strategy on one network.

States of a text: `proposé`, `accepté`, `programmé`, `publié`, `refusé`, `reporté` to a later week.

- Text sent alone: the words `sans attendre` stay behind each later state.
- Text changed at the user's request: the word `corrigé` stays behind each later state.

## Rules for every agent

- Read the product sheet first.
- Do your own task only, and report a defect of another file instead of fixing it.
- Write no name, address, phone number or private message of a customer.
- Write in the language of the product sheet, in words the target uses.
