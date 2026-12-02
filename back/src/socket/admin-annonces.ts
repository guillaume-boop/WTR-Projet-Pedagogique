import type { Server } from "socket.io";
import { SALONS_NAMESPACE } from "./salons.js";

// Namespace admin protégé par un token (middleware),
// qui envoie des annonces à tous les clients des salons.
export const ADMIN_NAMESPACE = "/admin";

// Token en dur pour l'instant ; à remplacer par une vraie auth dans le projet.
const ADMIN_TOKEN = process.env.ADMIN_TOKEN ?? "secret";

export const registerAdminAnnonces = (io: Server) => {
    const admin = io.of(ADMIN_NAMESPACE);

    // Middleware : refuse la connexion si le token est faux.
    admin.use((socket, next) => {
        const token = socket.handshake.auth.token;
        if (token !== ADMIN_TOKEN) return next(new Error("unauthorized"));
        next();
    });

    admin.on("connection", (socket) => {
        console.log("[admin] Admin connecté :", socket.id);

        socket.on("admin:announce", (text: unknown) => {
            // Guard not empty
            if (typeof text !== "string" || text.trim() === "") return;
            // Namespace des salons : tous ses clients, pas seulement les admins.
            io.of(SALONS_NAMESPACE).emit("announce", text);
        });

        socket.on("disconnect", (reason) => {
            console.log("[admin] Admin parti :", socket.id, `(${reason})`);
        });
    });
};
