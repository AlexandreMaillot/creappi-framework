# Pannes connues

| Symptôme | Cause | Correction |
| --- | --- | --- |
| `very_good create` refuse la version de Dart | le gabarit téléchargé exige un SDK plus récent | mettre Flutter à jour, avec l'accord de l'utilisateur |
| `NoScriptException` au lancement de `melos run` | Melos 7 et plus ignore `melos.yaml` | mettre les scripts sous la clé `melos:` du `pubspec.yaml` racine |
| conflit `test` et `flutter_test` dans le workspace | `core_package` épingle `test` | mettre `test: any` dans `core_package` |
| conflit `equatable` et `fake_cloud_firestore` | `fake_cloud_firestore` peut exiger `equatable` 2 | mettre la même contrainte `equatable: ^2.0.7` dans chaque membre |
| `FirebaseProjectNotFoundException` dans `flutterfire` | le compte a plus de 25 projets et la liste est coupée | créer les apps avec `firebase apps:create`, puis lire leur config avec `firebase apps:sdkconfig` |
| `No matching client found` au build Android | `google-services.json` ne connaît pas l'ID du flavor | refaire la passe `flutterfire` de ce flavor |
| Gradle, AGP ou Kotlin trop ancien | le gabarit est en retard sur Flutter | prendre les versions minimales que l'erreur de Flutter donne |
| `Removing unused resources requires unused code shrinking` | `isShrinkResources` actif sans `isMinifyEnabled` | mettre les deux à `false` |
| `unnecessary_type_name_in_constructor` à l'analyse | le linter suit la syntaxe récente de Dart | lancer `dart fix --apply` |
| `firebase apps:android:sha:create` échoue dans une boucle | la commande lit l'entrée standard | faire un appel par empreinte avec `</dev/null` |
| l'icône iOS reste celle du gabarit | les fichiers `.icon` du gabarit passent avant `AppIcon.appiconset` | retirer les `.icon` et leurs références du projet Xcode |
