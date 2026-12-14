# Noms du projet

Tous les noms se déduisent du slug technique, au format `^[a-z][a-z0-9_]*$`. Un dépôt nommé avec des tirets donne un slug avec des underscores.

| Élément | Format | Exemple avec `mon_app` |
| --- | --- | --- |
| App | `apps/<slug>_app` | `apps/mon_app_app` |
| API | `apps/<slug>_api` | `apps/mon_app_api` |
| Paquet commun | `packages/core_package` | identique |
| ID Android | `com.creappi.<slug>` | `com.creappi.mon_app` |
| Bundle ID iOS | `com.creappi.<slug sans underscore>` | `com.creappi.monapp` |
| Projet Firebase | `creappi-<slug avec tirets>-dev` | `creappi-mon-app-dev` |
| Nom affiché Firebase | `<slug sans underscore> dev` | `monapp dev` |
| Service Cloud Run | `<slug avec tirets>-api` | `mon-app-api` |
| Clé de signature | alias `<slug>_keystore` | `mon_app_keystore` |

- Un bundle ID iOS refuse les underscores.
- Un identifiant de projet Firebase fait 30 caractères au plus : au-delà, proposer un slug raccourci pour ce seul identifiant.
- Very Good CLI crée trois flavors, dont les ID finissent par `.dev` (development), `.stg` (staging) et rien (production).
- `lib/main.dart` n'existe pas : le point d'entrée est toujours `lib/main_<flavor>.dart`.
