import { fail } from "../errors.js";
import { getPresence } from "../services/presence.service.js";
import { isActiveMember } from "../services/room.service.js";
import type { AckResponse, AppServer, AppSocket } from "../types.js";
import { onWithAck } from "../utils/ack.js";

// Taille maximale d'une image : la limite des messages socket.io (server.ts) en découle.
export const MAX_IMAGE_BYTES = 1_000_000;
// Pas de SVG : il peut contenir du script.
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

// Bonus envoi d'images : l'image passe en binaire sur la connexion WebSocket, sans upload HTTP.
// Relayée au salon telle quelle, sans être enregistrée.
export const registerImageHandlers = (io: AppServer, socket: AppSocket) => {
    const { user } = socket.data;

    onWithAck<AckResponse>(socket, "room:image", async (request, reply) => {
        const { type, data } = (request ?? {}) as { type?: unknown; data?: unknown };
        const room = getPresence(socket.id)?.room;
        if (!room) return reply(fail("NOT_IN_ROOM"));
        if (!(await isActiveMember(user.id, room.id))) return reply(fail("EXCLUDED"));
        if (typeof type !== "string" || !IMAGE_TYPES.includes(type) || !Buffer.isBuffer(data) || data.length > MAX_IMAGE_BYTES) return reply(fail("IMAGE_INVALID"));
        reply({ ok: true });
        io.to(room.name).emit("room:image", { from: user.username, type, data });
    });
};
