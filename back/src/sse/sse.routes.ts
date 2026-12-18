import { Router } from "express";
import { requireUserHttp } from "../auth/http-auth.js";
import { requestDashboardUpdate } from "../services/dashboard.service.js";
import type { AuthUser } from "../types.js";
import { addSseClient, removeSseClient } from "./sse.hub.js";

// Flux SSE : une connexion longue par onglet, ouverte à la racine du front.
export const sseRouter = Router();

sseRouter.get("/sse", requireUserHttp, (req, res) => {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    res.flushHeaders();
    // Délai de reconnexion automatique du navigateur.
    res.write("retry: 3000\n\n");

    const client = { user: res.locals.user as AuthUser, res };
    addSseClient(client);
    // Compte connecté de plus ; un admin qui ouvre son flux reçoit aussi son premier instantané.
    requestDashboardUpdate();
    // Commentaire SSE toutes les 15 s pour éviter qu'un proxy coupe la connexion inactive.
    const heartbeat = setInterval(() => res.write(": ping\n\n"), 15_000);
    req.on("close", () => {
        clearInterval(heartbeat);
        removeSseClient(client);
        requestDashboardUpdate();
    });
});
