import type { NextFunction, Request, Response } from "express";
import { ERRORS } from "../errors.js";
import { readUserFromCookies } from "./auth.service.js";

// Middleware Express : compte connecté obligatoire ; l'utilisateur est rangé dans res.locals.user.
export const requireUserHttp = (req: Request, res: Response, next: NextFunction) => {
    const user = readUserFromCookies(req.headers.cookie);
    if (!user) return res.status(401).json({ error: ERRORS.UNAUTHENTICATED });
    res.locals.user = user;
    next();
};
