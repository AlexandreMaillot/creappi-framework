# Guide des user stories

## Format

```text
En tant que [utilisateur ou rôle précis]
Je veux [une action ou capacité claire]
Afin de [la valeur pour l'utilisateur ou le métier]

- Étant donné [contexte initial], Quand [action], Alors [résultat observable].
- Et [clause supplémentaire].
```

- Une story exprime un seul besoin, du point de vue de l'utilisateur, sans détail technique.
- Les critères d'acceptation sont obligatoires, en français, jamais en Given / When / Then.
- Un critère décrit un comportement observable, pas une implémentation.

| À éviter | À écrire |
| --- | --- |
| En tant que développeur, je veux une base Firestore | En tant que chauffeur, je veux recevoir les demandes de course, afin de ne plus rater de client |
| Alors la donnée est écrite en base | Alors la course apparaît dans la liste des demandes en attente |

## Qualité

| Critère | Test |
| --- | --- |
| Valuable | Elle apporte une valeur identifiable. |
| Independent | Elle peut être développée seule. |
| Small | Elle est estimable, et tient en 3 jours au plus, sinon la découper. |
| Testable | On peut vérifier objectivement qu'elle est faite. |

## Découverte exhaustive

- Points de vue à passer en revue : utilisateur final, administrateur, propriétaire métier, support et maintenance.
- Catégories à couvrir : fonctions principales, fonctions secondaires, cas limites, erreurs, droits et rôles, notifications, paramétrage, back-office, support.
- Chaque rôle utilisateur est une interface complète : trois rôles demandent trois fois le travail, et l'estimation doit le montrer.

## Fonctions que le client croit gratuites

Chacune devient une ou plusieurs stories, avec son vrai coût.

| Demandé | Ce que ça implique |
| --- | --- |
| Paiement dans l'app | prestataire, conformité, litiges, remboursements |
| Temps réel | infrastructure permanente et coût récurrent |
| Notifications | simple en apparence, coûteux à bien faire |
| Un back-office | une application entière |
| Comptes et connexion | inscription, mot de passe oublié, RGPD, suppression de compte |
| Chat entre utilisateurs | modération, signalement, responsabilité juridique |
| Mode hors ligne | double la complexité de toute l'application |

## Estimation

| Champ | Valeurs |
| --- | --- |
| Complexité | Small, Medium ou Large |
| Charge estimée | en heures ou en jours-homme, obligatoire pour chaque story |
| Hypothèses | utile quand l'estimation dépend d'un inconnu |

L'estimation mesure l'ampleur, elle ne fixe pas le prix : le prix suit `regles-commerciales.md`, parmi les fichiers privés.

## Validation de la liste

- Présenter le nombre de stories, la charge totale et la répartition Small, Medium, Large.
- Demander s'il manque des stories, si les priorités sont bonnes et si les estimations paraissent réalistes.
