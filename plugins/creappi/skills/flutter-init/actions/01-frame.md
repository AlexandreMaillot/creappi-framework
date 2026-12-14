# 01 - Frame

Fixe le nom, l'emplacement et les options du projet avant toute création.

## Input

Le slug ou le nom donné par l'utilisateur, `.claude/creappi.json` du dépôt courant et `~/.claude/creappi.json` de la machine, quand ils existent.

## Process

1. Choisir l'emplacement `<racine>` du projet.
   - Le dossier courant est le dépôt déjà créé pour ce projet : c'est `<racine>`, en mode dépôt existant.
   - Aucun dépôt n'existe : `<racine>` est `<workspaceDir>/<slug>`, en mode nouveau dépôt.
   - `workspaceDir` manque : demander le dossier des projets.
2. Demander, une par une, les réponses que le dépôt ne donne pas.
   - Slug technique et nom affiché de l'app.
   - Utilisation de Firebase, oui ou non.
   - Description du service en une phrase et données personnelles collectées, si Firebase est retenu.
3. Déduire les noms avec [naming.md](../references/naming.md).
4. Vérifier les outils avec `flutter --version`, `very_good --version`, `dart_frog --version`, `melos --version` et `keytool -help`, puis `flutterfire --version` et `firebase projects:list` si Firebase est retenu.
   - Un outil manque : donner sa commande d'installation et s'arrêter.
5. Comparer le bloc `company` à [company-config.md](../references/company-config.md).
   - Une clé manque : la demander et l'écrire dans `~/.claude/creappi.json`.
6. Montrer le récapitulatif (emplacement, noms, options, ressources externes à créer) et attendre le « oui ».
   - L'utilisateur corrige : reprendre à l'étape 3.
   - L'utilisateur refuse : s'arrêter sans rien créer.
7. Lire [02-create-monorepo.md](02-create-monorepo.md).

## Output

Un récapitulatif validé, sans aucun fichier créé dans le projet.
