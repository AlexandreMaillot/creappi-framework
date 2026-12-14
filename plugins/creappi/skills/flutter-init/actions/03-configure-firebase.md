# 03 - Configure Firebase

Crée le projet Firebase et relie les trois flavors de l'app.

## Input

L'identifiant `<projet>`, le nom affiché et les ID Android et iOS du récapitulatif.

## Process

1. Chercher `<projet>` avec `firebase projects:list --json`.
   - Il existe : le réutiliser.
   - Il n'existe pas : annoncer `firebase projects:create <projet> --display-name "<nom affiché>"`, attendre le « oui », puis le créer.
2. Ajouter les paquets depuis `apps/<slug>_app` :

   ```bash
   flutter pub add firebase_core cloud_firestore firebase_crashlytics firebase_storage firebase_auth
   flutter pub add --dev fake_cloud_firestore firebase_auth_mocks
   ```

3. Ajouter `dart_firebase_admin` à l'API avec `dart pub add dart_firebase_admin`.
4. Lancer une passe par flavor et par configuration Xcode (`Debug`, `Release`, `Profile`), avec le suffixe `.dev`, `.stg` ou vide :

   ```bash
   flutterfire configure --yes --project <projet> \
     --platforms android,ios,web \
     --android-package-name com.creappi.<slug><suffixe> \
     --android-out android/app/src/<flavor>/google-services.json \
     --ios-bundle-id <bundle iOS><suffixe> \
     --ios-build-config <Config>-<flavor> \
     --ios-out ios/config/<flavor>/GoogleService-Info.plist \
     --out lib/firebase/firebase_options_<flavor>.dart
   ```

5. Vérifier que chaque `google-services.json` contient l'ID Android de son flavor, corriger avec [known-failures.md](../references/known-failures.md) et refaire la passe en échec jusqu'à ce que les trois soient bons.
6. Lire [04-sign-android.md](04-sign-android.md).

## Output

Un projet Firebase et une configuration Android et iOS par flavor.

## Rules

- Ne pas lancer `firebase login` : demander à l'utilisateur de le faire si la session a expiré.
- Laisser les régions de Firestore et de Storage à l'utilisateur, car elles ne se changent plus ensuite.
