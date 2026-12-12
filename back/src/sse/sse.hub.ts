import type { Response } from "express";
import type { AuthUser } from "../types.js";

// Connexions SSE ouvertes : une par onglet, avec le compte qui l'a ouverte.
type SseClient = { user: AuthUser; res: Response };
const clients = new Set<SseClient>();

export const addSseClient = (client: SseClient) => clients.add(client);
export const removeSseClient = (client: SseClient) => clients.delete(client);

// Écrit un événement nommé au format SSE.
const write = (res: Response, event: string, data: unknown) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

const sendWhere = (keep: (user: AuthUser) => boolean, event: string, data: unknown) => {
    for (const client of clients) if (keep(client.user)) write(client.res, event, data);
};

// Notification ciblée : tous les onglets d'un seul compte.
export const sendToUser = (userId: number, event: string, data: unknown) => sendWhere((user) => user.id === userId, event, data);
export const sendToAll = (event: string, data: unknown) => sendWhere(() => true, event, data);
export const sendToAdmins = (event: string, data: unknown) => sendWhere((user) => user.role === "ADMIN", event, data);
