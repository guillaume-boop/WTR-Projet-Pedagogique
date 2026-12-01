# Web Temps Réel — Support de cours

Alexandre BAUDRY · ESGI

> Transcription du PDF `ressource.pdf` (81 slides). Les numéros `[p. N]` renvoient à la page du PDF.
> Les slides « Quiz de fin de séance » sont résumées une seule fois.

---

## Sommaire

- [Organisation](#organisation)
- [01 — Le protocole HTTP](#01--le-protocole-http)
- [02 — Temps réel et Polling](#02--temps-réel-et-polling)
- [03 — Long Polling](#03--long-polling)
- [QCM 1](#qcm-1)
- [04 — Server-Sent Events](#04--server-sent-events)
- [TP noté 1 et Suivi de projet 1](#tp-noté-1-et-suivi-de-projet-1)
- [05 — Le protocole WebSocket](#05--le-protocole-websocket)
- [06 — Broadcast et messages privés](#06--broadcast-et-messages-privés)
- [07 — Rooms, namespaces et middlewares](#07--rooms-namespaces-et-middlewares)
- [QCM 2](#qcm-2)
- [08 — Atelier : un sondage en direct](#08--atelier--un-sondage-en-direct)
- [TP noté 2, QCM 3 et Suivi de projet 2](#tp-noté-2-qcm-3-et-suivi-de-projet-2)

---

## Organisation

### Avant de commencer — Questionnaire de positionnement [p. 2]

*(QR code vers le questionnaire.)*

### 13 créneaux de 1h30 [p. 3]

| Créneau | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Contenu | S1 | S2 | S3 | S4 | **TP 1** | **Suivi** | S5 | S6 | S7 | S8 | **TP 2** | **Suivi** | Marge |
| QCM | | | | QCM 1 | | | | | | QCM 2 | | QCM 3 | |

- **HTTP et Polling** : créneaux 1 à 3
- **Server-Sent Events** : créneaux 4 à 6
- **WebSocket** : créneaux 7 à 12

Légende : Séance · TP noté · Suivi de projet · QCM de 30 min · Marge.

### Le déroulé d'une séance [p. 4]

| Durée | Partie | Contenu |
|---|---|---|
| 35 min | Cours | Les notions, avec démos dans le navigateur et le terminal |
| 45 min | Pratique | Un exercice sur le serveur Express.ts monté en séance 1 |
| 10 min | Quiz | 5 questions pour vérifier ce qui est acquis |

*Les jours de QCM : 30 min de QCM, puis 20 min de cours, 30 min de pratique et le quiz.*

### Plan — 8 séances, de HTTP aux WebSockets [p. 5]

1. Le protocole HTTP
2. Temps réel et Polling
3. Long Polling
4. Server-Sent Events
5. Le protocole WebSocket
6. Broadcast et messages privés
7. Rooms, namespaces, middlewares
8. Atelier : sondage en direct

### Évaluation — 5 notes de même poids [p. 6]

Chaque note compte autant dans la moyenne du module.

| Évaluation | Créneau | Format |
|---|---|---|
| QCM 1 | 4 | 30 min |
| QCM 2 | 10 | 30 min |
| QCM 3 | 12 | 30 min |
| TP noté 1 | 5 | 1h30 · SSE |
| TP noté 2 | 11 | 1h30 · socket.io |

QCM : 30 min en début de créneau, corrigé partagé après. TP : individuel, sur un créneau entier, rendu sur un dépôt Git.

### Quiz de fin de séance (à chaque séance) [p. 17, 26, 33, 43, 54, 61, 69, 77]

10 min, 5 questions. Récompenses :

1. 0.50 pts sur la prochaine note et 3 bonbons
2. 0.25 pts sur la prochaine note et 2 bonbons
3. 0.25 pts sur la prochaine note et 1 bonbon

---

## 01 — Le protocole HTTP

*Comprendre requête et réponse HTTP, et monter le serveur Express.ts qui servira toute l'année.* [p. 7]

### Qu'est-ce que HTTP ? [p. 8]

- **Protocole de communication** entre un client et un serveur
- **Repose sur TCP** (HTTP/1.1 et HTTP/2) ou sur QUIC (HTTP/3)
- **Modèle requête / réponse :** le client demande, le serveur répond
- **Sans état :** chaque requête est indépendante

```
Client                         Serveur
  │ ── GET /users ─────────────▶ │
  │ ◀──────────── 200 OK + JSON ─ │
  │ ── POST /users ────────────▶ │
  │ ◀──────────── 201 Created ─── │
```

### Pourquoi HTTP est partout [p. 9]

- **Simple** — Du texte lisible : un verbe, une URL, des headers, un body. On peut le taper à la main avec curl.
- **Universel** — Navigateurs, apps mobiles, API, objets connectés : tout le monde le parle.
- **Extensible** — Headers, cache, authentification, compression : tout passe par des headers standards.

### Anatomie d'une requête et d'une réponse [p. 10]

**Requête**

```http
GET /users/42 HTTP/1.1
Host: localhost:3000
Accept: application/json
User-Agent: curl/8.7.1

(pas de body pour un GET)
```

**Réponse**

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 61

{"id":42,"name":"Ada",
 "username":"ada",
 "email":"ada@esgi.fr"}
```

- **Ligne 1 (requête) :** verbe + URL + version
- **Ligne 1 (réponse) :** version + code de retour
- **Puis :** headers, ligne vide, body

### Les versions de HTTP [p. 11]

| Année | Version | Transport | Nouveauté |
|---|---|---|---|
| 1996 | HTTP/1.0 | TCP | Une connexion par requête |
| 1997 | HTTP/1.1 | TCP | Keep-alive, header Host obligatoire |
| 2015 | HTTP/2 | TCP | Binaire, multiplexage sur une connexion |
| 2022 | HTTP/3 | QUIC (UDP) | Plus de blocage en tête de file |

*Les exemples du cours utilisent HTTP/1.1. UDP n'apparaît qu'avec HTTP/3.*

### Les codes de retour [p. 12]

| Famille | Sens | Exemples |
|---|---|---|
| 1xx | Information | 101 Switching Protocols |
| 2xx | Succès | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirection | 301 Moved, 304 Not Modified |
| 4xx | Erreur client | 400 Bad Request, 401 Unauthorized, 404 Not Found |
| 5xx | Erreur serveur | 500 Internal Error, 503 Unavailable |

### Les limites de HTTP pour le temps réel [p. 13]

- **Le serveur ne parle jamais en premier** — Sans requête du client, aucune donnée ne part du serveur.
- **Coûteux à répéter** — Chaque requête renvoie tous ses headers, et parfois une nouvelle connexion.
- **Blocage en tête de file** — En HTTP/1.1, une réponse lente bloque les suivantes. HTTP/2 le règle par le multiplexage.
- **Pas chiffré par défaut** — Il faut HTTPS (TLS) pour protéger les échanges.

### Pratique — Mise en place du serveur Express.ts [p. 14]

```bash
mkdir wtr-server && cd wtr-server
npm init -y
npm i express cors
npm i -D typescript tsx @types/node \
  @types/express @types/cors
npx tsc --init
```

`package.json` :

```json
"scripts": {
  "dev": "tsx watch src/server.ts"
}
```

Arborescence :

```
wtr-server/
├─ src/server.ts
├─ public/index.html
├─ data/db.json
└─ package.json
```

Lancer : `npm run dev`

### Pratique — Le serveur de base [p. 15]

```ts
// src/server.ts
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// renvoie le serveur HTTP, pour socket.io
const PORT = Number(process.env.PORT) || 3000;
export const server = app.listen(PORT, () =>
  console.log(`http://localhost:${PORT}`));
```

- **`cors()`** — Autorise un client sur un autre port
- **`express.json()`** — Lit les body JSON
- **`server`** — Renvoyé par `app.listen`, réutilisé pour WebSocket

### Exercice 0 — API REST /users avec JsonDB [p. 16]

1. Installer JsonDB : `npm i node-json-db`
2. Créer `data/db.json` avec `{ "users": [] }`
3. Coder les 5 routes de `/users` : GET, GET /:id, POST, PUT, DELETE
4. Renvoyer les bons codes : 200, 201, 204, 400 si le body est incomplet, 404
5. Tester chaque route avec curl ou l'onglet Réseau des DevTools

> **JsonDB en bref** — La lib node-json-db stocke les données dans un simple fichier JSON : pas de vraie base à installer. On lit et on écrit par chemin, par exemple `/users` ou `/users[0]`.

---

## 02 — Temps réel et Polling

*Situer les 4 approches du temps réel, puis implémenter un premier polling.* [p. 18]

### Qu'est-ce que le web temps réel ? [p. 19]

Réagir à un événement au moment où il se produit, sans que l'utilisateur recharge la page.

- **Notifications** — Un message, une mention, une commande expédiée
- **Mises à jour live** — Scores, cours de bourse, tableaux de bord
- **Moins de ressources** — Ne plus interroger le serveur pour rien
- **Échanges synchrones** — Chat, édition collaborative, jeux

### 4 approches, du pseudo au vrai temps réel [p. 20]

| Approche | Principe | Base |
|---|---|---|
| Polling | Le client redemande à intervalle fixe | HTTP |
| Long Polling | Le serveur répond quand il a du neuf | HTTP |
| SSE | Le serveur pousse sur une connexion ouverte | HTTP |
| WebSocket | Les deux côtés envoient quand ils veulent | TCP |

Pseudo temps réel (Polling, Long Polling) → Vrai temps réel, bidirectionnel (SSE, WebSocket).

### Où trouve-t-on du temps réel ? [p. 21]

- **Bases de données** : Firebase Realtime DB, Supabase Realtime, Convex
- **Jeux vidéo** : League of Legends, Rocket League
- **Monitoring** : Datadog, Sentry, Firebase Crashlytics
- **Social** : Discord, Teams, Instagram

### Le Polling : redemander à intervalle fixe [p. 22]

- **Pseudo temps réel** construit sur HTTP
- **Le client envoie une requête** toutes les N secondes
- **Envoi et réception décorrélés :** on demande même s'il n'y a rien

```
Client                         Serveur
  │ ── GET /users ─────────────▶ │
  │ ◀╌╌╌╌╌╌╌ 200 [] rien de neuf ╌ │
  │ ── GET /users (+1 s) ──────▶ │
  │ ◀╌╌╌╌╌╌╌ 200 [] rien de neuf ╌ │
  │ ── GET /users (+1 s) ──────▶ │
  │ ◀──── 200 + nouvelles données ─ │
```

### Faire du polling [p. 23]

**Serveur**

```ts
// une nouvelle donnée toutes les 5 s
setInterval(async () => {
  await db.push("/users[]", fakeUser());
}, 5000);

// route déjà codée en séance 1
app.get("/users", async (_req, res) => {
  res.json(await db.getData("/users"));
});
```

**Client**

```ts
const seen = new Set<number>();

setInterval(async () => {
  const res = await fetch("/users");
  const list: User[] = await res.json();
  for (const u of list) {
    if (seen.has(u.id)) continue;
    seen.add(u.id);
    render(u);
  }
}, 1000);
```

### Exercice 1 — Liste d'utilisateurs en polling [p. 24]

1. Le serveur ajoute un utilisateur toutes les 5 s (id, name, username, email)
2. Le client récupère la liste toutes les secondes et l'affiche
3. Un utilisateur déjà affiché ne doit pas réapparaître
4. Bonus : compter les requêtes qui ne ramènent rien

> **Point de départ** — Le serveur de la séance 1 : la route GET /users existe déjà.

### Les limites du Polling [p. 25]

**4 / 5** requêtes inutiles dans l'exercice 1 : polling chaque seconde, donnée nouvelle toutes les 5 s.

- Trop de requêtes quand rien ne change
- Une requête HTTP complète à chaque fois
- Plusieurs connexions ouvertes vers le même serveur
- Le ralentissement réseau n'est pas pris en compte
- Latence = jusqu'à un intervalle entier

---

## 03 — Long Polling

*Laisser le serveur décider quand répondre, et gérer les timeouts.* [p. 27]

### Le Long Polling : le serveur attend [p. 28]

```
Client  ─ GET /users/poll ─┐        ┌─ GET /users/poll ──────────────┐        ┌─ GET /users/poll ─▶
                           │  200 + │                                │  204   │
Serveur  [en attente…]─────●données └─[30 s sans nouveauté : timeout]┘        └─[…]
                    finally → relance                         finally → relance
```

1. Le serveur garde la requête ouverte
2. Il répond dès qu'une donnée arrive, ou 204 au timeout
3. Le client relance dans un `finally` : pas d'intervalle fixe

### Long Polling côté client [p. 29]

```ts
// public/app.ts
async function poll(signal: AbortSignal) {
  try {
    const res = await fetch("/users/poll", { signal });
    if (res.status === 200) render(await res.json());
  } catch {
    // réseau coupé : on patiente 2 s
    await new Promise((r) => setTimeout(r, 2000));
  } finally {
    // relance dans tous les cas : 200, 204 ou erreur
    if (!signal.aborted) poll(signal);
  }
}

const ctrl = new AbortController();
poll(ctrl.signal);
window.addEventListener("pagehide", () => ctrl.abort());
```

- **finally** — Relance après un succès, un 204 ou une erreur
- **Erreur réseau** — Attendre 2 s avant de réessayer
- **AbortController** — Annule la requête en quittant la page

### Long Polling côté serveur [p. 30]

```ts
// src/server.ts
const waiting = new Map<Response, NodeJS.Timeout>();

app.get("/users/poll", (_req, res) => {
  const timer = setTimeout(() => res.status(204).end(), 30_000);
  waiting.set(res, timer);
  res.on("close", () => {
    clearTimeout(timer);
    waiting.delete(res);
  });
});

function notify(list: User[]) {
  for (const [res, timer] of waiting) {
    clearTimeout(timer);
    res.json(list);
  }
  waiting.clear();
}
```

- **Timeout 30 s** — Évite les requêtes ouvertes à vie (proxys)
- **notify()** — Répond à tous les clients en attente
- **close** — Nettoie si le client part

### Exercice 2 — Liste d'utilisateurs en Long Polling [p. 31]

1. Le serveur ajoute un utilisateur toutes les 5 s
2. Le client reçoit chaque nouvel utilisateur dès son ajout
3. Le serveur répond 204 après 30 s sans nouveauté
4. Le client relance sa requête dans un `finally`, et attend 2 s après une erreur réseau
5. Le client annule sa requête avec `AbortController` en quittant la page

> **À vérifier** — Dans l'onglet Réseau : une seule requête en attente à la fois, et plus aucune réponse vide toutes les secondes.

### Les limites du Long Polling [p. 32]

- **Toujours HTTP** — Une nouvelle requête complète, headers compris, pour chaque message.
- **Connexions retenues** — Le serveur garde une connexion ouverte par client en attente.
- **Messages rapprochés** — Entre une réponse et la relance, un message peut arriver : il faut le mettre de côté.

---

## QCM 1

*Évaluation · créneau 4* [p. 34]

Porte sur les séances 1 à 3. Il ouvre le créneau 4, juste avant la séance sur les SSE.

- **20** questions, dont la moitié reprend les quiz
- **30 min** en début de créneau, corrigé partagé après
- **S1–S3** : les séances couvertes

---

## 04 — Server-Sent Events

*Pousser des données du serveur vers le client, sur une seule connexion qui reste ouverte. Le créneau commence par le QCM 1 (30 min).* [p. 35]

### Une connexion, plusieurs événements [p. 36]

- **Toujours HTTP,** mais la réponse ne se termine jamais
- **Le serveur envoie** autant d'événements qu'il veut
- **Une seule connexion** par client, au lieu d'une par message
- **Reconnexion automatique** gérée par le navigateur

```
Client                         Serveur
  │ ── GET /users/stream ──────▶ │
  │ ◀── 200 · connexion gardée ouverte
  │ ◀──────── event: user-added ─ │
  │ ◀──────── event: user-added ─ │
  │ ◀────── event: user-deleted ─ │
```

### Le format d'un événement [p. 37]

`Content-Type: text/event-stream`

```
id: 42
event: user-added
data: {"id":42,"name":"Ada"}

id: 43
event: user-deleted
data: {"id":7}

```

| Champ | Rôle |
|---|---|
| `id:` | Renvoyé dans `Last-Event-ID` à la reconnexion |
| `event:` | Nom de l'événement (`message` par défaut) |
| `data:` | Contenu, en texte UTF-8 |
| `retry:` | Délai de reconnexion en ms |
| ligne vide | Fin de l'événement |

### SSE côté client [p. 38]

```ts
// public/app.ts
const source = new EventSource("/users/stream");

source.addEventListener("user-added", (e) => {
  const user: User = JSON.parse(e.data);
  render(user);
});

source.addEventListener("user-deleted", (e) => {
  remove(JSON.parse(e.data).id);
});

source.onerror = () => {
  console.log("Coupure, reconnexion automatique…");
};
```

- **EventSource** — API native du navigateur
- **Reconnexion** — Automatique, avec Last-Event-ID

### SSE côté serveur [p. 39]

```ts
// src/server.ts
const clients = new Set<Response>();

app.get("/users/stream", (_req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  res.flushHeaders();
  clients.add(res);
  res.on("close", () => clients.delete(res));
});

let id = 0;
function broadcast(event: string, data: unknown) {
  const msg = `id: ${++id}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
}
```

### Exercice 3 — Liste d'utilisateurs en SSE [p. 40]

1. Le serveur ajoute un utilisateur toutes les 5 s
2. Route `/users/stream` avec les 3 headers SSE
3. Le client affiche la liste et ne la met à jour que sur un événement
4. Une seule connexion au serveur par client
5. Bonus : événements nommés `user-added` et `user-deleted`

> **À vérifier** — Dans l'onglet Réseau, une seule requête reste ouverte, avec ses événements dans l'onglet EventStream.

### Forces et limites des SSE [p. 41]

**Forces**

- Une connexion, plusieurs événements
- Reconnexion automatique
- API native, aucune lib côté client
- Passe les proxys comme du HTTP classique

**Limites**

- Sens unique : serveur vers client
- Texte UTF-8 uniquement, pas de binaire
- 6 connexions max par domaine en HTTP/1.1 (environ 100 en HTTP/2)
- Un serveur à configurer

### Bonus en autonomie — Les SSE à grande échelle avec Mercure [p. 42]

- **Mercure** est un hub SSE open source
- **Le back publie** par un simple POST HTTP
- **Les clients s'abonnent** avec EventSource sur `/.well-known/mercure?topic=…`
- **Le hub gère** les connexions, la reconnexion et l'authentification JWT

```
Back ──POST──▶ Hub ──SSE──▶ Client
                   ──SSE──▶ Client
                   ──SSE──▶ Client
```

---

## TP noté 1 et Suivi de projet 1

### TP noté 1 — Évaluation · créneau 5 [p. 44]

*(Slide titre uniquement.)*

### Suivi de projet 1 — Créneau 6 [p. 45]

- **Démo** — 5 min par groupe : ce qui marche déjà
- **Revue de code** — Un regard rapide sur la partie temps réel
- **Blocages** — Ce qui coince, et les prochaines étapes
- **Autonomie** — Fin du créneau, avec passage dans les groupes

---

## 05 — Le protocole WebSocket

*Comprendre le handshake, puis échanger ses premiers messages avec socket.io.* [p. 46]

### Qu'est-ce que WebSocket ? [p. 47]

- **Protocole standard** (RFC 6455) qui repose sur TCP
- **Bidirectionnel :** client et serveur envoient quand ils veulent
- **Une seule connexion** qui reste ouverte
- **Démarre en HTTP,** puis bascule avec un Upgrade
- **URL en ws://** ou wss:// (chiffré)

```
Client                                   Serveur
  │ ── GET /chat · Upgrade: websocket ───▶ │
  │ ◀────────────── 101 Switching Protocols │
  │ ── trame : « salut » ─────────────────▶ │
  │ ◀──────────────── trame : « bienvenue » │
  │ ◀───────── trame : « nouveau message » │
  │ ── trame close ───────────────────────▶ │
```

### WebSocket natif ou socket.io ? [p. 48]

| | WebSocket natif | socket.io |
|---|---|---|
| Protocole | RFC 6455 | Son propre protocole au-dessus de WebSocket |
| Côté navigateur | API WebSocket native | Lib socket.io-client |
| Côté serveur | Lib ws | Lib socket.io |
| Reconnexion | À coder soi-même | Automatique |
| Rooms, broadcast | À coder soi-même | Intégrés |
| Accusés de réception | Non | Oui (acks) |

### Les limites de WebSocket [p. 49]

- **Un serveur à part entière** — Il faut gérer des connexions longues, la mémoire et les coupures.
- **Plus complexe que SSE** — Pas de réponse directe à un message comme avec fetch : on raisonne en événements.
- **Réseaux filtrants** — Certains proxys et pare-feu coupent les connexions longues : il faut prévoir un repli.

### Brancher socket.io sur le serveur Express [p. 50]

**Serveur**

```ts
// src/server.ts
// npm i socket.io
import { Server } from "socket.io";

const io = new Server(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("Connecté :", socket.id);
  socket.on("disconnect", () => {
    console.log("Parti :", socket.id);
  });
});
```

**Client**

```html
<!-- public/index.html -->
<script src="/socket.io/socket.io.js"></script>
<script>
  const socket = io();
  socket.on("connect", () => {
    console.log("Connecté :", socket.id);
  });
</script>
```

### Exercice 4 — Première connexion [p. 51]

1. Installer socket.io et le brancher sur le serveur de la séance 1
2. Le serveur affiche un message dans la console à chaque connexion
3. Le client affiche un message dans la console quand il est connecté
4. Afficher aussi les déconnexions côté serveur

> **À vérifier** — Dans l'onglet Réseau, filtre WS : la requête 101 Switching Protocols et les trames échangées.

### Envoyer des données dans les deux sens [p. 52]

**Client**

```ts
// envoi simple
socket.emit("hello", "Salut !");

// envoi avec accusé de réception
socket.emit("sum", { a: 2, b: 3 },
  (reply) => {
    // { a: 2, b: 3, total: 5 }
    console.log(reply);
  });
```

**Serveur**

```ts
socket.on("hello", (text: string) => {
  socket.emit("welcome", "Bienvenue");
});

socket.on("sum", ({ a, b }, ack) => {
  ack({ a, b, total: a + b });
});
```

### Exercice 5 — Calculatrice temps réel [p. 53]

1. Deux champs pour saisir deux nombres, et un bouton
2. Au clic, envoyer les deux nombres au serveur
3. Le serveur renvoie la somme et les deux nombres reçus
4. Afficher la réponse côté client
5. Répondre avec un accusé de réception (callback de emit)

> **Pourquoi un ack ?** — La réponse arrive dans le callback de l'envoi : pas besoin d'un second événement à écouter.

---

## 06 — Broadcast et messages privés

*Choisir le bon destinataire pour chaque message.* [p. 55]

### Qui reçoit le message ? [p. 56]

| Méthode | Destinataires | Moi | A | B | C |
|---|---|---|---|---|---|
| `socket.emit` | Seulement ce client | ● | ○ | ○ | ○ |
| `socket.broadcast.emit` | Tous, sauf l'émetteur | ○ | ● | ● | ● |
| `io.emit` | Tout le monde | ● | ● | ● | ● |
| `io.to(id).emit` | Un client précis | ○ | ○ | ● | ○ |

Pastille pleine : le client reçoit le message. « Moi » est le client qui a déclenché l'envoi.

### Un chat pour tout le monde [p. 57]

**Serveur**

```ts
io.on("connection", (socket) => {
  socket.on("chat:message",
    (text: string) => {
      io.emit("chat:message", {
        from: socket.id,
        text,
      });
    });
});
```

**Client**

```ts
form.addEventListener("submit", (e) => {
  e.preventDefault();
  socket.emit("chat:message",
    input.value);
  input.value = "";
});

socket.on("chat:message",
  ({ from, text }) => {
    append(`${from} : ${text}`);
  });
```

### Exercice 6 — Chat global [p. 58]

1. Une zone de chat avec un champ et un bouton Envoyer
2. Un message envoyé apparaît chez tous les clients connectés
3. Afficher l'identifiant du socket de l'expéditeur pour chaque message
4. Bonus : liste des connectés, mise à jour à chaque connexion et déconnexion

> **Pour tester** — Ouvrir 3 onglets côte à côte, dont un en navigation privée.

### Envoyer un message à un seul client [p. 59]

**Serveur**

```ts
socket.on("chat:private", ({ to, text }) => {
  io.to(to).emit("chat:private", {
    from: socket.id,
    text,
  });
});
```

**Client**

```ts
socket.emit("chat:private",
  { to: "Xk3…", text: "Salut" });
```

- **Chaque socket a sa room** — Son id sert d'adresse : `io.to(id)` suffit.
- **L'id change** — À chaque reconnexion : en vrai, on associe un pseudo ou un compte.

### Exercice 7 — Messages privés [p. 60]

1. Partir du chat de l'exercice 6
2. Choisir un destinataire dans la liste des connectés
3. Le message n'apparaît que chez lui et chez l'expéditeur
4. Afficher l'identifiant du socket de l'expéditeur pour chaque message

> **Piège classique** — `io.to(id)` n'envoie pas à l'expéditeur : afficher son propre message localement.

---

## 07 — Rooms, namespaces et middlewares

*Structurer une application temps réel plus large.* [p. 62]

### Les rooms : des salons de discussion [p. 63]

- **Une room** regroupe des sockets sous un nom
- **Un socket** peut être dans plusieurs rooms
- **`io.to("js").emit`** n'atteint que les membres de « js »
- **Côté serveur uniquement :** le client ne voit pas les rooms

```
room « js »   : A  B  C
room « php »  : C  D
```

`io.to("js").emit(…)` : A, B et C reçoivent. D ne reçoit rien. C est dans les deux rooms.

### Rejoindre et quitter un salon [p. 64]

```ts
socket.on("room:join", (room: string) => {
  socket.join(room);
  socket.to(room).emit("room:info", `${socket.id} a rejoint ${room}`);
});

socket.on("room:leave", (room: string) => {
  socket.leave(room);
});

socket.on("room:message", ({ room, text }) => {
  io.to(room).emit("room:message", { room, from: socket.id, text });
});
```

### Exercice 8 — Salons de discussion [p. 65]

1. Afficher une liste de salons : js, php, devops
2. Le client rejoint et quitte un salon d'un clic
3. Un message n'est envoyé qu'au salon courant
4. Afficher l'identifiant du socket de l'expéditeur pour chaque message
5. Prévenir les membres quand quelqu'un rejoint le salon

> **Astuce** — `socket.to(room)` envoie à tous les membres sauf soi ; `io.to(room)` inclut l'émetteur.

### Les namespaces : séparer les domaines [p. 66]

- **Un namespace** est un canal logique, ex. `/chat` ou `/admin`
- **Une seule connexion** physique pour tous
- **Chaque namespace** a ses propres événements, rooms et middlewares

```ts
const chat = io.of("/chat");
const admin = io.of("/admin");

chat.on("connection", (socket) => {
  /* … */
});
admin.on("connection", (socket) => {
  /* … */
});

// côté client
const adminSocket = io("/admin", {
  auth: { token },
});
```

### Les middlewares : contrôler l'accès [p. 67]

```ts
admin.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token !== process.env.ADMIN_TOKEN) {
    return next(new Error("unauthorized"));
  }
  next();
});

// côté client
adminSocket.on("connect_error", (err) => {
  console.error(err.message); // "unauthorized"
});
```

- **Avant la connexion** — Le middleware s'exécute au handshake
- **auth, pas l'URL** — Un token dans l'URL finit dans les logs
- **connect_error** — Le client reçoit le message d'erreur

### Exercice 9 — Espace admin protégé [p. 68]

1. Créer un namespace `/admin`
2. Ajouter un middleware qui vérifie `socket.handshake.auth.token`
3. Refuser la connexion si le token est absent ou faux
4. Afficher côté client l'erreur reçue par `connect_error`
5. Un admin connecté peut envoyer une annonce à tout le namespace `/`

> **Nouvel exercice** — Ajouté cette année : il prépare le middleware de pseudo du TP noté 2.

---

## QCM 2

*Évaluation · créneau 10* [p. 70]

Porte sur les séances 4 à 7 : SSE et WebSocket. Il ouvre le créneau 10, juste avant la séance 8.

- **20** questions, dont la moitié reprend les quiz
- **30 min** en début de créneau, corrigé partagé après
- **S4–S7** : les séances couvertes

---

## 08 — Atelier : un sondage en direct

*Assembler ce qu'on a vu avec socket.io dans une petite application complète. Le créneau commence par le QCM 2 (30 min).* [p. 71]

### Récapitulatif — Quelle technique choisir ? [p. 72]

| | Sens | Connexion | Exemple d'usage |
|---|---|---|---|
| **Polling** | Client → serveur | 1 requête par intervalle | Météo, données qui changent peu |
| **Long Polling** | Client → serveur | 1 requête par message | Repli quand SSE et WebSocket sont bloqués |
| **SSE** | Serveur → client | 1 connexion longue | Fil d'actualité, logs, suivi de commande |
| **WebSocket** | Bidirectionnel | 1 connexion longue | Chat, jeux, sondage en direct |

### Ce qu'on construit : un sondage en direct [p. 73]

- **Le client envoie** `vote` avec son choix
- **Le serveur compte** et renvoie `results` à tout le monde
- **Un nouvel arrivant** reçoit tout de suite les résultats actuels
- **Rien de nouveau :** `emit`, `io.emit` et `on`, vus en séances 5 et 6

```
            Serveur
         ▲   │   │   │
    vote │   │ results
         │   ▼   ▼   ▼
   Client A  Client B  Client C
```

### Le sondage côté serveur [p. 74]

```ts
// src/server.ts
const votes: Record<string, number> = {
  Polling: 0, SSE: 0, WebSocket: 0,
};

io.on("connection", (socket) => {
  // l'état actuel pour le nouvel arrivant
  socket.emit("results", votes);

  socket.on("vote", (choice: string) => {
    // choix inconnu : on ignore
    if (!(choice in votes)) return;
    votes[choice]++;
    io.emit("results", votes);
  });
});
```

- **votes** — Un compteur par choix, en mémoire
- **socket.emit** — L'état actuel pour le nouvel arrivant
- **io.emit** — Le nouveau score pour tout le monde

### Le sondage côté client [p. 75]

```html
<!-- public/index.html -->
<button data-choice="Polling">Polling</button>
<button data-choice="SSE">SSE</button>
<button data-choice="WebSocket">WebSocket</button>
<ul id="results"></ul>

<script src="/socket.io/socket.io.js"></script>
<script>
  const socket = io();
  for (const btn of document.querySelectorAll("button")) {
    btn.onclick = () => socket.emit("vote", btn.dataset.choice);
  }
  socket.on("results", (votes) => {
    document.querySelector("#results").innerHTML = Object.entries(votes)
      .map(([choice, n]) => `<li>${choice} : ${n}</li>`).join("");
  });
</script>
```

### Exercice 10 — Sondage en direct [p. 76]

1. Côté serveur : un compteur par choix, et les événements `vote` et `results`
2. Côté client : un bouton par choix et la liste des résultats
3. Un nouvel arrivant voit tout de suite les résultats actuels
4. Le serveur ignore les votes pour un choix inconnu
5. Bonus : un seul vote par personne, puis des barres proportionnelles

> **Pour tester** — Ouvrir 3 onglets et voter : les résultats bougent partout en même temps.

---

## TP noté 2, QCM 3 et Suivi de projet 2

### TP noté 2 — Évaluation · créneau 11 [p. 78]

*(Slide titre uniquement.)*

### QCM 3 — Bilan du module · créneau 12 [p. 79]

Porte sur tout le module, séance 8 comprise. Il ouvre le créneau 12, juste avant le second suivi de projet.

- **20** questions, dont la moitié reprend les quiz
- **30 min** en début de créneau, corrigé partagé après
- **S1–S8** : tout le module, séance 8 comprise

### Suivi de projet 2 — Créneau 12 [p. 80]

- **Démo** — 5 min par groupe : ce qui marche déjà
- **Revue de code** — Un regard rapide sur la partie temps réel
- **Blocages** — Ce qui coince, et les prochaines étapes
- **Autonomie** — Fin du créneau, avec passage dans les groupes

---

## Merci [p. 81]

Questions, retours, idées pour l'an prochain : voir le contact de l'enseignant sur la première slide.
