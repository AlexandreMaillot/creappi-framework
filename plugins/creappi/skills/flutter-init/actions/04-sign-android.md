# 04 - Sign Android

Crée la clé de signature Android et l'utilise pour les builds release.

## Input

Le dossier `apps/<slug>_app/android` et la clé `company.dname` de `~/.claude/creappi.json`.

## Process

1. Créer la clé avec `scripts/create_keystore.sh <racine>/apps/<slug>_app/android <slug> "<dname>"`.
   - La clé existe déjà : la garder.
2. Vérifier que `git check-ignore` reconnaît `key.properties` et `<slug>_keystore.jks`, avant tout `git add`.
3. Régler le bloc `release` d'`android/app/build.gradle.kts` :

   ```kotlin
   getByName("release") {
       signingConfig = signingConfigs.getByName("release")
       isMinifyEnabled = false
       isShrinkResources = false
   }
   ```

4. Relever les empreintes SHA-1 et SHA-256 avec `./gradlew signingReport`, depuis `android/`.
5. Ajouter chaque empreinte à l'app Android de chaque flavor avec `firebase apps:android:sha:create <appId> <sha> --project <projet> </dev/null`, si Firebase est retenu.
6. Rappeler à l'utilisateur de sauvegarder la clé et `key.properties` hors du dépôt, car une clé perdue bloque les mises à jour de l'app.
7. Lire [05-add-tooling.md](05-add-tooling.md).

## Output

Une clé ignorée par Git et un build release signé avec elle.

## Rules

- Garder `key.properties` dans `android/`, car Gradle le cherche là, et `storeFile` relatif au module `app/`.
