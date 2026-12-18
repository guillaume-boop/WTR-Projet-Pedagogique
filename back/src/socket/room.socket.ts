import { db } from "../db.js";
import { requestDashboardUpdate } from "../services/dashboard.service.js";
import { getPresence, getUsernamesInRoom, removePresence } from "../services/presence.service.js";
import { findOpenQuestion, toQuestionForRoom } from "../services/question.service.js";
import { enterRoom, isActiveMember } from "../services/room.service.js";
import type { AckResponse, AppServer, AppSocket } from "../types.js";
import { onWithAck } from "../utils/ack.js";
import { isNonEmptyString } from "../utils/validation.js";

// Salons : rejoindre (un seul à la fois par onglet), quitter, chat du salon, liste des présents.
// C'est le serveur qui sait dans quel salon est chacun, pas le client. La room socket.io = le nom du salon.

// Envoie la liste des pseudos présents à tout le salon (et seulement à lui).
export const sendPresentUsernames = (io: AppServer, room: { id: number; name: string }) => io.to(room.name).emit("room:participants", getUsernamesInRoom(room.id));

export const registerRoomHandlers = (io: AppServer, socket: AppSocket) => {
    const { user } = socket.data;

    // Sort le socket de son salon actuel et prévient ceux qui y restent.
    const leaveCurrentRoom = () => {
        const presence = getPresence(socket.id);
        if (!presence?.room) return;
        const previous = presence.room;
        presence.room = null;
        socket.leave(previous.name);
        sendPresentUsernames(io, previous);
        requestDashboardUpdate();
        socket.to(previous.name).emit("room:info", `${user.username} a quitté ${previous.name}`);
    };

    onWithAck<AckResponse<{ room: string }>>(socket, "room:join", async (name, reply) => {
        const presence = getPresence(socket.id);
        if (!presence) return;
        const result = await enterRoom(user.id, name);
        if (!result.ok) return reply(result);
        const room = { id: result.room.id, name: result.room.name };

        // Jamais dans deux salons à la fois : on quitte l'ancien d'abord.
        if (presence.room?.id !== room.id) leaveCurrentRoom();
        presence.room = room;
        socket.join(room.name);
        reply({ ok: true, room: room.name });

        sendPresentUsernames(io, room);
        requestDashboardUpdate();
        // socket.to(room) : salon member mais pas moi
        socket.to(room.name).emit("room:info", `${user.username} a rejoint ${room.name}`);
        // Question déjà ouverte : l'arrivant la reçoit aussitôt.
        const openQuestion = await findOpenQuestion(room.id);
        if (openQuestion) socket.emit("question:opened", await toQuestionForRoom(openQuestion));
    });

    onWithAck<AckResponse>(socket, "room:leave", (_data, reply) => {
        leaveCurrentRoom();
        reply({ ok: true });
    });

    socket.on("room:message", async (text: unknown) => {
        const room = getPresence(socket.id)?.room;
        // Guard dans un salon + texte non vide + pas exclu (un exclu ne peut plus écrire)
        if (!room || !isNonEmptyString(text) || !(await isActiveMember(user.id, room.id))) return;
        await db.message.create({ data: { roomId: room.id, userId: user.id, text } });
        // io.to(room) : tous les membres du salon, moi compris.
        io.to(room.name).emit("room:message", { room: room.name, from: user.username, text });
    });

    socket.on("disconnect", () => {
        const room = removePresence(socket.id)?.room;
        if (!room) return;
        sendPresentUsernames(io, room);
        requestDashboardUpdate();
        io.to(room.name).emit("room:info", `${user.username} s'est déconnecté`);
    });
};
