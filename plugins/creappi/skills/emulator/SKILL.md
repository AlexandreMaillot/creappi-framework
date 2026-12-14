---
name: emulator
description: 'Démarre l''émulateur Android avec le clavier du Mac en AZERTY, affiche son écran en direct dans un onglet de navigateur, et y lance l''app du projet prête à essayer. Utiliser quand l''utilisateur demande d''ouvrir, lancer, afficher ou piloter l''émulateur, ou de lancer, relancer, tester ou essayer l''app ou un changement sur l''émulateur (« lance sur l''émulateur », « je veux tester sur l''ému »). Sur le Mac ; un fil cloud relié au Mac le démarre par Remote Control et l''affiche dans son propre navigateur intégré.'
---

# Émulateur Android

L'émulateur s'affiche en direct grâce à `ws-scrcpy` et se pilote via le serveur MCP
`mobile` (`@mobilenext/mobile-mcp`).

## Où il tourne

Sur le Mac de l'utilisateur : il faut l'émulateur, `adb`, `ws-scrcpy` et le serveur MCP
`mobile` de la machine. Une session cloud reliée au Mac (fil de projet) passe par une
session Remote Control pour les étapes 1 à 3, puis ouvre le flux elle-même (étape 4). Une
session cloud sans Mac relié dit qu'il se lance sur le Mac et s'arrête.

## Réglages

Lire le bloc `emulator` de `.claude/creappi.json` à la racine du projet, sinon celui de
`~/.claude/creappi.json` (réglages de la machine), clé par clé. Sans valeur, le défaut :

| Clé | Rôle | Défaut |
| --- | --- | --- |
| `avd` | AVD lancé quand aucun émulateur ne tourne | le premier listé par `flutter emulators` |
| `wsScrcpyDir` | dossier `dist` de ws-scrcpy | `~/tools/ws-scrcpy/dist` |
| `port` | port de ws-scrcpy | `8000` |
| `appDir` | dossier de l'app Flutter, depuis la racine du dépôt | l'app trouvée dans le dépôt |
| `appId` | identifiant Android du flavor lancé | lu dans `android/app/build.gradle*` |
| `buildCommand` | commande de compilation, lancée dans `appDir` | `flutter build apk --debug` avec le flavor et la cible du projet |
| `apk` | APK produit, depuis `appDir` | celui qu'annonce la compilation |

Exemple :

```json
{ "emulator": { "avd": "Pixel_9_Captures", "wsScrcpyDir": "~/tools/ws-scrcpy/dist", "port": 8000 } }
```

Un AVD demandé par l'utilisateur passe avant la config.

## Ouvrir ou afficher l'émulateur

1. **Vérifier si l'émulateur tourne déjà** (`adb devices`).
   - S'il n'y a aucun `emulator-*` en état `device`, activer d'abord le clavier du Mac
     (section « Clavier du Mac »), puis lancer l'AVD en arrière-plan :
     `flutter emulators --launch <avd>`, et attendre que
     `adb shell getprop sys.boot_completed` rende `1`.
2. **Vérifier si `ws-scrcpy` écoute déjà sur le port**
   (`curl -s -o /dev/null -w "%{http_code}" http://localhost:<port>/`).
   - Si le port ne répond pas `200`, démarrer le serveur en arrière-plan dans
     `<wsScrcpyDir>` avec `npm start`.
3. **Construire l'adresse complète du flux** (`<udid>` : l'ID réel retourné par
   `adb devices`, par exemple `emulator-5554`), toujours celle-ci, paramètres compris :
   `http://localhost:<port>/#!action=stream&udid=<udid>&player=webcodecs&ws=ws%3A%2F%2Flocalhost%3A<port>%2F%3Faction%3Dproxy-adb%26remote%3Dtcp%253A8886%26udid%3D<udid>&fitToScreen=true&captureKeyboard=true`
   Jamais la page d'accueil de ws-scrcpy ni un lien de sa liste d'appareils : ils partent
   avec le lecteur `mse`, sans ajustement à l'écran ni clavier capturé.
4. **Qui ouvre le flux.** L'onglet s'ouvre dans la session à qui l'utilisateur parle, jamais
   dans une session Remote Control : son navigateur intégré n'est pas visible pour lui.
   - **Session Remote Control** (lancée depuis un fil de projet, ou `browser.show()` répond
     `false`) : ne rien ouvrir, même avec des outils `Claude_Browser`. Rendre l'adresse
     complète dans le compte rendu, après avoir vérifié que le port répond `200` et que
     l'udid est en état `device`. Le fil qui l'a lancée ouvre l'adresse.
   - **Fil de projet relié au Mac** : si l'émulateur tourne déjà (tester l'adresse dans le
     navigateur intégré : la page ws-scrcpy montre les boutons Power, Home…), l'ouvrir
     directement, sans Remote Control. Sinon lancer une session Remote Control pour les
     étapes 1 à 3 seulement, puis ouvrir l'adresse qu'elle rend.
   - **Session sur le Mac que l'utilisateur regarde** (Claude Desktop, Claude Code local) :
     ouvrir elle-même.
   Pour ouvrir :
   - Lire le skill `anthropic-skills:built-in-browser`, puis charger les outils
     `Claude_Browser` en un seul appel ToolSearch (préfixe complet). Ne pas utiliser Claude in
     Chrome sauf demande explicite.
   - Lister les onglets. Si l'un pointe déjà sur `localhost:<port>`, le passer au premier plan
     **et le faire naviguer vers l'adresse complète** (un onglet resté sur une autre adresse
     garde son lecteur) ; sinon ouvrir l'adresse complète dans un nouvel onglet.
   - Appeler `browser.show()`. S'il répond `false`, le dire et donner le geste : ouvrir ce fil
     (ou cette conversation) dans Claude Desktop sur le Mac, puis Cmd+Shift+B ou l'icône globe.
   - En dernier recours seulement (aucun navigateur intégré nulle part) : `open '<adresse>'`,
     puis donner le lien.
5. **Rendre compte en une ou deux phrases** : AVD, udid, port, ce qui a été démarré, et
   l'onglet ouvert (ou, en Remote Control, l'adresse complète à ouvrir). Ne pas affirmer que l'utilisateur voit le panneau.

## Clavier du Mac dans la fenêtre de l'émulateur

L'utilisateur tape avec le clavier de son Mac, en AZERTY, sans avoir à le demander. Deux
réglages, gardés d'un lancement à l'autre :

1. **L'émulateur accepte le clavier du Mac** : `hw.keyboard=yes` dans
   `~/.android/avd/<avd>.avd/config.ini`. La valeur `no` fait ignorer toutes les frappes.
   - Remplacer la ligne `hw.keyboard` (l'ajouter si elle manque) **émulateur éteint**, puis
     démarrer à froid : `flutter emulators --launch <avd> --cold`.
   - Si l'émulateur tourne déjà avec `no`, prévenir l'utilisateur avant de redémarrer : l'app
     en cours se ferme. Arrêter avec `adb -s <udid> emu kill`.
2. **Android ne retraduit pas les touches** : l'émulateur envoie déjà la lettre tapée sur
   l'AZERTY, comme si elle venait d'un clavier américain. Avec la disposition physique
   « Français », Android la traduit une seconde fois et A donne Q.
   - `adb shell am start -a android.settings.HARD_KEYBOARD_SETTINGS`, ouvrir `qwerty2`, puis
     « Français (France) », et choisir la disposition « Anglais (États-Unis) ». La langue du
     clavier reste le français.

Vérifier avant de rendre la main, jamais pendant que l'utilisateur essaie l'app : ouvrir la
recherche des Paramètres (`adb shell am start -a android.settings.SETTINGS`), toucher le
champ, lancer `adb emu event text aqzwm10` et lire la capture. Attendu : `aqzwm10`. Le résultat
`qawz,` veut dire que le réglage 2 manque.

Si seule une pastille « FR » s'affiche à la place du clavier Android, c'est normal avec un
clavier physique : la toucher, puis « Afficher le clavier à l'écran ».

## Clavier dans l'onglet

- `captureKeyboard=true` dans l'URL coche « Capture keyboard » dès l'ouverture : les frappes
  du clavier du Mac partent vers l'émulateur.
- `ws-scrcpy` peut être modifié localement (`src/app/googDevice/KeyInputHandler.ts` du dépôt
  ws-scrcpy, parent de `<wsScrcpyDir>`) pour envoyer le caractère tapé (AZERTY) et non la
  position physique de la touche. Les lettres accentuées ne passent pas (clavier virtuel
  US) : les saisir avec `adb shell input text` ou le MCP `mobile`.
- Après une mise à jour de `ws-scrcpy` (`git pull`), vérifier que cette modification est
  toujours là, puis `npm run dist`.

## Lancer l'app du projet

Quand la demande est de lancer ou d'essayer l'app ou un changement :

1. **Lire la mémoire du projet** sur l'émulateur et les données de test (comptes, base de test,
   pièges de version) avant d'installer quoi que ce soit.
2. **Prendre le bon code** : le dépôt principal s'il est sur la bonne branche et à jour, sinon un
   worktree dans `../worktrees/`. Pour essayer plusieurs branches non fusionnées ensemble, les
   réunir dans ce worktree, en local seulement, sans pousser.
3. **Compiler et installer** : `buildCommand` dans `appDir`, puis
   `adb -s <udid> install -r <apk>`. Si l'installation est refusée (signature ou version plus
   ancienne), demander avant de désinstaller : les données locales de l'app sont perdues.
4. **Ouvrir l'app** :
   `adb shell am start -n "$(adb shell cmd package resolve-activity --brief <appId> | tail -1)"`.
5. **Vérifier le compte et la base affichés** avant toute écriture. Un compte relié à plusieurs
   bases peut s'ouvrir sur une base de client, et y revenir à chaque redémarrage.

## Préparer un essai

Quand l'utilisateur veut des données et un scénario :

- Écrire les données seulement dans la base de test que le projet ou l'utilisateur désigne. Créer
  des fiches nouvelles, reconnaissables à leur nom, sans modifier l'existant, et vérifier dans le
  code le nom exact des collections que lit l'app.
- Jouer soi-même le scénario en entier avant de le donner, et n'annoncer que les valeurs vues à
  l'écran.
- Rendre le scénario pas à pas, avec la valeur attendue à chaque étape, les précautions en tête et
  la liste de ce qui a été écrit. Laisser l'app ouverte sur l'écran de départ.
- Proposer de retirer les données quand l'utilisateur a fini.
- Dès que l'utilisateur a la main, ne plus toucher à l'écran sans le prévenir.

## Piloter l'émulateur (MCP `mobile`)

- Utiliser les outils du serveur MCP `mobile` (`mobile_list_available_devices`,
  `mobile_list_elements_on_screen`, `mobile_click_on_screen_at_coordinates`,
  `mobile_take_screenshot`, etc.).
- Ne jamais relancer un second émulateur ou un second serveur `ws-scrcpy` si l'existant
  répond déjà.
- Sans le MCP `mobile`, piloter avec `adb shell input` et lire l'écran avec
  `adb exec-out screencap -p`. Ne pas appeler `uiautomator dump` en boucle sur une app Flutter :
  elle se fige (« ne répond pas ») et le blocage passe à tort pour un bug de l'app.
