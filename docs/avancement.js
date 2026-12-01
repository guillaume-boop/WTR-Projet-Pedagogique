window.AVANCEMENT = {
  "maj": "2026-12-01",
  "etapes": [
    {
      "id": "stack",
      "titre": "Choix de la stack",
      "items": [
        { "t": "Lire le sujet et choisir le thème", "ok": false },
        { "t": "Front : Vite + React (TypeScript)", "ok": true },
        { "t": "Back : Node + Express + socket.io (TypeScript)", "ok": true },
        { "t": "Base de données choisie", "ok": false }
      ]
    },
    {
      "id": "init",
      "titre": "Initialisation des projets",
      "chap": ["ch-http", "ch-ws"],
      "items": [
        { "t": "back/ : npm init, dépendances, tsconfig, scripts dev / build / start", "ok": false },
        { "t": "back/src/server.ts : serveur Express de base", "ok": false },
        { "t": "front/ : projet Vite react-ts + socket.io-client + react-router-dom", "ok": false },
        { "t": "Proxy dans front/vite.config.ts : /api, /sse, /socket.io (ws: true)", "ok": false },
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
        { "t": "Schéma de données (users, salons, messages, actus…)", "ok": false },
        { "t": "Connexion et rôles user / admin", "ok": false },
        { "t": "Authentification des connexions WebSocket et SSE", "ok": false },
        { "t": "Fixtures + 2 comptes de test (1 par rôle)", "ok": false }
      ]
    },
    {
      "id": "salon",
      "titre": "Salon en direct · WebSocket · 2 pts",
      "chap": ["ch-ws", "ch-dest"],
      "items": [
        { "t": "Rejoindre / quitter un salon", "ok": false },
        { "t": "Messages en temps réel dans le salon", "ok": false },
        { "t": "Liste des connectés du salon", "ok": false }
      ]
    },
    {
      "id": "interaction",
      "titre": "Interaction en direct · WebSocket · 2 pts",
      "chap": ["ch-ws", "ch-tout"],
      "items": [
        { "t": "Action du thème envoyée au serveur", "ok": false },
        { "t": "Validation serveur + confirmation ou refus motivé", "ok": false },
        { "t": "Résultat diffusé à tout le salon", "ok": false }
      ]
    },
    {
      "id": "sse",
      "titre": "Socle SSE",
      "chap": ["ch-sse"],
      "items": [
        { "t": "Route SSE (3 headers, flushHeaders, close)", "ok": false },
        { "t": "EventSource côté React (ouverture + close au démontage)", "ok": false }
      ]
    },
    {
      "id": "actus",
      "titre": "Fil d'actualités + publication admin · SSE · 1 + 1 pts",
      "chap": ["ch-sse", "ch-http"],
      "items": [
        { "t": "L'admin publie une actualité", "ok": false },
        { "t": "Les users la reçoivent en temps réel", "ok": false }
      ]
    },
    {
      "id": "notifs",
      "titre": "Notifications · SSE · 2 pts",
      "chap": ["ch-sse"],
      "items": [
        { "t": "Notification ciblée vers un seul utilisateur", "ok": false },
        { "t": "Reçue quelle que soit la page", "ok": false }
      ]
    },
    {
      "id": "dashboard",
      "titre": "Tableau de bord admin · SSE · 1 pt",
      "chap": ["ch-sse", "ch-dest"],
      "items": [
        { "t": "Nombre d'utilisateurs connectés", "ok": false },
        { "t": "Activité de chaque salon", "ok": false }
      ]
    },
    {
      "id": "moderation",
      "titre": "Modération · WebSocket · 1 pt",
      "chap": ["ch-orga", "ch-dest"],
      "items": [
        { "t": "L'admin exclut un user d'un salon", "ok": false },
        { "t": "Retiré immédiatement, ne peut plus écrire", "ok": false }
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
      "titre": "Bonus (3 pts)",
      "items": [
        { "t": "« En train d'écrire » · 0,5", "ok": false },
        { "t": "Messages privés · 0,5", "ok": false },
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
        { "t": "Chargement des fixtures + identifiants des 2 comptes", "ok": false },
        { "t": "URL du site déployé", "ok": false }
      ]
    },
    {
      "id": "soutenance",
      "titre": "Soutenance",
      "items": [
        { "t": "Démo répétée sur 2 navigateurs", "ok": false },
        { "t": "Savoir dire, pour chaque fonctionnalité, ce qui circule et pourquoi SSE ou WebSocket", "ok": false }
      ]
    }
  ]
};
