# 03 - Build client PDF

Met en page le cahier des charges pour le client, en PDF au thème Créapp-i.

## Input

Les sections 1, 4 et 6 validées, le nom du client et la date.

## Process

1. Écrire `<projet>-cahier-des-charges.json` au format de `assets/client-pdf.example.json`.
   - `themes` : toutes les user stories de la section 4, sans en omettre, groupées par thème avec une phrase d'introduction.
   - `afin` : la suite du mot « afin », comme « de suivre mes commandes » ou « que le stock soit à jour ».
   - `note` : une précision utile au client, si la story en a une.
   - `chiffres` et `espaces` : les plateformes et les interfaces du projet, sans le nombre de stories, que le script ajoute.
   - `hors_perimetre` : toutes les exclusions de la section 6.
2. Relire le fichier et retirer toute durée de développement, complexité, charge ou prix de Créapp-i.
   - Un prix que l'application affiche à ses utilisateurs, comme un abonnement : le garder.
3. Lancer `python3 scripts/build_client_pdf.py <projet>-cahier-des-charges.json <projet>-cahier-des-charges.pdf`.
   - Le script refuse les données : corriger le fichier et reprendre à l'étape 2.
   - Chrome est introuvable : donner à l'utilisateur la commande à lancer sur son Mac.
4. Regarder chaque page du PDF, corriger les données et reprendre à l'étape 3 jusqu'à ce que tout soit lisible et complet.
5. Remettre le PDF à l'utilisateur et le faire valider.
   - L'utilisateur corrige une story : corriger aussi la section 4 et reprendre à l'étape 1.
6. Lire [04-generate-contract.md](04-generate-contract.md).

## Output

Un PDF validé, avec toutes les user stories et la page Hors périmètre, sans temps ni prix.

## Rules

- Garder le logo, les couleurs, la police et la couverture du script, sans logo redessiné ni image ajoutée.
- Ne jamais inventer une illustration, une légende ou une couleur pour la méthode ou la marque du client.
- Ne jamais ranger le fichier de données ou le PDF d'un client dans un dépôt public.
