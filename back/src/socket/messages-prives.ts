import type { Server } from "socket.io";

// Chat global + messages privés vers un socket précis.
export const MESSAGES_PRIVES_NAMESPACE = "/messages-prives";

export const registerMessagesPrives = (io: Server) => {
    const nsp = io.of(MESSAGES_PRIVES_NAMESPACE);

    // Envoyer à tout le monde la liste des ids des sockets connectés (dans ce namespace).
    const broadcastConnectedSocketIdsToEveryone = () => nsp.emit("chat:users", [...nsp.sockets.keys()]);

    nsp.on("connection", (socket) => {
        console.log("[messages-prives] Connecté :", socket.id);
        broadcastConnectedSocketIdsToEveryone();

        socket.on("chat:message", (text: unknown) => {
            // Guard not empty
            if (typeof text !== "string" || text.trim() === "") return;
            // nsp.emit : tout le monde, l'expéditeur compris.
            nsp.emit("chat:message", { from: socket.id, text });
        });

        socket.on("chat:private", (data: unknown) => {
            const { to, text } = (data ?? {}) as { to?: unknown; text?: unknown };
            // Guard destinataire + texte non vide
            if (typeof to !== "string" || typeof text !== "string" || text.trim() === "") return;
            // Chaque socket est dans une room à son id : nsp.to(id) = ce socket seulement.
            // L'expéditeur ne le reçoit pas : le front l'affiche lui-même.
            nsp.to(to).emit("chat:private", { from: socket.id, text });
        });

        socket.on("disconnect", (reason) => {
            console.log("[messages-prives] Parti :", socket.id, `(${reason})`);
            // Envoyer a tous les users connecté
            broadcastConnectedSocketIdsToEveryone();
        });
    });
};
