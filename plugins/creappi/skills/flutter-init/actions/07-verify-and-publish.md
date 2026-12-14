# 07 - Verify and publish

Prouve que le socle fonctionne, puis le pousse sur la forge avec l'accord de l'utilisateur.

## Input

`<racine>` complète et le mode, nouveau dépôt ou dépôt existant.

## Process

1. Lancer `melos bootstrap`, `melos run analyze`, `melos run test` et `melos run test:dart` depuis `<racine>`.
   - Un contrôle échoue : corriger avec [known-failures.md](../references/known-failures.md) et refaire cette étape jusqu'à ce que tout passe.
2. Construire l'app depuis `apps/<slug>_app` avec `flutter build apk --debug --flavor development --target lib/main_development.dart`.
   - Le build échoue : corriger et refaire cette étape jusqu'à ce qu'il passe.
3. Lancer `git init -b main` à `<racine>`, en mode nouveau dépôt.
4. Préparer le commit avec `git add -A`, puis lister les fichiers avec `git diff --cached --name-only`.
   - Un `.env`, un `.jks`, un `key.properties` ou un `service_account.json` apparaît : le retirer, corriger `.gitignore` et refaire cette étape.
5. Commiter avec le message `feat: socle Flutter et API <slug>`.
6. Annoncer la commande de publication et attendre le « oui ».
   - Nouveau dépôt : `gh repo create <propriétaire>/<nom> --private --source=. --remote=origin --push`.
   - Dépôt existant : `git push -u origin feat/socle-flutter`, puis ouvrir la demande de fusion vers `main`.
7. Donner le rapport final.
   - Ce qui est créé, avec l'adresse du dépôt et du projet Firebase.
   - Le résultat de chaque contrôle.
   - Le reste à faire : régions Firebase, groupe de testeurs `testeurs`, sauvegarde de la clé, pages légales non publiées.

## Output

Un socle vérifié, poussé sur la forge ou commité en attente d'accord, avec son rapport.

## Rules

- Ne jamais annoncer un contrôle réussi sans l'avoir lancé.
