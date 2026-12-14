import type { NextFunction, Request, Response } from "express";
import { ERRORS } from "../errors.js";
import type { AuthUser } from "../types.js";
import { readUserFromCookies } from "./auth.service.js";

// Middleware Express : compte connecté obligatoire ; l'utilisateur est rangé dans res.locals.user.
export const requireUserHttp = (req: Request, res: Response, next: NextFunction) => {
    const user = readUserFromCookies(req.headers.cookie);
    if (!user) return res.status(401).json({ error: ERRORS.UNAUTHENTICATED });
    res.locals.user = user;
    next();
};

// En plus, rôle ADMIN.
export const requireAdminHttp = (req: Request, res: Response, next: NextFunction) =>
    requireUserHttp(req, res, () => {
        if ((res.locals.user as AuthUser).role !== "ADMIN") return res.status(403).json({ error: ERRORS.NOT_ADMIN });
        next();
    });
