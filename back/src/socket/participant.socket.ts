import { requireUser } from "../auth/socket-auth.js";
import { addPresence } from "../services/presence.service.js";
import { listRooms } from "../services/room.service.js";
import type { AppServer } from "../types.js";
import { registerPrivateMessageHandlers } from "./private-message.socket.js";
import { registerPredictionHandlers } from "./prediction.socket.js";
import { registerImageHandlers } from "./image.socket.js";
import { registerRoomHandlers } from "./room.socket.js";
import { registerTypingHandlers } from "./typing.socket.js";

// Room propre à un compte : tous ses onglets (messages privés, exclusion…).
export const userRoom = (userId: number) => `user:${userId}`;

// Namespace "/" : l'espace des joueurs (salons, pronos, messages privés), compte connecté obligatoire.
export const registerParticipantSocket = (io: AppServer) => {
    // verifier que le socket est connecté avec un compte valide (cookie JWT)
    io.use(requireUser);

    io.on("connection", async (socket) => {
        const { user } = socket.data;
        addPresence(socket.id, user);
        socket.join(userRoom(user.id));
        console.log("[participant] Connecté :", user.username);
        socket.on("disconnect", (reason) => console.log("[participant] Parti :", user.username, `(${reason})`));

        registerRoomHandlers(io, socket);
        registerPredictionHandlers(io, socket);
        registerPrivateMessageHandlers(io, socket);
        registerTypingHandlers(io, socket);
        registerImageHandlers(io, socket);
        socket.emit("rooms", await listRooms());
    });
};
