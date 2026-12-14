---
name: cahier-des-charges
description: Construit un cahier des charges (user stories, estimation), son PDF client et le contrat, quand l'utilisateur veut spécifier ou chiffrer un projet.
argument-hint: projet
---

# Cahier des charges

```mermaid
flowchart LR
  entry([projet à spécifier]) --> start["actions/01-start.md"]
  ready([cahier des charges validé]) -->|"PDF demandé"| pdf["actions/03-build-client-pdf.md"]
  ready -->|"contrat demandé"| contract["actions/04-generate-contract.md"]
  start <-->|"documents et point d'entrée"| user((utilisateur))
  start --> sections["actions/02-write-sections.md"]
  sections <-->|"section à valider"| user
  sections -->|"section suivante"| sections
  sections --> pdf
  pdf <-->|"PDF à valider"| user
  pdf --> contract
  contract <-->|"variables à valider"| user
  contract -->|"modèles privés absents"| stopped((arrêt))
  contract --> done((contrat prêt))
```

## Transversal rules

- Rester dans la langue du premier message de l'utilisateur.
- Ne jamais passer à la suite sans une validation explicite de l'utilisateur.
- Poser des questions ciblées et refuser une réponse floue comme « tout le monde », « ça dépend » ou « il faut tout ».
- Reformuler les réponses dans un style clair, concis et professionnel.
- Produire les sections et le contrat en Markdown, dans des fichiers séparés, et la version client en PDF.
- Lire `assets/` et `scripts/` dans le dossier de ce skill, et écrire les livrables dans le dossier du projet.
- Chercher les fichiers privés dans `references/prive/` de ce skill, puis dans `~/.claude/creappi/prive/skills/cahier-des-charges/references/prive/`.
- Ne jamais copier un fichier privé, un prix ou une règle commerciale dans un dépôt public ou un livrable client.
