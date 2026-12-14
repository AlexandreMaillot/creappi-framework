# 02 - Create monorepo

Crée l'app, l'API et le paquet commun dans un workspace Dart résolu une seule fois.

## Input

Le récapitulatif validé et `<racine>`.

## Process

1. Créer les dossiers avec `mkdir -p <racine>/apps <racine>/packages`.
2. Protéger les secrets avec le contenu de `assets/gitignore`.
   - `<racine>/.gitignore` existe : y ajouter seulement les lignes absentes.
   - Il n'existe pas : y copier le gabarit.
3. En mode dépôt existant, créer la branche `feat/socle-flutter`.
4. Remplir `assets/pubspec.yaml` vers `<racine>/pubspec.yaml` avec `SLUG`, `DART_SDK` (version de `dart --version`) et `MELOS_VERSION` (version de `melos --version`).
5. Créer chaque projet dont le dossier n'existe pas encore :

   ```bash
   cd <racine>/apps
   very_good create flutter_app <slug>_app --application-id com.creappi.<slug>
   dart_frog create <slug>_api
   cd ../packages
   very_good create dart_package core_package --description "Core package"
   ```

6. Ajouter `resolution: workspace` aux `pubspec.yaml` de `<slug>_app` et de `core_package`, quand la ligne manque.
7. Mettre `test: any` dans les `dev_dependencies` de `core_package`.
8. Ajouter les dépendances de l'app et de l'API :

   ```bash
   cd <racine>/apps/<slug>_app
   dart pub add core_package --path ../../packages/core_package
   flutter pub add equatable bloc_concurrency cached_network_image flow_builder formz
   flutter pub add --dev json_serializable build_runner
   mkdir -p assets/images assets/fonts
   cd ../<slug>_api
   dart pub add equatable
   ```

9. Déclarer `assets/images/` dans le `pubspec.yaml` de l'app.
10. Remplacer dans `ios/Runner.xcodeproj/project.pbxproj` la base `com.creappi.<slug>` des `PRODUCT_BUNDLE_IDENTIFIER` par le bundle ID iOS, si le slug contient un underscore.
11. Lancer `dart pub get` à `<racine>`, puis `dart analyze .`, corriger avec [known-failures.md](../references/known-failures.md) et recommencer jusqu'à zéro erreur.
12. Lire [03-configure-firebase.md](03-configure-firebase.md), ou [04-sign-android.md](04-sign-android.md) sans Firebase.

## Output

Un workspace qui se résout avec un seul `pubspec.lock` à la racine, l'API à part.

## Rules

- Garder `core_package` en Dart pur, sans dépendance Flutter, car l'API peut en dépendre.
- Garder l'API hors de la liste `workspace:`, car ses dépendances serveur entrent en conflit avec Flutter.
- Ne pas lancer `flutter create .` dans l'app, car il ajoute un `lib/main.dart` et un test qui cassent l'analyse.
