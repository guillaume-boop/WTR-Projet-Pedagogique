import { Router } from "express";
import { requireAdminHttp, requireUserHttp } from "../auth/http-auth.js";
import { listRecentNews, publishNews } from "../services/news.service.js";

// Fil d'actualités. L'admin publie en HTTP (SSE ne va que du serveur vers le client),
// puis le serveur pousse l'actu à tous en SSE (voir publishNews).
export const newsRouter = Router();

// Historique à l'ouverture du fil ; la suite arrive par la connexion SSE.
newsRouter.get("/api/news", requireUserHttp, async (_req, res) => {
    res.json(await listRecentNews());
});

newsRouter.post("/api/news", requireAdminHttp, async (req, res) => {
    const result = await publishNews(req.body);
    if (!result.ok) return res.status(400).json({ error: result.error });
    res.status(201).json(result.news);
});
