import express from "express";
import { Server } from "socket.io";
import { authRouter } from "./auth/auth.routes.js";
import { PORT } from "./config.js";
import { registerAdminSocket, rescheduleOpenQuestions } from "./socket/admin.socket.js";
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
const io: AppServer = new Server(server);

// "/" = joueurs, "/admin" = admin.
registerParticipantSocket(io);
registerAdminSocket(io);
app.use(createNewsRouter(io));
await rescheduleOpenQuestions(io);
