# 02 - Write sections

Écrit les dix sections du cahier des charges, une par une.

## Input

Les réponses de l'utilisateur et les sections pré-remplies.

## Process

1. Prendre la première section non validée dans [sections.md](../references/sections.md).
2. Poser les questions de cette section.
   - Section 4 : suivre [user-stories.md](../references/user-stories.md), car l'estimation, le devis et le contrat en dépendent.
   - L'utilisateur saute à une autre section : le ramener poliment à la section en cours.
   - Un sujet n'entre dans aucune section : le garder pour la fin et demander s'il faut l'ajouter.
3. Résumer la section et demander si elle est juste ou à corriger.
   - L'utilisateur corrige : reprendre cette étape avec la correction.
4. Écrire la section validée dans `<projet>-specification-section-<N>.md`, en minuscules, avec des tirets et sans accents.
5. Remettre le fichier à l'utilisateur et reprendre à l'étape 1 jusqu'à la dixième section.
6. Lire [03-generate-contract.md](03-generate-contract.md).

## Output

Un fichier validé par section.

## Rules

- Ne jamais regrouper les sections dans un document unique.
- Ne jamais écrire « à compléter » pour une section non faite.
