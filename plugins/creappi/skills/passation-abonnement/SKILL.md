---
name: passation-abonnement
description: Exporte ce qu'un projet Claude perd au changement d'abonnement, tâches programmées et pages comprises, quand l'utilisateur change de compte.
---

# Passation d'un projet Claude vers un autre abonnement

Quand on change d'abonnement Claude, le code (GitHub, GitLab) suit, mais pas la partie « projet » : instructions, mémoire du projet, fils, cartes de décision, tâches programmées, pages publiées, fichiers du projet. Ce skill en fait des zips avec une note « reprendre », et deux Markdown à télécharger à part : les tâches programmées à recréer, et ce qui manque avec ce que l'utilisateur doit faire. Il marche pour n'importe quel projet : il lit le dépôt, le tableau et la mémoire du projet courant, rien n'est écrit en dur.

## Quand le lancer

- Vers **80 à 85 % de la limite d'usage**, jamais à la dernière minute : l'export lui-même consomme (lecture de la mémoire et des fils), et il faut de la marge pour laisser les fils pousser leur code.
- À un **moment calme** : aucun fil au milieu d'un code pas poussé, idéalement juste après une fusion.
- On peut le relancer autant de fois qu'on veut (par exemple une fois tôt, une fois juste avant de changer) : c'est le dernier export qui compte, chaque export porte sa date.
- Le dire à l'utilisateur en une phrase au début si c'est son premier export.

## Étapes

Poster une liste d'étapes (checklist) au début et la tenir à jour. Écrire en français simple, sans jargon.

### 1. Préparer le dossier

- Dossier de travail hors des fichiers du projet, par exemple `/home/user/export/`, avec `memoire-projet-claude/`.
- Sortie, dans `/mnt/project-files/passation/`, tout daté du jour (nom du projet en minuscules, sans espaces) :
  - `passation-<projet>-<AAAA-MM-JJ>.zip` ;
  - `fichiers-du-projet-<AAAA-MM-JJ>.zip` (étape 10) ;
  - `taches-programmees-a-recreer-<AAAA-MM-JJ>.md` (étape 6) ;
  - `ce-qui-manque-et-a-faire-<AAAA-MM-JJ>.md` (étape 9).
- Ne jamais écraser ni supprimer un export d'une autre date.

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

- Charger l'outil qui liste les tâches programmées (`list_triggers`) par la recherche d'outils. Demander toutes celles du compte, pas seulement celles du projet, et suivre la pagination jusqu'au bout. Les tâches locales de l'application de bureau n'y sont pas : le dire. Sans cet outil, le dire aussi, et mettre la recopie à la main dans la liste de l'étape 9.
- Écrire `taches-programmees-a-recreer-<AAAA-MM-JJ>.md` :
  - un mode d'emploi : remettre d'abord la mémoire, les fichiers et les connecteurs, puis coller un message tout prêt qui demande de recréer les tâches une par une, sans les exécuter, puis couper les anciennes pour ne rien recevoir en double ;
  - un tableau : numéro, nom, rythme en heure locale, état (active ou en pause), prochain passage, fil ou projet d'origine ;
  - un tableau de ce qu'il faut avant chaque tâche : connecteurs, sites à autoriser, ordinateur allumé, fichiers et notes de mémoire lus ;
  - ce qui sera à remplacer dans les consignes : adresses de pages publiées, identifiants de fils. Dire aussi ce qui ne change pas ;
  - pour chaque tâche : horaire exact (cron et fuseau, ou date unique), modèle et dossier local s'il y en a, puis la consigne mot pour mot dans un bloc à quatre accents graves, car une consigne peut contenir elle-même des blocs à trois.
- Une tâche en pause reste en pause. Une date unique déjà passée n'est pas à recréer.
- Ne jamais recopier un jeton ou un indice de jeton renvoyé par l'outil.
- Relire : autant de consignes que de tâches listées, texte identique à celui de l'outil.

### 7. Pages publiées

Elles restent dans l'ancien compte, et leur texte n'est souvent nulle part ailleurs.

- `list_project_artifacts` pour les trouver toutes, puis les trier :
  - source déjà dans les fichiers du projet ou dans le dépôt : un lien suffit ;
  - texte sans autre copie : à copier en entier pour l'étape 9 ;
  - page que l'utilisateur a déclarée confidentielle (instructions, mémoire ou consigne d'une tâche) : ne pas la copier, donner le lien et lui demander de la télécharger lui-même.
- Document Claude Docs : l'exporter en `.docx` avec tous ses onglets, puis `pandoc -f docx -t gfm --wrap=none`. Le texte reste fidèle sans être retapé, ce que ne garantit pas une recopie à la main.
- Page HTML : enregistrer sa source, ou en extraire le texte si c'est le texte qui compte.

### 8. Note « reprendre »

Écrire `REPRENDRE.md` :
- ce qui suit tout seul (dépôt, mémoire versionnée du dépôt comme `aidd_docs/memory` ou `CLAUDE.md`, plugins d'un fork) et ce qui ne suit pas ;
- étapes dans l'ordre : relancer l'export avant de partir, connecter GitHub et les plugins sur le nouveau compte, créer le projet et coller les instructions, remettre la mémoire (joindre le zip et demander « recopie chaque fichier de `memoire-projet-claude/` dans la mémoire du projet, au même nom, sans rien changer »), remettre les fichiers du projet, relier l'ordinateur, recréer les tâches programmées puis couper les anciennes ;
- les dates des prochaines semaines à ne pas manquer (tâches, parutions, échéances) ;
- un modèle de message pour relancer un fil, et un tableau « travail · branche · fichier de mémoire à lire · prochaine étape » ;
- le contenu du zip.

La mémoire versionnée du dépôt n'est pas copiée : un fichier de renvoi (`memoire-du-depot.md`) avec ses liens suffit.

### 9. Ce qui manque et ce que l'utilisateur doit faire

Écrire `ce-qui-manque-et-a-faire-<AAAA-MM-JJ>.md`, en trois parties :

1. Ce que l'utilisateur doit faire, en cases à cocher et dans l'ordre : avant de partir, sur le nouveau compte, les actions avec une date limite, puis les réponses et validations que les fils attendent de lui (étape 4), avec le lien ou le fichier utile à chaque ligne.
2. Ce qui manque dans les zips, en tableau « quoi, pourquoi, où le trouver » : conversations des fils, préférences personnelles, connexions, pages confidentielles, ce qui n'existe que sur son ordinateur.
3. Le texte complet des pages sans autre copie (étape 7), avec un sommaire et le lien d'origine de chacune. Signaler en tête celles qu'une décision plus récente contredit, sans changer leur texte.

### 10. Fichiers du projet et skills personnels

- `du -sh /mnt/project-files/` : s'ils existent, les mettre dans `fichiers-du-projet-<AAAA-MM-JJ>.zip` (en excluant `passation/`), à côté du premier. Ils ne suivent pas non plus.
- Au-delà de 100 Mo environ, séparer les images lourdes déjà utilisées (aperçus, captures, anciennes versions) dans `fichiers-du-projet-images-<AAAA-MM-JJ>.zip`, pour que l'essentiel reste facile à joindre. Vérifier que la somme des deux zips couvre tous les fichiers.
- Copier dans `skills-personnels/`, dans le dossier de travail, les skills que l'utilisateur a créés sur son compte, s'ils sont lisibles dans la session. Ceux d'un plugin publié n'ont pas besoin de copie.

### 11. Aucun secret

- Avant de zipper : `grep -rniE 'ghp_|github_pat_|glpat-|sk-ant-|AIza|BEGIN (RSA|OPENSSH) PRIVATE KEY|password *[:=]'` sur le dossier, sur les fichiers du projet et sur les deux Markdown. Retirer toute ligne trouvée (remplacer par « [retiré] ») et le dire.
- Ne jamais copier `.env`, `key.properties`, keystore, jetons.

### 12. Zipper et livrer

- `zip -qr` du dossier de travail vers le chemin de sortie, les deux Markdown compris. Vérifier la taille et l'intégrité (`unzip -tq`).
- Copier aussi les deux Markdown à côté des zips : ils se téléchargent et se lisent sans rien décompresser.
- Un message à l'utilisateur, les zips et les deux Markdown joints un par un (`attached_outputs`), qui dit : le contenu en une ligne par fichier, ce qu'il doit télécharger lui-même, le nombre de fils et de PR relevés, les cartes encore ouvertes, et qu'il faut relancer l'export juste avant le changement si des fils travaillent encore.
- Laisser le fil ouvert : l'utilisateur relira.

## Pièges

- Les fils continuent de travailler pendant l'export : l'état des lieux est une photo, le dire.
- Une session sur l'ordinateur de l'utilisateur (Remote Control) s'arrête avec l'ancien abonnement : le noter dans l'état des lieux.
- Ne rien fusionner, pousser ni déplacer pendant l'export : c'est une lecture seule, sauf l'écriture des fichiers de `passation/`. Aucune tâche programmée n'est créée, modifiée ni coupée.
