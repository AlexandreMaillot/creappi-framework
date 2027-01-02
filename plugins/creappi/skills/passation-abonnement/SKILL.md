---
name: passation-abonnement
description: Exporte ce qu'un projet Claude perd au changement d'abonnement, tâches, pages et environnement cloud compris, quand l'utilisateur change de compte.
---

# Passation d'un projet Claude vers un autre abonnement

Quand on change d'abonnement Claude, le code (GitHub, GitLab) suit, mais pas la partie « projet » : instructions, mémoire du projet, fils, cartes de décision, tâches programmées, environnement cloud, pages publiées, fichiers du projet. Ce skill en fait des zips avec une note « reprendre », et deux Markdown à télécharger à part : les tâches programmées à recréer, et ce qui manque avec ce que l'utilisateur doit faire. Il marche pour n'importe quel projet : il lit le dépôt, le tableau et la mémoire du projet courant, rien n'est écrit en dur.

## Quand le lancer

- Vers **80 à 85 % de la limite d'usage**, jamais à la dernière minute : l'export lui-même consomme (lecture de la mémoire et des fils), et il faut de la marge pour laisser les fils pousser leur code.
- À un **moment calme** : aucun fil au milieu d'un code pas poussé, idéalement juste après une fusion.
- On peut le relancer autant de fois qu'on veut (par exemple une fois tôt, une fois juste avant de changer) : c'est le dernier export qui compte, chaque export porte sa date.
- Le dire à l'utilisateur en une phrase au début si c'est son premier export.

## Étapes

Poster une liste d'étapes (checklist) au début et la tenir à jour. Écrire en français simple, sans jargon.

### 1. Préparer le dossier

- Savoir vers quel abonnement on part : lire `/mnt/project-files/passation/exports.md`, une ligne par export : date, compte de départ, compte d'arrivée, zips `tout-…`. Les comptes portent le nom que l'utilisateur leur donne. Compte d'arrivée inconnu : le demander, une fois. Fichier absent : le créer d'après la mémoire et les anciens exports, et dire ce qui est déduit.
- En tirer les exports que le compte d'arrivée n'a pas : tous ceux dont il n'est ni le départ ni l'arrivée, depuis sa dernière ligne (tous, s'il n'en a aucune). Avec trois abonnements, le dernier export seul ne suffit pas : ce qui est allé du premier au deuxième manque au troisième.
- Ajouter la ligne de cet export à la fin. `exports.md` part avec la passation.
- Dossier de travail hors des fichiers du projet, par exemple `/home/user/export/`, avec `memoire-projet-claude/`.
- **Le nom du projet est sur chaque zip**, dans le nom du fichier et dans le dossier qu'il contient : l'utilisateur télécharge les exports de plusieurs projets au même endroit. `<projet>` = ce nom, en minuscules, sans accents ni espaces.
- Sortie, dans `/mnt/project-files/passation/`, tout daté du jour :
  - `passation-<projet>-<AAAA-MM-JJ>.zip`, qui contient un seul dossier du même nom ;
  - `fichiers-nouveaux-<projet>-<AAAA-MM-JJ>-1.zip`, `-2.zip`…, qui contiennent un dossier `fichiers-du-projet-<projet>/`, et `fichiers-transmis.md` (étape 11) ;
  - `taches-programmees-a-recreer-<projet>-<AAAA-MM-JJ>.md` (étape 6) ;
  - `ce-qui-manque-et-a-faire-<projet>-<AAAA-MM-JJ>.md` (étape 10) ;
  - `tout-<projet>-<AAAA-MM-JJ>-<i>-sur-<n>.zip`, qui regroupent tout ce qui précède (étape 13).
- Ne jamais écraser ni supprimer un export d'une autre date. Seuls `fichiers-transmis.md` et `exports.md` sont réécrits : ils cumulent tous les exports.

### 2. Mémoire du projet Claude

- `memory_list` sans argument pour trouver le dossier de mémoire du projet (souvent `/channel_private/`), puis `memory_list` sur ce dossier avec `include_preview: true`.
- Copier **chaque** fichier, index compris, avec `memory_read` puis `Write` au même nom dans `memoire-projet-claude/`, **à l'identique**, sans la ligne d'en-tête `[updated: …] [version: …]` que l'outil ajoute.
- Mémoire volumineuse (plus de ~30 Ko au total) : confier la copie à deux ou trois sous-agents `general-purpose` en parallèle, chacun une liste de fichiers, consigne « copie fidèle caractère par caractère, ne modifie jamais la mémoire, réponds la taille `wc -c` de chaque fichier ».
- Vérifier : nombre de fichiers égal à la liste, tailles égales à celles de `memory_list` à un octet près (saut de ligne final).
- Ne jamais copier un dossier de mémoire personnel du compte (`/account/`) sans que l'utilisateur le demande.

### 3. Instructions du projet

- Recopier **mot pour mot** le bloc des instructions du projet (dans le contexte de session) dans `instructions-du-projet.md`, avec en tête : où le recoller dans le nouveau projet.

### 4. État des fils

- `list_threads` (limit 100). Garder : les fils en `working`, `blocked`, `review_ready`, et les fils `done` non résolus des 3 derniers jours.
- Pour chacun, `read_thread` limit 3 à 5 : dernière checklist, carte de décision ouverte (`ask_decision` sans `decide` après), ce qu'il attend de l'utilisateur, branche citée.
- Écrire `etat-des-lieux.md` : tableau « fil · où il en est · ce qu'il attend de toi · branche », puis fils terminés restés ouverts, cartes ouvertes, ce qui tourne sur l'ordinateur de l'utilisateur (sessions Remote Control, worktrees). Dater l'export à l'heure locale de l'utilisateur.

### 5. PR, branches, tickets

- Dépôt : `git remote -v` du dépôt attaché (ou les dépôts du projet). GitHub : `gh api` en REST seulement.
  - PR ouvertes : `gh api "repos/<owner>/<repo>/pulls?state=open&per_page=100"` (numéro, titre, branche, brouillon, date).
  - Branches actives : `git fetch` puis `git for-each-ref --sort=-committerdate refs/remotes/origin` (les 25 plus récentes) et, pour chacune hors PR, `git log --no-merges -3 origin/<b> ^origin/<principale>` pour dire ce qu'elle porte.
  - Tickets : `gh api "repos/<owner>/<repo>/issues?state=open&per_page=100&sort=updated"` en écartant les PR.
- GitLab : mêmes informations par les outils GitLab du projet.
- Écrire `pr-et-tickets.md` avec les liens.
- Le tableau (GitHub Project) n'est pas lisible depuis le cloud : donner son lien, lu dans la mémoire ou `.claude/*.json` du dépôt.

### 6. Tâches programmées

Elles appartiennent au compte : aucune ne suit.

- Charger l'outil qui liste les tâches programmées (`list_triggers`) par la recherche d'outils. Demander toutes celles du compte, pas seulement celles du projet, et suivre la pagination jusqu'au bout. Les tâches locales de l'application de bureau n'y sont pas : le dire. Sans cet outil, le dire aussi, et mettre la recopie à la main dans la liste de l'étape 10.
- Écrire `taches-programmees-a-recreer-<projet>-<AAAA-MM-JJ>.md` :
  - un mode d'emploi : remettre d'abord la mémoire, les fichiers et les connecteurs, puis coller un message tout prêt qui demande de recréer les tâches une par une, sans les exécuter, puis couper les anciennes pour ne rien recevoir en double ;
  - un tableau : numéro, nom, rythme en heure locale, état (active ou en pause), prochain passage, fil ou projet d'origine ;
  - un tableau de ce qu'il faut avant chaque tâche : connecteurs, sites à autoriser, ordinateur allumé, fichiers et notes de mémoire lus ;
  - ce qui sera à remplacer dans les consignes : adresses de pages publiées, identifiants de fils. Dire aussi ce qui ne change pas ;
  - pour chaque tâche : horaire exact (cron et fuseau, ou date unique), modèle et dossier local s'il y en a, puis la consigne mot pour mot dans un bloc à quatre accents graves, car une consigne peut contenir elle-même des blocs à trois.
- Une tâche en pause reste en pause. Une date unique déjà passée n'est pas à recréer.
- Ne jamais recopier un jeton ou un indice de jeton renvoyé par l'outil.
- Relire : autant de consignes que de tâches listées, texte identique à celui de l'outil.

### 7. Environnement cloud

Il appartient au compte, avec ses secrets : il ne suit pas, et sans lui les fils perdent leurs accès.

- Charger `list_environments` et `get_environment` par la recherche d'outils. Lire celui de la session, puis chacun des autres. Lecture seule : ne créer, modifier ni changer aucun environnement. Sans ces outils, le dire, et mettre le relevé à la main dans la liste de l'étape 10.
- Écrire `environnement-cloud.md` :
  - pour l'environnement du projet, un tableau : niveau d'accès au réseau, gestionnaires de paquets et serveurs MCP autorisés ou non, script de démarrage, noms des variables, secrets réseau (site, en-tête, type) ;
  - la liste complète des sites autorisés, un par ligne dans un bloc à copier ;
  - le script de démarrage mot pour mot, s'il y en a un et si l'outil le donne ; sinon, dire de le copier dans les réglages ;
  - les autres environnements du compte, en un tableau plus court ;
  - les étapes pour le refaire, avec les noms actuels des menus, lus dans la documentation de l'environnement (`read_documentation`) et pas de mémoire ;
  - pour chaque secret : à quoi il sert, où en créer un nouveau, et le champ où l'utilisateur le colle lui-même, jamais dans une conversation ;
  - les connecteurs du compte (connectés, installés mais pas connectés), les plugins et leurs dépôts, les dossiers de l'ordinateur autorisés.
- Jamais la valeur d'un secret ni d'une variable : seulement leur nom et leur site. Ne pas chercher ces valeurs dans la session (variables du conteneur, fichiers de configuration). Un secret écrit en dur dans un script de démarrage devient « [retiré] ».
- Dire à l'utilisateur de retrouver ces valeurs chez lui avant de quitter l'ancien compte : elles ne se relisent pas dans Claude.

### 8. Pages publiées

Elles restent dans l'ancien compte, et leur texte n'est souvent nulle part ailleurs.

- `list_project_artifacts` pour les trouver toutes, puis les trier :
  - source déjà dans les fichiers du projet ou dans le dépôt : un lien suffit ;
  - texte sans autre copie : à copier en entier pour l'étape 10 ;
  - page que l'utilisateur a déclarée confidentielle (instructions, mémoire ou consigne d'une tâche) : ne pas la copier, donner le lien et lui demander de la télécharger lui-même.
- Document Claude Docs : l'exporter en `.docx` avec tous ses onglets, puis `pandoc -f docx -t gfm --wrap=none`. Le texte reste fidèle sans être retapé, ce que ne garantit pas une recopie à la main.
- Page HTML : enregistrer sa source, ou en extraire le texte si c'est le texte qui compte.

### 9. Note « reprendre »

Écrire `REPRENDRE.md` :
- ce qui suit tout seul (dépôt, mémoire versionnée du dépôt comme `aidd_docs/memory` ou `CLAUDE.md`, plugins d'un fork) et ce qui ne suit pas ;
- étapes dans l'ordre : relancer l'export avant de partir, connecter GitHub et les plugins sur le nouveau compte, refaire l'environnement cloud (`environnement-cloud.md`), créer le projet et coller les instructions, remettre la mémoire (le message de l'étape 14 a déjà fait lire le zip ; demander « recopie chaque fichier de `memoire-projet-claude/` dans la mémoire du projet, au même nom, sans rien changer »), rouvrir l'ancien projet de l'autre abonnement s'il existe (il a déjà les anciens fichiers) au lieu d'en créer un, décompresser les zips de fichiers nouveaux et remettre le contenu de `fichiers-du-projet-<projet>/` (pas le dossier lui-même) dans `/mnt/project-files/`, aux mêmes chemins, et garder `fichiers-transmis.md` dans `passation/`, relier l'ordinateur, recréer les tâches programmées puis couper les anciennes ;
- aucune étape ne demande à l'utilisateur de joindre un zip : le nouveau Claude les lit sur son ordinateur (étape 14) ;
- les dates des prochaines semaines à ne pas manquer (tâches, parutions, échéances) ;
- un modèle de message pour relancer un fil, et un tableau « travail · branche · fichier de mémoire à lire · prochaine étape » ;
- le contenu du zip.

La mémoire versionnée du dépôt n'est pas copiée : un fichier de renvoi (`memoire-du-depot.md`) avec ses liens suffit.

### 10. Ce qui manque et ce que l'utilisateur doit faire

Écrire `ce-qui-manque-et-a-faire-<projet>-<AAAA-MM-JJ>.md`, en trois parties :

1. Ce que l'utilisateur doit faire, en cases à cocher et dans l'ordre : avant de partir, sur le nouveau compte, les actions avec une date limite, puis les réponses et validations que les fils attendent de lui (étape 4), avec le lien ou le fichier utile à chaque ligne.
2. Ce qui manque dans les zips, en tableau « quoi, pourquoi, où le trouver » : conversations des fils, préférences personnelles, connexions, valeurs des secrets et des variables, pages confidentielles, ce qui n'existe que sur son ordinateur.
3. Le texte complet des pages sans autre copie (étape 8), avec un sommaire et le lien d'origine de chacune. Signaler en tête celles qu'une décision plus récente contredit, sans changer leur texte.

### 11. Fichiers du projet (seulement les nouveaux) et skills personnels

Ne jamais renvoyer un fichier que l'abonnement d'arrivée a déjà : l'envoi doit être court. Les exports qu'il n'a pas (étape 1) partent avec leurs anciens zips, sans les refaire ; un zip disparu se dit dans la liste de l'étape 10. La liste `fichiers-transmis.md` (une ligne par fichier : empreinte du contenu, chemin) dit ce qui a déjà été transmis, dans un sens ou dans l'autre.

1. **Retrouver ce qui a été transmis** : `/mnt/project-files/passation/fichiers-transmis.md`. S'il manque, prendre les zips de fichiers des passations précédentes dans `passation/`. S'il n'y a ni l'un ni l'autre, c'est un premier export : le dire, tout part.
2. **Écrire les exclusions** dans un fichier `motif | raison`, une par ligne, d'après les notes de chaque dossier : versions dépassées, brouillons, caches, copies, planches de travaux fusionnés, vidéos sources quand la version à publier est là, rendus qu'un script du projet refait. Vérifier que ce script existe avant d'écarter un rendu ; sinon l'écrire dans `REPRENDRE.md`.
3. **Regarder le tri**, sans rien zipper :
   ```bash
   python3 -I <dossier du skill>/scripts/trier_fichiers.py /mnt/project-files/ \
     --deja /mnt/project-files/passation/fichiers-transmis.md \
     --exclure /home/user/exclure.txt --liste /home/user/export/fichiers-transmis.md
   ```
   `--deja` se répète et accepte aussi un ancien zip. Un dossier lourd et inattendu : l'ouvrir, puis compléter les exclusions.
4. **Zipper** : la même commande avec `--zips /home/user/zips --projet <projet>`. Chaque zip fait au plus 180 Mo et s'ouvre seul. La liste est réécrite, avec les fichiers écartés et leur raison.
5. Copier les zips dans `passation/`, la liste dans `passation/fichiers-transmis.md` (et elle part aussi dans le zip des notes), puis relire les copies (`cmp`).

Les empreintes ignorent les métadonnées des images et des vidéos : le dossier du projet en ajoute à l'écriture, la taille d'un même fichier y change. Ne pas comparer par taille ni par date.

- Copier dans `skills-personnels/`, dans le dossier de travail, les skills que l'utilisateur a créés sur son compte, s'ils sont lisibles dans la session. Ceux d'un plugin publié n'ont pas besoin de copie.

### 12. Aucun secret

- Avant de zipper : `grep -rniE 'ghp_|github_pat_|glpat-|sk-ant-|AIza|BEGIN (RSA|OPENSSH) PRIVATE KEY|password *[:=]'` sur le dossier, sur les fichiers du projet et sur les deux Markdown. Retirer toute ligne trouvée (remplacer par « [retiré] ») et le dire.
- Ne jamais copier `.env`, `key.properties`, keystore, jetons.

### 13. Zipper et livrer

- Copier le dossier de travail, les deux Markdown compris, sous le nom `passation-<projet>-<AAAA-MM-JJ>/`, puis `zip -qr` de ce dossier vers le chemin de sortie. Vérifier la taille, l'intégrité (`unzip -tq`), et que le nom du projet est sur chaque zip et sur son dossier.
- Copier aussi les deux Markdown à côté des zips : ils se lisent sans rien décompresser.
- Regrouper pour le téléchargement : ranger tous les fichiers de cet export, `fichiers-transmis.md` compris, dans le moins de zips possible, `tout-<projet>-<AAAA-MM-JJ>-<i>-sur-<n>.zip`, chacun sous 390 Mo (au-delà, le nouveau Claude ne peut pas le lire sur l'ordinateur). Le numéro 1 porte la passation et les Markdown. `zip -0 -j` : le contenu est déjà compressé. Vérifier par `unzip -tq` et que chaque fichier y est une seule fois. Un fichier de l'export refait ensuite : refaire le regroupement qui le porte.

### 14. Donner le message à copier

L'utilisateur télécharge les zips, puis colle un message dans le nouveau projet. Il n'y joint aucun fichier lourd : le nouveau Claude les lit dans le dossier Téléchargements de l'ordinateur.

- Joindre à la réponse (`attached_outputs`) les deux Markdown, le zip `tout-…` du jour, et ceux des exports que le compte d'arrivée n'a pas (étape 1). Ne rien copier soi-même sur l'ordinateur.
- Commencer la réponse par le message à copier, dans un bloc de code, avec les vrais noms, du plus ancien au plus récent :
  ```text
  Je reprends le projet <projet> depuis un autre abonnement. Les zips de la passation sont sur mon ordinateur, dans Téléchargements (~/Downloads). Ne me demande pas de les joindre : demande l'accès à ce dossier en lecture seule et lis-les là-bas.

  Dans cet ordre :
  1. <tout-…-1-sur-n.zip>
  2. <tout-…-1-sur-1.zip>

  Vérifie d'abord qu'ils y sont tous, sinon dis-moi lequel manque. Copie-les dans ta machine un par un avec device_stage_files, hors de /mnt/project-files/, et décompresse-les, avec les zips qu'ils contiennent. Ouvre ensuite le REPRENDRE.md de l'export du <date> et suis-le : là où il me demande de joindre un zip, prends celui que tu as déjà. Remets les fichiers du projet du plus ancien export au plus récent : le plus récent prime, et un fichier modifié ici depuis reste. Ne supprime rien sur mon ordinateur. Ne recrée aucune tâche programmée et ne relance aucun travail sans mon accord.
  ```
- Dire ensuite, en une ligne : télécharger les zips sur l'ordinateur, y ouvrir l'application Claude avec le nouveau compte, coller le message, puis accepter l'accès à Téléchargements.
- Puis, en court : les exports couverts, ce qui manque encore, ce qu'il doit télécharger lui-même, les cartes ouvertes, et qu'il faut relancer l'export si des fils travaillent encore.
- Laisser le fil ouvert : l'utilisateur relira.

## Pièges

- L'ancien projet garde les fichiers écartés : rien n'est supprimé, seulement pas renvoyé.
- Les fils continuent de travailler pendant l'export : l'état des lieux est une photo, le dire.
- Une session sur l'ordinateur de l'utilisateur (Remote Control) s'arrête avec l'ancien abonnement : le noter dans l'état des lieux.
- Ne rien fusionner, pousser ni déplacer pendant l'export : c'est une lecture seule, sauf l'écriture des fichiers de `passation/`. Aucune tâche programmée n'est créée, modifiée ni coupée.
