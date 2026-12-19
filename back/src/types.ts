import type { DefaultEventsMap, Server, Socket } from "socket.io";
import type { QuestionType, Role, RoomStatus } from "./generated/prisma/client.js";

// Utilisateur connecté, tel que lu dans le token.
export type AuthUser = { id: number; username: string; role: Role };

// socket.data typé : le middleware y range l'utilisateur.
export type SocketData = { user: AuthUser };
export type AppServer = Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, SocketData>;
export type AppSocket = Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, SocketData>;

// Réponse d'un accusé de réception (ack) : succès (+ données) ou refus motivé.
export type AckResponse<Data extends object = Record<never, never>> = ({ ok: true } & Data) | { ok: false; error: string };

// Ce que voit le salon d'une question : jamais le choix de chacun, seulement qui a voté.
export type QuestionForRoom = { id: number; label: string; type: QuestionType; options: string[]; closesAt: Date; votedUsernames: string[] };

// Message du salon (event "room:message", et rattrapage après une coupure).
export type RoomMessage = { id: number; room: string; from: string; text: string };

// Membre d'un salon vu par l'admin pour la modération.
export type RoomMember = { username: string; connected: boolean };

// Question fermée dont l'admin doit encore publier la bonne réponse.
export type QuestionAwaitingResult = { id: number; room: string; label: string; type: QuestionType; options: string[] };

// Tableau de bord admin (SSE, event "dashboard") : instantané complet à chaque envoi.
export type RoomActivity = {
    name: string;
    status: RoomStatus;
    present: string[];
    playersInGame: number;
    openQuestion: { label: string; closesAt: Date; votes: number; expectedVotes: number } | null;
};
export type Dashboard = { connectedUsers: number; rooms: RoomActivity[] };

// Actualité poussée en SSE (event "news") et renvoyée par GET /api/news.
export type NewsItem = { id: number; text: string; createdAt: Date };
