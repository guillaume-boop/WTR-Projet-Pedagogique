import { Router } from "express";
import { db } from "../db.js";
import { ERRORS } from "../errors.js";
import { readUserFromCookies, signToken, TOKEN_COOKIE, verifyPassword } from "./auth.service.js";

// Connexion par compte (pas d'inscription : les comptes viennent des fixtures).
export const authRouter = Router();

authRouter.post("/api/login", async (req, res) => {
    const { username, password } = (req.body ?? {}) as { username?: unknown; password?: unknown };
    const user = typeof username === "string" ? await db.user.findUnique({ where: { username } }) : null;
    if (!user || typeof password !== "string" || !verifyPassword(password, user.passwordHash)) return res.status(401).json({ error: ERRORS.BAD_CREDENTIALS });

    const authUser = { id: user.id, username: user.username, role: user.role };
    res.cookie(TOKEN_COOKIE, signToken(authUser), { httpOnly: true, sameSite: "strict", maxAge: 7 * 24 * 3600 * 1000 });
    res.json(authUser);
});

// Au rechargement de la page : le front demande qui est connecté.
authRouter.get("/api/me", (req, res) => {
    const user = readUserFromCookies(req.headers.cookie);
    if (!user) return res.status(401).json({ error: ERRORS.UNAUTHENTICATED });
    res.json(user);
});

authRouter.post("/api/logout", (_req, res) => {
    res.clearCookie(TOKEN_COOKIE);
    res.status(204).end();
});
