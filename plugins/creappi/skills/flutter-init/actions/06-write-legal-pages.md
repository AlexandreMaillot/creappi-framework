# 06 - Write legal pages

Écrit la politique de confidentialité, les mentions légales et les CGU, puis les met en ligne avec l'accord de l'utilisateur.

## Input

Le bloc `company` décrit dans [company-config.md](../references/company-config.md), le nom de l'app, sa description et les données collectées.

## Process

1. Remplir les trois gabarits d'`assets/legal_pages/` vers `<racine>/legal_pages/` avec `APP_NAME`, `DATE` (jj/mm/aaaa), `YEAR` et les cases `COMPANY_*`.
   - `privacy_policy.html` : ajouter `COLLECTED_DATA_HTML`, une ligne `<li>` par donnée collectée.
   - `terms_of_service.html` : ajouter `APP_DESCRIPTION`.
2. Copier `assets/legal_pages/styles/legal.css` vers `<racine>/legal_pages/styles/`.
3. Ajouter la partie `hosting` d'`assets/firebase.json` à `<racine>/firebase.json`.
   - Le fichier existe avec un autre hébergement : demander où publier les pages.
4. Remplir `assets/legal_urls.dart` vers `apps/<slug>_app/lib/config/legal_urls.dart` avec `FIREBASE_PROJECT_ID`.
5. Faire relire les trois pages à l'utilisateur et corriger jusqu'à son accord.
6. Annoncer `firebase deploy --only hosting --project <projet>` et attendre le « oui ».
   - L'utilisateur accepte : publier, puis vérifier que les trois adresses `https://<projet>.web.app/<page>.html` répondent.
   - L'utilisateur reporte : noter la publication dans le reste à faire.
7. Donner l'adresse de `privacy_policy.html`, demandée par Google Play et App Store Connect.
8. Lire [07-verify-and-publish.md](07-verify-and-publish.md).

## Output

Trois pages légales relues, en ligne ou notées à publier, et leurs adresses dans l'app.

## Rules

- Dire à l'utilisateur que ces textes sont un modèle et pas un avis juridique.
