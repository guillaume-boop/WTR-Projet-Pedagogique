import { Router } from "express";
import { requireAdminHttp, requireUserHttp } from "../auth/http-auth.js";
import { listRecentNews, publishAdminNews, publishNews } from "../services/news.service.js";
import { setQuestionAnswer } from "../services/question.service.js";
import { pushQuestionsAwaitingResult } from "../socket/admin.socket.js";
import { resolveQuestion } from "../socket/game.js";
import type { AppServer } from "../types.js";

// Fil d'actualités. L'admin publie en HTTP (SSE ne va que du serveur vers le client),
// puis le serveur pousse l'actu à tous en SSE (voir publishNews).
// io sert à remettre à jour la liste des résultats à publier chez les admins, et aux éliminations.
export const createNewsRouter = (io: AppServer) => {
    const router = Router();

    // Historique à l'ouverture du fil ; la suite arrive par la connexion SSE.
    router.get("/api/news", requireUserHttp, async (_req, res) => {
        res.json(await listRecentNews());
    });

    router.post("/api/news", requireAdminHttp, async (req, res) => {
        const result = await publishAdminNews(req.body);
        if (!result.ok) return res.status(400).json({ error: result.error });
        res.status(201).json(result.news);
    });

    // Résultat d'une question fermée : la bonne réponse est enregistrée, annoncée comme une actu,
    // puis les perdants et les absents sont éliminés.
    router.post("/api/questions/:id/result", requireAdminHttp, async (req, res) => {
        const result = await setQuestionAnswer(Number(req.params.id), (req.body ?? {}).value);
        if (!result.ok) return res.status(400).json({ error: result.error });
        const { room, label, answer } = result.question;
        const news = await publishNews(`Résultat dans ${room.name} : « ${label} » → ${answer}`);
        await pushQuestionsAwaitingResult(io);
        await resolveQuestion(io, result.question, answer);
        res.status(201).json(news);
    });

    return router;
};
