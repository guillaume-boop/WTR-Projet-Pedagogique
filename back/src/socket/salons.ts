import type { Server } from "socket.io";

// Salons de discussion (rooms).
export const SALONS_NAMESPACE = "/salons";

// Seuls salons autorisés (sinon un client pourrait rejoindre la room d'un autre socket = son id).
const ROOMS = ["js", "php", "devops"];

export const registerSalons = (io: Server) => {
    const nsp = io.of(SALONS_NAMESPACE);

    // Envoyer à tout le monde la liste des ids des sockets connectés (dans ce namespace).
    const broadcastConnectedSocketIdsToEveryone = () => nsp.emit("chat:users", [...nsp.sockets.keys()]);

    nsp.on("connection", (socket) => {
        console.log("[salons] Connecté :", socket.id);
        broadcastConnectedSocketIdsToEveryone();

        socket.on("room:join", (room: unknown) => {
            // Guard salon connu
            if (typeof room !== "string" || !ROOMS.includes(room)) return;
            socket.join(room);
            // socket.to(room) : salon member mais pas moi
            socket.to(room).emit("room:info", `${socket.id} a rejoint ${room}`);
        });

        socket.on("room:leave", (room: unknown) => {
            // Guard salon connu
            if (typeof room !== "string" || !ROOMS.includes(room)) return;
            socket.leave(room);
        });

        socket.on("room:message", (data: unknown) => {
            const { room, text } = (data ?? {}) as { room?: unknown; text?: unknown };
            // Guard je suis dans ce salon + texte non vide
            if (typeof room !== "string" || !socket.rooms.has(room) || typeof text !== "string" || text.trim() === "") return;
            // nsp.to(room) : tous les membres du salon, moi compris.
            nsp.to(room).emit("room:message", { room, from: socket.id, text });
        });

        socket.on("disconnect", (reason) => {
            console.log("[salons] Parti :", socket.id, `(${reason})`);
            // Envoyer a tous les users connecté
            broadcastConnectedSocketIdsToEveryone();
        });
    });
};
