# WTR — Pronostics en salon

Projet pédagogique du module Web en Temps Réel. Chaque salon est une partie à élimination : l'admin pose des
questions chronométrées, les joueurs pronostiquent, et ceux qui se trompent sont éliminés jusqu'au dernier
survivant.

- **Back** : Node, Express, socket.io, Prisma (TypeScript)
- **Front** : Vite, React (TypeScript)
- **Base** : PostgreSQL

## Groupe

| Prénom | NOM | Classe |
|---|---|---|
| Yohan | GEORGELIN | 5AIBCW |
| Guillaume | ALAMEDA | 5AIBCW |

## Lancer avec Docker

Prérequis : Docker et Docker Compose.

```sh
cp .env.example .env
docker compose up --build -d
```

Le site est servi sur <http://localhost:8080>.

Au démarrage, le back applique les migrations puis charge les fixtures. Il n'y a rien d'autre à lancer.

Le `.env` est facultatif : sans lui, `docker-compose.yml` utilise les valeurs par défaut, qui sont les mêmes que
celles de `.env.example`.

### Variables du `.env` racine (lues par `docker-compose.yml`)

| Variable | Rôle | Valeur locale |
|---|---|---|
| `POSTGRES_USER` | Compte PostgreSQL créé au premier démarrage de la base | `wtr` |
| `POSTGRES_PASSWORD` | Mot de passe de ce compte | `wtr` |
| `POSTGRES_DB` | Nom de la base | `wtr` |
| `DB_PORT` | Port de la machine où la base est joignable (sert au back lancé hors Docker) | `5432` |
| `FRONT_PORT` | Port de la machine où le site est servi | `8080` |
| `JWT_SECRET` | Clé qui signe les tokens de connexion. À remplacer par une longue chaîne aléatoire en production | `change-me` |

Pour arrêter : `docker compose down`. Pour repartir d'une base vide : `docker compose down -v`.

## Lancer en local, hors Docker (développement)

Prérequis : Node 24 et npm. La base tourne quand même dans Docker.

```sh
# 1. Base de données seule
docker compose up -d db

# 2. Back, sur http://localhost:3000
cd back
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev

# 3. Front, dans un autre terminal, sur http://localhost:5173
cd front
npm install
npm run dev
```

Le serveur Vite relaie `/api`, `/sse` et `/socket.io` vers le back : le front et le back ont la même origine.

### Variables du `back/.env`

| Variable | Rôle | Valeur locale |
|---|---|---|
| `DATABASE_URL` | Connexion à la base lancée par `docker compose up -d db`, au format `postgresql://POSTGRES_USER:POSTGRES_PASSWORD@localhost:DB_PORT/POSTGRES_DB` | `postgresql://wtr:wtr@localhost:5432/wtr` |
| `JWT_SECRET` | Clé qui signe les tokens de connexion. Sans elle, le back refuse de démarrer | `change-me` |
| `PORT` | Port du back. Facultatif | `3000` |

## Fixtures

Avec Docker, elles sont chargées à chaque démarrage du back. Hors Docker, on les charge depuis `back/` :

```sh
npx prisma db seed
```

Le seed fait des upserts : on peut le relancer sans créer de doublon, et il ne touche pas aux données existantes.

Contenu : 1 admin, 3 joueurs et 3 salons (`foot`, `tennis`, `f1`).

### Comptes de test

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| Admin | `admin` | `admin` |
| User | `alice` | `alice` |
| User | `bob` | `bob` |
| User | `carol` | `carol` |

Pour la démo sur deux navigateurs, ouvrir l'admin dans l'un et un joueur dans l'autre. On peut aussi ouvrir deux
joueurs, dans deux navigateurs différents ou dont l'un est en navigation privée : le cookie de session est partagé
entre les onglets d'un même navigateur.

## Site déployé

Pas encore déployé.
