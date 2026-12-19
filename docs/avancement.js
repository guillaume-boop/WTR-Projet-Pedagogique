window.AVANCEMENT = {
  "maj": "2026-12-19",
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
        { "t": "Un salon = une partie « battle royale » : série de questions jusqu'au dernier survivant", "ok": true },
        { "t": "États d'une partie : inscriptions ouvertes → question en cours → vote fermé → résultat → … → vainqueur / aucun survivant", "ok": true },
        { "t": "La partie démarre (salon fermé) quand le vote de la 1re question se ferme", "ok": true },
        { "t": "Tous les survivants se trompent : tous éliminés, partie terminée sans vainqueur", "ok": true },
        { "t": "Fin de partie : le dernier survivant est annoncé (actu) et notifié (SSE)", "ok": true },
        { "t": "Affichage d'un prono : « X a voté » pour tous les types (la répartition passe en bonus)", "ok": true },
        { "t": "Type de réponse choisi par l'admin à la création : nombre (ex. buts de Mbappé), vrai / faux…", "ok": true },
        { "t": "Le type est choisi question par question : une même partie peut mélanger les types", "ok": true },
        { "t": "Types retenus : nombre, vrai/faux, options, texte", "ok": true },
        { "t": "Type texte : comparaison sans tenir compte de la casse, des accents et des espaces", "ok": true },
        { "t": "La bonne réponse vient de la valeur portée par l'actu « résultat » publiée par l'admin", "ok": true },
        { "t": "Question « nombre » : seule la valeur exacte gagne", "ok": true },
        { "t": "Durée du vote : champ par question, 30 s par défaut", "ok": true },
        { "t": "Absents (présents dans le salon, sans prono) : exclus comme les perdants", "ok": true },
        { "t": "Éliminés : même logique d'exclusion que la modération (le mode fantôme est reporté en bonus)", "ok": true },
        { "t": "Partie commencée = salon fermé : nouvelle arrivée refusée avec un motif", "ok": true }
      ]
    },
    {
      "id": "init",
      "titre": "Initialisation des projets",
      "chap": ["ch-http", "ch-ws"],
      "items": [
        { "t": "back/ : dépendances installées (express, cors, socket.io, typescript, tsx, prisma)", "ok": true },
        { "t": "back/package.json : scripts dev / build / start", "ok": true },
        { "t": "back/tsconfig.json : rootDir src, outDir dist, types node", "ok": true },
        { "t": "back/package.json : \"type\": \"module\" (ESM)", "ok": true },
        { "t": "back/tsconfig.json : \"include\": [\"src\"]", "ok": true },
        { "t": "back/ : prisma init fait (prisma/schema.prisma)", "ok": true },
        { "t": "back/ : prisma.config.ts au bon nom + dotenv installé", "ok": true },
        { "t": "back/src/server.ts : serveur Express de base + route GET /api/health", "ok": true },
        { "t": "Vérif : /api/health répond via le proxy (localhost:5173/api/health)", "ok": true },
        { "t": ".gitignore : node_modules, dist, generated, .env", "ok": true },
        { "t": "back/src/server.ts : brancher socket.io sur le serveur HTTP", "ok": true },
        { "t": "front/ : projet Vite react-ts créé", "ok": true },
        { "t": "front/ : socket.io-client + react-router-dom installés", "ok": true },
        { "t": "Proxy dans front/vite.config.ts : /api, /sse, /socket.io (ws: true)", "ok": true },
        { "t": "Vérif : requête 101 visible dans l'onglet Réseau (filtre WS)", "ok": false }
      ]
    },
    {
      "id": "ressources",
      "titre": "Import des ressources de cours (point de départ, pas la version finale)",
      "chap": ["ch-ws", "ch-dest", "ch-orga"],
      "items": [
        { "t": "Salons : join / leave / message, liste blanche des salons (back/src/socket/room.socket.ts + services/room.service.ts, front/src/pages/RoomsPage.tsx)", "ok": true },
        { "t": "Namespace /admin protégé par token + annonces vers les salons (back/src/socket/admin.socket.ts + auth/socket-auth.ts, front/src/pages/AdminPage.tsx)", "ok": true }
      ]
    },
    {
      "id": "docker",
      "titre": "Docker",
      "items": [
        { "t": "Dockerfile du back (build TypeScript dans l'image, prisma migrate deploy au démarrage)", "ok": true },
        { "t": "Dockerfile du front (build Vite, servi par nginx)", "ok": true },
        { "t": "front/nginx.conf : relais de /api, /sse (sans tampon) et /socket.io (Upgrade) vers le back", "ok": true },
        { "t": "docker-compose.yml : back + front + base de données (volume, healthcheck)", "ok": true },
        { "t": ".env et .env.example (chaque variable expliquée) : racine pour Docker, back/ pour le lancement hors Docker", "ok": true },
        { "t": "docker compose up --build -d fonctionne sur un clone propre (site sur http://localhost:8080)", "ok": true }
      ]
    },
    {
      "id": "socle",
      "titre": "Socle : données, comptes, fixtures",
      "items": [
        { "t": "Schéma : users, salons, questions, pronos, messages, actus, exclusions", "ok": true },
        { "t": "Connexion et rôles user / admin", "ok": true },
        { "t": "Authentification des connexions WebSocket et SSE", "ok": true },
        { "t": "Fixtures : 1 admin + plusieurs users, salons et questions de test", "ok": true }
      ]
    },
    {
      "id": "salon",
      "titre": "Salon en direct · WebSocket · 2 pts",
      "chap": ["ch-ws", "ch-dest"],
      "items": [
        { "t": "Rejoindre / quitter un salon (refusé si exclu, ou si partie en cours et non inscrit)", "ok": true },
        { "t": "Joueur reconnu par son compte, pas son socket.id : un inscrit qui recharge la page revient", "ok": true },
        { "t": "Chat en temps réel dans le salon", "ok": true },
        { "t": "Liste des connectés du salon", "ok": true }
      ]
    },
    {
      "id": "question",
      "titre": "Question et chrono côté serveur",
      "chap": ["ch-ws", "ch-tout"],
      "items": [
        { "t": "L'admin pose une question dans un salon (intitulé, options, durée)", "ok": true },
        { "t": "Le chrono est tenu par le serveur ; le client affiche seulement le compte à rebours", "ok": true },
        { "t": "Fermeture automatique du vote à la fin du chrono, annoncée au salon", "ok": true }
      ]
    },
    {
      "id": "prono",
      "titre": "Pronostic = interaction en direct · WebSocket · 2 pts",
      "chap": ["ch-ws", "ch-tout"],
      "items": [
        { "t": "Le user envoie son prono (emit + ack)", "ok": true },
        { "t": "Le serveur valide : vote ouvert, option valide, pas déjà voté, pas exclu", "ok": true },
        { "t": "Confirmation ou refus motivé renvoyé aussitôt (ack)", "ok": true },
        { "t": "Le salon voit « X a voté » (sans son choix)", "ok": true },
        { "t": "Le serveur n'envoie que ce qui doit être vu (rien de caché à filtrer côté front)", "ok": true }
      ]
    },
    {
      "id": "sse",
      "titre": "Socle SSE",
      "chap": ["ch-sse"],
      "items": [
        { "t": "Route SSE (3 headers, flushHeaders, close)", "ok": true },
        { "t": "EventSource côté React, ouvert à la racine de l'appli (close au démontage)", "ok": true }
      ]
    },
    {
      "id": "actus",
      "titre": "Fil d'actualités + publication du résultat · SSE · 1 + 1 pts",
      "chap": ["ch-sse", "ch-http"],
      "items": [
        { "t": "L'admin publie une actu simple (annonce, nouvelle question)", "ok": true },
        { "t": "L'admin publie le résultat d'une question (choix de la bonne option)", "ok": true },
        { "t": "Les users reçoivent les actus en temps réel", "ok": true }
      ]
    },
    {
      "id": "resultat",
      "titre": "Réactions au résultat (côté serveur)",
      "chap": ["ch-sse", "ch-dest", "ch-orga"],
      "items": [
        { "t": "Calcul des gagnants / perdants / absents à partir des pronos enregistrés", "ok": true },
        { "t": "Gagnants : notification « bravo » (SSE)", "ok": true },
        { "t": "Perdants et absents : exclusion automatique (même fonction que la modération)", "ok": true },
        { "t": "Un seul survivant : actu « X remporte le salon » + notification au gagnant", "ok": true },
        { "t": "Zéro survivant : partie terminée sans vainqueur, annoncée en actu", "ok": true }
      ]
    },
    {
      "id": "notifs",
      "titre": "Notifications · SSE · 2 pts",
      "chap": ["ch-sse"],
      "items": [
        { "t": "Notification ciblée vers un seul utilisateur", "ok": true },
        { "t": "Reçue quelle que soit la page", "ok": true },
        { "t": "Cas couverts : bravo, exclusion, nouvelle question, vote bientôt fermé", "ok": true }
      ]
    },
    {
      "id": "dashboard",
      "titre": "Tableau de bord admin · SSE · 1 pt",
      "chap": ["ch-sse", "ch-dest"],
      "items": [
        { "t": "Nombre d'utilisateurs connectés", "ok": true },
        { "t": "Par salon : présents, nombre de pronos, temps restant", "ok": true }
      ]
    },
    {
      "id": "moderation",
      "titre": "Modération · WebSocket · 1 pt",
      "chap": ["ch-orga", "ch-dest"],
      "items": [
        { "t": "Une seule fonction serveur « exclure(user, salon) »", "ok": true },
        { "t": "Bouton d'exclusion manuelle pour l'admin (exigé par le sujet)", "ok": true },
        { "t": "Exclu retiré immédiatement, ne peut plus écrire ni pronostiquer", "ok": true },
        { "t": "Exclusion enregistrée en base (pas de retour dans le salon)", "ok": true }
      ]
    },
    {
      "id": "mp",
      "titre": "Messages privés · WebSocket · bonus 0,5",
      "chap": ["ch-dest"],
      "items": [
        { "t": "Choisir un destinataire parmi les membres du salon", "ok": true },
        { "t": "Seul le destinataire reçoit le message, sur tous ses onglets (une room par utilisateur, pas le socket.id)", "ok": true },
        { "t": "L'expéditeur voit son propre message (io.to n'envoie pas à l'émetteur)", "ok": true },
        { "t": "Refus si le destinataire n'est pas dans le salon ou si l'expéditeur est exclu", "ok": true }
      ]
    },
    {
      "id": "suivi",
      "titre": "Prêt pour le suivi de projet · 2 pts",
      "items": [
        { "t": "Docker démarre, fonctionnalités faites montrables en direct", "ok": true }
      ]
    },
    {
      "id": "bonus",
      "titre": "Autres bonus (messages privés : étape dédiée)",
      "items": [
        { "t": "« En train d'écrire » · 0,5", "ok": true },
        { "t": "Envoi d'images · 0,5", "ok": true },
        { "t": "Reprise après coupure · 0,5", "ok": true },
        { "t": "Répartition en direct (idée perso, hors barème) : si ≥ 15 survivants, pour vrai/faux et options seulement, mode fixé à l'ouverture de la question", "ok": false },
        { "t": "Mode fantôme (idée perso, hors barème) : les éliminés restent dans le salon, voient le chat des joueurs et parlent entre eux ; les joueurs ne voient pas les fantômes (room séparée)", "ok": false },
        { "t": "Bouton admin « Réinitialiser » un salon (outil de test, hors barème) : questions, pronos, inscriptions et exclusions effacés, refusé pendant un vote", "ok": true },
        { "t": "Interface restylée (thème sombre, cartes de salon, pastilles de statut, hors barème)", "ok": true },
        { "t": "Site déployé · 1", "ok": false }
      ]
    },
    {
      "id": "readme",
      "titre": "README",
      "items": [
        { "t": "Prénom, NOM, classe de chaque membre", "ok": true },
        { "t": "Installation et lancement en local, création du .env", "ok": true },
        { "t": "Chargement des fixtures + identifiants des comptes de test", "ok": true },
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
