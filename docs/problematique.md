# Web en Temps Réel (WTR) — Projet pédagogique

## Introduction

Ce projet a pour but d'évaluer les connaissances acquises sur les vraies méthodes de web en temps réel : les SSE et les WebSockets. Thème libre ; un thème est proposé en fin de document pour ceux qui ne veulent pas chercher.

Certaines informations doivent passer par WebSocket, d'autres par SSE : la technique imposée est indiquée pour chaque fonctionnalité. Le projet se fait en groupe, sur le temps libre. Il est noté lors d'une étape de suivi en cours, puis en soutenance.

## Fonctionnalités (10 points)

### Rôle USER

- **Salon en direct (WebSocket, 2 points) :** en tant que « user », je dois pouvoir rejoindre un salon et y échanger des messages en temps réel avec les autres membres. Je vois qui est connecté dans le salon.
- **Interaction en direct (WebSocket, 2 points) :** en tant que « user », je dois pouvoir faire dans un salon une action propre au thème : un vote, une offre, une réponse, un coup de jeu… Le serveur la valide, je reçois aussitôt une confirmation ou un refus motivé, et tout le salon voit le résultat.
- **Fil d'actualités (SSE, 1 point) :** en tant que « user », je dois pouvoir consulter en temps réel les actualités publiées par l'« admin ».
- **Notifications (SSE, 2 points) :** en tant que « user », je dois pouvoir recevoir en temps réel une notification qui me concerne (message reçu, événement dans un de mes salons), quelle que soit la page où je me trouve.

### Rôle ADMIN

- **Publication d'actualités (SSE, 1 point) :** en tant qu'« admin », je dois pouvoir publier une actualité, reçue en temps réel par tous les « users ».
- **Tableau de bord (SSE, 1 point) :** en tant qu'« admin », je dois pouvoir suivre en temps réel l'activité du site : nombre d'utilisateurs connectés et activité de chaque salon.
- **Modération (WebSocket, 1 point) :** en tant qu'« admin », je dois pouvoir exclure un « user » d'un salon. Il en est retiré immédiatement et ne peut plus y écrire.

## Suivi de projet (2 points)

Une séance de suivi a lieu en cours, avant la soutenance ; sa date est donnée en cours. Chaque groupe y montre l'avancement de son projet à l'enseignant.

- **Avancement (2 points) :** le projet se lance avec `docker compose up --build -d` et les fonctionnalités temps réel déjà faites sont montrées en direct. La note dépend de l'avancement constaté.

## Soutenance (5 points)

La soutenance commence par une démonstration en direct, puis se poursuit par des questions sur le code, qui peuvent s'adresser à chaque membre du groupe.

- **Démonstration (3 points) :** toutes les fonctionnalités, montrées avec les comptes de test sur au moins deux navigateurs ouverts en même temps.
- **Choix techniques (2 points) :** pour chaque fonctionnalité, vous expliquez ce qui circule sur la connexion SSE ou WebSocket, et pourquoi cette technique convient.

## Bonus (3 points)

- **« En train d'écrire » (WebSocket, 0,5 point) :** dans un salon, les autres membres voient qui est en train de taper un message ; l'indication disparaît quand la personne s'arrête ou envoie.
- **Messages privés (WebSocket, 0,5 point) :** en tant que « user », je peux écrire en privé à un autre membre d'un salon. Seul le destinataire reçoit le message, même s'il est ouvert dans plusieurs onglets.
- **Envoi d'images (WebSocket, 0,5 point) :** on peut envoyer une image dans un salon ; elle passe par la connexion WebSocket, sans upload HTTP à part.
- **Reprise après coupure (WebSocket, 0,5 point) :** après une coupure réseau, l'utilisateur rejoint seul ses salons et récupère les messages envoyés pendant son absence.
- **Site déployé (1 point) :** l'application est accessible en ligne, à une URL donnée dans le README, et toutes les fonctionnalités y marchent pendant la soutenance. Certains hébergeurs coupent les connexions longues : vérifiez que SSE et WebSocket fonctionnent une fois déployés.

**NB** : Les bonus doivent être présentés lors de la soutenance pour être validés.

## Contraintes techniques

1. **Langage**
   1. Développement en TypeScript, back-end et front-end.
   2. Choix du framework back et front libre.
   3. Projet sous Docker : tout le projet, base de données comprise, se lance avec `docker compose up --build -d`.
2. **Web temps réel**
   1. Les salons, les interactions et la modération passent par WebSocket, natif ou socket.io.
   2. Le fil d'actualités, les notifications et le tableau de bord passent par SSE.
   3. Le polling et le long polling sont interdits.
3. **Fixtures**
   1. Le projet fournit des fixtures ou des jeux de données pour tester rapidement toutes les fonctionnalités attendues.
4. **README** : le `README.md` contient
   1. le prénom, le NOM et la classe de chaque membre du groupe ;
   2. toutes les étapes pour installer et lancer le projet en local, y compris la création du `.env` : chaque variable est expliquée, avec une valeur qui fonctionne en local, et un fichier `.env.example` est fourni ;
   3. toutes les étapes pour charger les fixtures, et les identifiants de 2 comptes de test, un par rôle ;
   4. l'URL du site déployé, pour le bonus.

**NB :** un projet qui n'est pas sous Docker, qui ne se lance pas, ou dont les comptes de test ne permettent pas de se connecter, obtient la note de 0.

## Barème

Le projet est noté sur 17 points (fonctionnalités, suivi et soutenance), et les bonus en ajoutent jusqu'à 3 : la note maximale est 20.

- **Fonctionnalités du rôle USER (7 points) :** salon en direct 2, interaction en direct 2, fil d'actualités 1, notifications 2.
- **Fonctionnalités du rôle ADMIN (3 points) :** publication d'actualités 1, tableau de bord 1, modération 1.
- **Suivi de projet (2 points) :** avancement 2.
- **Soutenance (5 points) :** démonstration 3, choix techniques 2.
- **Bonus (3 points) :** « en train d'écrire » 0,5, messages privés 0,5, envoi d'images 0,5, reprise après coupure 0,5, site déployé 1.
- **Note de 0 :** projet qui n'est pas sous Docker, qui ne se lance pas, ou dont les comptes de test sont inutilisables.

## Thème proposé : des enchères en direct

Une maison de ventes aux enchères vous recrute pour créer son site d'enchères en direct : chaque lot se vend en quelques minutes, devant des enchérisseurs connectés en même temps. Un lot a un prix de départ et une durée. Le compte à rebours est tenu par le serveur, et une offre dans les 30 dernières secondes le prolonge de 30 secondes.

Les rôles seront alors :

- l'enchérisseur (user) ;
- le commissaire-priseur, qui crée les lots (admin).

Les fonctionnalités attendues deviennent :

- **Salon en direct :** la salle d'un lot, avec son chat et la liste des enchérisseurs présents.
- **Interaction en direct :** l'offre, refusée par le serveur si elle ne dépasse pas le prix courant ou si le lot est clos.
- **Fil d'actualités :** les annonces du commissaire-priseur, comme les prochaines ventes ou les nouveaux lots.
- **Notifications :** « Vous avez été surenchéri », « Vous avez remporté le lot ».
- **Tableau de bord :** les ventes en cours, avec leur prix courant et le nombre d'enchérisseurs dans chaque salle.
- **Modération :** exclure un enchérisseur d'une salle.
