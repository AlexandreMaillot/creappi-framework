# Réglages de l'entreprise

Le bloc `company` de `~/.claude/creappi.json` remplit les pages légales et la clé de signature. Il reste sur le Mac et ne va jamais dans un dépôt.

| Clé | Case du gabarit | Exemple |
| --- | --- | --- |
| `name` | `COMPANY_NAME` | `Ma Société` |
| `siret` | `COMPANY_SIRET` | `000 000 000 00000` |
| `legalForm` | `COMPANY_LEGAL_FORM` | `Micro-entrepreneur` |
| `address` | `COMPANY_ADDRESS` | `Ville, Pays` |
| `email` | `COMPANY_EMAIL` | `contact@exemple.fr` |
| `phone` | `COMPANY_PHONE` | `+33 0 00 00 00 00` |
| `publisher` | `COMPANY_PUBLISHER` | `Prénom, Fondateur` |
| `dname` | aucune, sert à la clé Android | `CN=Ma Société, O=Ma Société, C=FR` |

La clé `workspaceDir` du même fichier donne le dossier où créer les projets.
