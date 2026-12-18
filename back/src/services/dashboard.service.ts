import { db } from "../db.js";
import { countConnectedUsers, isAdminConnected, sendToAdmins } from "../sse/sse.hub.js";
import type { Dashboard } from "../types.js";
import { getUsernamesInRoom } from "./presence.service.js";

// Délai de regroupement : plusieurs changements rapprochés (une élimination de 10 joueurs) = un seul envoi.
const DASHBOARD_PUSH_DELAY_MS = 500;

// Instantané complet : comptes connectés (SSE), puis pour chaque salon présents, joueurs en jeu et question ouverte.
export const buildDashboard = async (): Promise<Dashboard> => {
    const rooms = await db.room.findMany({
        orderBy: { id: "asc" },
        include: {
            _count: { select: { members: { where: { excludedAt: null } } } },
            questions: { where: { closed: false }, include: { _count: { select: { predictions: true } } } },
        },
    });
    return {
        connectedUsers: countConnectedUsers(),
        rooms: rooms.map((room) => {
            const playersInGame = room._count.members;
            const [question] = room.questions;
            return {
                name: room.name,
                status: room.status,
                present: getUsernamesInRoom(room.id),
                playersInGame,
                openQuestion: question ? { label: question.label, closesAt: question.closesAt, votes: question._count.predictions, expectedVotes: playersInGame } : null,
            };
        }),
    };
};

let pendingPush: NodeJS.Timeout | null = null;

// À appeler à chaque changement visible au tableau de bord : l'instantané part aux admins (SSE, event "dashboard")
// au plus une fois par DASHBOARD_PUSH_DELAY_MS, et seulement si un admin a un flux ouvert.
export const requestDashboardUpdate = () => {
    if (pendingPush) return;
    pendingPush = setTimeout(async () => {
        pendingPush = null;
        if (isAdminConnected()) sendToAdmins("dashboard", await buildDashboard());
    }, DASHBOARD_PUSH_DELAY_MS);
};
