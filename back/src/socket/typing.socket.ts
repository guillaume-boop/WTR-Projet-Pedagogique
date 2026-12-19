import { getPresence } from "../services/presence.service.js";
import { isActiveMember } from "../services/room.service.js";
import type { AppServer, AppSocket } from "../types.js";

// Bonus « en train d'écrire » : le client signale qu'il tape (répété tant qu'il tape) ou qu'il s'arrête.
// Relayé aux autres membres du salon seulement ; le client efface l'indication s'il n'a plus de signal.
export const registerTypingHandlers = (_io: AppServer, socket: AppSocket) => {
    const { user } = socket.data;

    socket.on("typing", async (typing: unknown) => {
        const room = getPresence(socket.id)?.room;
        if (!room || typeof typing !== "boolean" || !(await isActiveMember(user.id, room.id))) return;
        socket.to(room.name).emit("room:typing", { username: user.username, typing });
    });
};
