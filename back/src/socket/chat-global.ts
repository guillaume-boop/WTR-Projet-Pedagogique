import type { Server } from "socket.io";

// Chat global + liste des connectés.
export const CHAT_GLOBAL_NAMESPACE = "/chat-global";

export const registerChatGlobal = (io: Server) => {
    const nsp = io.of(CHAT_GLOBAL_NAMESPACE);

    // Envoyer à tout le monde la liste des ids des sockets connectés (dans ce namespace).
    const broadcastConnectedSocketIdsToEveryone = () => nsp.emit("chat:users", [...nsp.sockets.keys()]);

    nsp.on("connection", (socket) => {
        console.log("[chat-global] Connecté :", socket.id);
        broadcastConnectedSocketIdsToEveryone();

        socket.on("chat:message", (text: unknown) => {
            // Guard not empty
            if (typeof text !== "string" || text.trim() === "") return;
            // nsp.emit : tout le monde, l'expéditeur compris.
            nsp.emit("chat:message", { from: socket.id, text });
        });

        socket.on("disconnect", (reason) => {
            console.log("[chat-global] Parti :", socket.id, `(${reason})`);
            // Envoyer a tous les users connecté
            broadcastConnectedSocketIdsToEveryone();
        });
    });
};
