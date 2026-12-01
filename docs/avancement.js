window.AVANCEMENT = {
  "maj": "2026-12-01",
  "etapes": [
    {
      "id": "stack",
      "titre": "Choix de la stack et du thème",
      "items": [
        { "t": "Thème : pronostics en salon, vote limité dans le temps, élimination des perdants", "ok": true },
        { "t": "Front : Vite + React (TypeScript)", "ok": true },
        { "t": "Back : Node + Express + socket.io (TypeScript)", "ok": true },
        { "t": "Base de données : PostgreSQL", "ok": true },
        { "t": "Accès à la base : Prisma", "ok": true }
      ]
    },
    {
      "id": "cadrage",
      "titre": "Cadrage du thème (décisions à prendre)",
      "items": [
        { "t": "Un salon = une seule question, ou une série de questions jusqu'au dernier survivant ?", "ok": false },
        { "t": "Ce que voit le salon quand quelqu'un pronostique (« X a voté » ou répartition en direct)", "ok": false },
        { "t": "Format d'une question : intitulé, options, durée du vote", "ok": false },
        { "t": "Sort des absents et des retardataires (exclus, exclusion enregistrée en base)", "ok": false }
      ]
    },
    {
      "id": "init",
      "titre": "Initialisation des projets",
      "chap": ["ch-http", "ch-ws"],
      "items": [
        { "t": "back/ : dépendances installées (express, cors, socket.io, typescript, tsx, prisma)", "ok": true },
        { "t": "back/package.json : scripts dev / build / start", "ok": false },
        { "t": "back/tsconfig.json : rootDir src, outDir dist, types node", "ok": false },
        { "t": "back/ : prisma init fait (prisma/schema.prisma)", "ok": true },
        { "t": "back/ : prisma.config.ts au bon nom + dotenv installé", "ok": false },
        { "t": "back/src/server.ts : serveur Express de base", "ok": false },
        { "t": "front/ : projet Vite react-ts créé", "ok": true },
        { "t": "front/ : socket.io-client + react-router-dom installés", "ok": false },
        { "t": "Proxy dans front/vite.config.ts : /api, /sse, /socket.io (ws: true)", "ok": true },
        { "t": "Vérif : requête 101 visible dans l'onglet Réseau (filtre WS)", "ok": false }
      ]
    },
    {
      "id": "docker",
      "titre": "Docker",
      "items": [
        { "t": "Dockerfile du back (build TypeScript dans l'image)", "ok": false },
        { "t": "Dockerfile du front", "ok": false },
        { "t": "docker-compose.yml : back + front + base de données", "ok": false },
        { "t": ".env et .env.example (chaque variable expliquée)", "ok": false },
        { "t": "docker compose up --build -d fonctionne sur un clone propre", "ok": false }
      ]
    },
    {
      "id": "socle",
      "titre": "Socle : données, comptes, fixtures",
      "items": [
        { "t": "Schéma : users, salons, questions, pronos, messages, actus, exclusions", "ok": false },
        { "t": "Connexion et rôles user / admin", "ok": false },
        { "t": "Authentification des connexions WebSocket et SSE", "ok": false },
        { "t": "Fixtures : 1 admin + plusieurs users, salons et questions de test", "ok": false }
      ]
    },
    {
      "id": "salon",
      "titre": "Salon en direct · WebSocket · 2 pts",
      "chap": ["ch-ws", "ch-dest"],
      "items": [
        { "t": "Rejoindre / quitter un salon (refusé si exclu)", "ok": false },
        { "t": "Chat en temps réel dans le salon", "ok": false },
        { "t": "Liste des connectés du salon", "ok": false }
      ]
    },
    {
      "id": "question",
      "titre": "Question et chrono côté serveur",
      "chap": ["ch-ws", "ch-tout"],
      "items": [
        { "t": "L'admin pose une question dans un salon (intitulé, options, durée)", "ok": false },
        { "t": "Le chrono est tenu par le serveur ; le client affiche seulement le compte à rebours", "ok": false },
        { "t": "Fermeture automatique du vote à la fin du chrono, annoncée au salon", "ok": false }
      ]
    },
    {
      "id": "prono",
      "titre": "Pronostic = interaction en direct · WebSocket · 2 pts",
      "chap": ["ch-ws", "ch-tout"],
      "items": [
        { "t": "Le user envoie son prono (emit + ack)", "ok": false },
        { "t": "Le serveur valide : vote ouvert, option valide, pas déjà voté, pas exclu", "ok": false },
        { "t": "Confirmation ou refus motivé renvoyé aussitôt (ack)", "ok": false },
        { "t": "Le salon voit le résultat de l'action (selon la décision de cadrage)", "ok": false }
      ]
    },
    {
      "id": "sse",
      "titre": "Socle SSE",
      "chap": ["ch-sse"],
      "items": [
        { "t": "Route SSE (3 headers, flushHeaders, close)", "ok": false },
        { "t": "EventSource côté React, ouvert à la racine de l'appli (close au démontage)", "ok": false }
      ]
    },
    {
      "id": "actus",
      "titre": "Fil d'actualités + publication du résultat · SSE · 1 + 1 pts",
      "chap": ["ch-sse", "ch-http"],
      "items": [
        { "t": "L'admin publie une actu simple (annonce, nouvelle question)", "ok": false },
        { "t": "L'admin publie le résultat d'une question (choix de la bonne option)", "ok": false },
        { "t": "Les users reçoivent les actus en temps réel", "ok": false }
      ]
    },
    {
      "id": "resultat",
      "titre": "Réactions au résultat (côté serveur)",
      "chap": ["ch-sse", "ch-dest", "ch-orga"],
      "items": [
        { "t": "Calcul des gagnants / perdants / absents à partir des pronos enregistrés", "ok": false },
        { "t": "Gagnants : notification « bravo » (SSE)", "ok": false },
        { "t": "Perdants et absents : exclusion automatique (même fonction que la modération)", "ok": false }
      ]
    },
    {
      "id": "notifs",
      "titre": "Notifications · SSE · 2 pts",
      "chap": ["ch-sse"],
      "items": [
        { "t": "Notification ciblée vers un seul utilisateur", "ok": false },
        { "t": "Reçue quelle que soit la page", "ok": false },
        { "t": "Cas couverts : bravo, exclusion, nouvelle question, vote bientôt fermé", "ok": false }
      ]
    },
    {
      "id": "dashboard",
      "titre": "Tableau de bord admin · SSE · 1 pt",
      "chap": ["ch-sse", "ch-dest"],
      "items": [
        { "t": "Nombre d'utilisateurs connectés", "ok": false },
        { "t": "Par salon : présents, nombre de pronos, temps restant", "ok": false }
      ]
    },
    {
      "id": "moderation",
      "titre": "Modération · WebSocket · 1 pt",
      "chap": ["ch-orga", "ch-dest"],
      "items": [
        { "t": "Une seule fonction serveur « exclure(user, salon) »", "ok": false },
        { "t": "Bouton d'exclusion manuelle pour l'admin (exigé par le sujet)", "ok": false },
        { "t": "Exclu retiré immédiatement, ne peut plus écrire ni pronostiquer", "ok": false },
        { "t": "Exclusion enregistrée en base (pas de retour dans le salon)", "ok": false }
      ]
    },
    {
      "id": "mp",
      "titre": "Messages privés · WebSocket · bonus 0,5",
      "chap": ["ch-dest"],
      "items": [
        { "t": "Choisir un destinataire parmi les membres du salon", "ok": false },
        { "t": "Seul le destinataire reçoit le message, sur tous ses onglets (une room par utilisateur, pas le socket.id)", "ok": false },
        { "t": "L'expéditeur voit son propre message (io.to n'envoie pas à l'émetteur)", "ok": false },
        { "t": "Refus si le destinataire n'est pas dans le salon ou si l'expéditeur est exclu", "ok": false }
      ]
    },
    {
      "id": "suivi",
      "titre": "Prêt pour le suivi de projet · 2 pts",
      "items": [
        { "t": "Docker démarre, fonctionnalités faites montrables en direct", "ok": false }
      ]
    },
    {
      "id": "bonus",
      "titre": "Autres bonus (messages privés : étape dédiée)",
      "items": [
        { "t": "« En train d'écrire » · 0,5", "ok": false },
        { "t": "Envoi d'images · 0,5", "ok": false },
        { "t": "Reprise après coupure · 0,5", "ok": false },
        { "t": "Site déployé · 1", "ok": false }
      ]
    },
    {
      "id": "readme",
      "titre": "README",
      "items": [
        { "t": "Prénom, NOM, classe de chaque membre", "ok": false },
        { "t": "Installation et lancement en local, création du .env", "ok": false },
        { "t": "Chargement des fixtures + identifiants des comptes de test", "ok": false },
        { "t": "URL du site déployé", "ok": false }
      ]
    },
    {
      "id": "soutenance",
      "titre": "Soutenance",
      "items": [
        { "t": "Démo sur 2 navigateurs : un gagnant ET un exclu", "ok": false },
        { "t": "Savoir dire, pour chaque fonctionnalité, ce qui circule et pourquoi SSE ou WebSocket", "ok": false }
      ]
    }
  ]
};
