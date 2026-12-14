# 05 - Add tooling

Ajoute le lancement depuis VS Code, l'API locale et les scripts de déploiement.

## Input

`<racine>`, le slug, les noms du récapitulatif et les gabarits d'`assets/`.

## Process

1. Remplir chaque gabarit vers sa destination dans `<racine>`.
   - `assets/run-api-dev.sh` : `scripts/run-api-dev.sh` avec `SLUG`.
   - `assets/vscode/tasks.json` : `.vscode/tasks.json`.
   - `assets/vscode/launch.json` : `.vscode/launch.json` avec `SLUG`.
   - `assets/env.example` : `apps/<slug>_api/.env.example` avec `FIREBASE_PROJECT_ID`, ou `aucun` sans Firebase.
   - `assets/deploy-api.sh` : `apps/<slug>_api/deploy.sh` avec `GCP_PROJECT_ID` et `SERVICE_NAME`, si Firebase est retenu.
   - `assets/deploy-app.sh` : `apps/<slug>_app/deploy.sh`, si Firebase est retenu.
2. Compléter `.claude/creappi.json` sans toucher aux blocs présents, si Firebase est retenu.
   - `deploy.branch` : `main`.
   - `deploy.watchedPaths` : `["apps", "packages"]`.
   - `deploy.android.command` : `apps/<slug>_app/deploy.sh production`.
   - `deploy.android.firebaseAppId` : l'identifiant de l'app Android de production, lu avec `firebase apps:list ANDROID --project <projet>`.
3. Vérifier les scripts avec `bash -n` et les fichiers JSON avec `python3 -m json.tool`, corriger et recommencer jusqu'à ce que tout passe.
4. Lire [06-write-legal-pages.md](06-write-legal-pages.md), ou [07-verify-and-publish.md](07-verify-and-publish.md) sans Firebase.

## Output

Le flavor development se lance depuis VS Code avec l'API locale, et le skill de livraison du plugin sait quoi lancer.

## Rules

- Pour une app seulement Web, remplacer `--flavor` par `-d chrome` dans `launch.json` et l'envoi à App Distribution par `firebase deploy --only hosting`.
- N'exécuter aucun script de déploiement pendant l'initialisation.
