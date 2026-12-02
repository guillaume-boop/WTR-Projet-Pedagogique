import express from "express";
import { Server } from "socket.io";
import { registerChatGlobal } from "./socket/chat-global.js";
import { registerMessagesPrives } from "./socket/messages-prives.js";
import { registerSalons } from "./socket/salons.js";
import { registerAdminAnnonces } from "./socket/admin-annonces.js";

const app = express();
app.use(express.json());

// route de test : vérifie que le proxy /api fonctionne
app.get("/api/health", (_req, res) => { res.json({ ok: true });});

const PORT = Number(process.env.PORT) || 3000;

// app.listen renvoie le serveur HTTP : socket.io se greffe dessus
const server = app.listen(PORT, () => { console.log(`Back sur http://localhost:${PORT}`); });

// --- Socket.IO ---
// Même serveur HTTP qu'Express, donc même port 3000.
// Pas de CORS : le front passe par le proxy Vite (/socket.io), même origine.
const io = new Server(server);

// Un namespace par fonctionnalité pour qu'elles ne se mélangent pas.
registerChatGlobal(io);
registerMessagesPrives(io);
registerSalons(io);
registerAdminAnnonces(io);
