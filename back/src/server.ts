import express from "express";

const app = express();
app.use(express.json());

// route de test : vérifie que le proxy /api fonctionne
app.get("/api/health", (_req, res) => { res.json({ ok: true });});

const PORT = Number(process.env.PORT) || 3000;

// app.listen renvoie le serveur HTTP : socket.io se greffe dessus
app.listen(PORT, () => { console.log(`Back sur http://localhost:${PORT}`); });