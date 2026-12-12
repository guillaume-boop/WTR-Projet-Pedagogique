import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";
import type { AuthUser } from "../types.js";

// Mot de passe : scrypt (inclus dans Node) + sel aléatoire, stocké "sel:hash".
export const hashPassword = (password: string) => {
    const salt = randomBytes(16).toString("hex");
    return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
};

export const verifyPassword = (password: string, stored: string) => {
    const [salt = "", hash = ""] = stored.split(":");
    return timingSafeEqual(Buffer.from(hash, "hex"), scryptSync(password, salt, 64));
};

// Token signé (JWT) rangé dans un cookie httpOnly : le navigateur l'envoie seul
// au handshake socket.io et à l'ouverture de l'EventSource (qui ne peut pas poser de header).
export const TOKEN_COOKIE = "token";

export const signToken = (user: AuthUser) => jwt.sign(user, JWT_SECRET, { expiresIn: "7d" });

// Renvoie l'utilisateur du token, ou null si absent / invalide / expiré.
export const readUserFromCookies = (cookieHeader: string | undefined): AuthUser | null => {
    // remplacer les "; " par "&" pour que URLSearchParams puisse parser le cookie
    const token = new URLSearchParams(cookieHeader?.replaceAll("; ", "&")).get(TOKEN_COOKIE);
    if (!token) return null;
    try {
        const { id, username, role } = jwt.verify(token, JWT_SECRET) as AuthUser;
        return { id, username, role };
    } catch {
        return null;
    }
};
