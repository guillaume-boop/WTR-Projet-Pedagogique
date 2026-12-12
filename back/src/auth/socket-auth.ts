import { connectionError } from "../errors.js";
import type { AppSocket } from "../types.js";
import { readUserFromCookies } from "./auth.service.js";

// Middlewares socket.io (nsp.use) : vérifient le cookie du handshake avant la connexion.
// Un refus arrive côté client dans connect_error, avec err.message = la raison.

// Namespace "/" : compte connecté obligatoire ; l'utilisateur est rangé dans socket.data.
export const requireUser = (socket: AppSocket, next: (err?: Error) => void) => {
    const user = readUserFromCookies(socket.handshake.headers.cookie);
    if (!user) return next(connectionError("UNAUTHENTICATED"));
    socket.data.user = user;
    next();
};

// Namespace "/admin" : en plus, rôle ADMIN.
export const requireAdmin = (socket: AppSocket, next: (err?: Error) => void) =>
    requireUser(socket, (err) => next(err ?? (socket.data.user.role === "ADMIN" ? undefined : connectionError("NOT_ADMIN"))));
