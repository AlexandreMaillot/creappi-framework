# Contract between the agents

Which files pass from one agent to the next, and the rules they all follow.

## Files

Folder: the one the project names for its marketing, else `aidd_docs/marketing/` when `aidd_docs/` exists, else `docs/marketing/`.

| Path in the folder | Written by | Holds |
| --- | --- | --- |
| `fiche-produit.md`, `strategie.md` | the strategy skill | product, customers, choices, trials |
| `matiere.md` | main session | what happened, by date, in the user's words |
| `publications/<year>-S<week>.md` | writer, then main session for the states | the texts of one week |
| `autorisations.md` | main session, on the user's explicit request | kinds of text that may be scheduled without waiting, with the date and the user's words |

States of a text: `proposé`, `accepté`, `programmé`, `publié`, `refusé`.

## Rules for every agent

- Read the product sheet first.
- Do your own task only, and report a defect of another file instead of fixing it.
- Write no name, address, phone number or private message of a customer.
- Write in the language of the product sheet, in words the target uses.
