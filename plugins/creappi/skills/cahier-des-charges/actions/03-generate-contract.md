# 03 - Generate contract

Remplit le modèle de contrat choisi à partir du cahier des charges validé.

## Input

Les sections validées, et les fichiers privés `regles-commerciales.md` et `TEMPLATE_Contrat_<type>_CREAPP-i.md`.

## Process

1. Lire `regles-commerciales.md` en entier.
   - Le fichier est introuvable : dire que le zip du plugin a été construit sans les fichiers privés et s'arrêter.
2. Demander le type de contrat : Forfait, TJM ou Formule Tremplin.
3. Lire le modèle `TEMPLATE_Contrat_<type>_CREAPP-i.md` en entier.
4. Remplir les variables entre doubles accolades connues depuis les sections validées et les règles commerciales.
5. Demander en une seule fois les valeurs qui manquent.
6. Afficher toutes les variables dans un tableau récapitulatif, groupées par catégorie, et le faire valider.
   - L'utilisateur corrige : reprendre cette étape avec la correction.
7. Écrire le contrat entier dans `<projet>-contrat-<type>.md`, sans les commentaires HTML du modèle.
8. Vérifier que `grep -nE '[{]{2}|<!--'` ne trouve rien et que chaque article du modèle est présent, corriger et recommencer jusqu'à ce que tout passe.
9. Remettre le contrat avec les sections du cahier des charges.

## Output

Un contrat complet, prêt à signer.

## Rules

- Ne jamais écrire un contrat de mémoire.
- Ne jamais modifier, ajouter ou supprimer une clause ou un article.
- Écrire les montants en toutes lettres en français formel, comme « cinq mille euros » pour 5000.
- Contredire l'utilisateur quand son prix s'écarte des règles commerciales.
