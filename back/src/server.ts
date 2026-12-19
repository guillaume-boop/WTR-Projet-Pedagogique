import express from "express";
import { Server } from "socket.io";
import { authRouter } from "./auth/auth.routes.js";
import { PORT } from "./config.js";
import { registerAdminSocket, rescheduleOpenQuestions } from "./socket/admin.socket.js";
import { MAX_IMAGE_BYTES } from "./socket/image.socket.js";
import { registerParticipantSocket } from "./socket/participant.socket.js";
import { createNewsRouter } from "./news/news.routes.js";
import { sseRouter } from "./sse/sse.routes.js";
import type { AppServer } from "./types.js";

const app = express();
app.use(express.json());

// route de test : vérifie que le proxy /api fonctionne
app.get("/api/health", (_req, res) => { res.json({ ok: true });});
app.use(authRouter);
app.use(sseRouter);

// app.listen renvoie le serveur HTTP : socket.io se greffe dessus
const server = app.listen(PORT, () => { console.log(`Back sur http://localhost:${PORT}`); });

// --- Socket.IO ---
// Même serveur HTTP qu'Express, donc même port 3000.
// Pas de CORS : le front passe par le proxy Vite (/socket.io), même origine.
// Taille max d'un message : une image et son enveloppe (au-delà, socket.io coupe la connexion).
// Avant le passage en WebSocket (transport polling), le binaire voyage en base64 : 4 octets pour 3.
const BASE64_RATIO = 4 / 3;
const MESSAGE_ENVELOPE_BYTES = 10_000;
const io: AppServer = new Server(server, { maxHttpBufferSize: Math.ceil(MAX_IMAGE_BYTES * BASE64_RATIO) + MESSAGE_ENVELOPE_BYTES });

// "/" = joueurs, "/admin" = admin.
registerParticipantSocket(io);
registerAdminSocket(io);
app.use(createNewsRouter(io));
await rescheduleOpenQuestions(io);
