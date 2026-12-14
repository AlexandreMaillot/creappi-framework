---
name: flutter-init
description: Crée le socle technique d'une app Flutter avec API Dart Frog, quand l'utilisateur démarre une app Flutter ou veut le socle d'un dépôt existant.
argument-hint: slug
---

# Flutter Init

```mermaid
flowchart LR
  entry([demande]) --> frame["actions/01-frame.md"]
  frame <-->|"récapitulatif à valider"| user((utilisateur))
  frame -->|"outil absent ou refus"| stopped((arrêt))
  frame --> monorepo["actions/02-create-monorepo.md"]
  monorepo -->|"avec Firebase"| firebase["actions/03-configure-firebase.md"]
  monorepo -->|"sans Firebase"| signing["actions/04-sign-android.md"]
  firebase --> signing
  signing --> tooling["actions/05-add-tooling.md"]
  tooling -->|"avec Firebase"| legal["actions/06-write-legal-pages.md"]
  tooling -->|"sans Firebase"| publish["actions/07-verify-and-publish.md"]
  legal --> publish
  publish <-->|"contrôle en échec"| publish
  publish --> done((socle prêt))
```

## Transversal rules

- Répondre en français, tutoiement, phrases courtes.
- Tourner sur le Mac de l'utilisateur, car Flutter, Firebase et la clé de signature y sont.
- Vérifier avant de créer, et ne jamais écraser un fichier ou un projet existant.
- Annoncer la commande exacte et attendre le « oui » avant de créer un projet Firebase, de publier les pages légales, de créer un dépôt ou de pousser.
- Ne jamais afficher, copier dans la conversation ni versionner un secret (mot de passe, clé de signature, compte de service, `.env`).
- S'arrêter et montrer la ligne d'erreur décisive quand une étape échoue deux fois.
- Lire `--help` avant d'utiliser une option de `very_good`, `dart_frog`, `melos` ou `flutterfire`, car elles changent selon les versions.
- Lire `assets/` et `scripts/` dans le dossier de ce skill, et remplir un gabarit uniquement avec `scripts/render_template.py <gabarit> <sortie> CLE=valeur`.
