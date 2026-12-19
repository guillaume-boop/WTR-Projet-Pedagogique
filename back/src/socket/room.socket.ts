import { requestDashboardUpdate } from "../services/dashboard.service.js";
import { findLastMessageId, listMessagesAfter, saveMessage } from "../services/message.service.js";
import { findPrediction } from "../services/prediction.service.js";
import { getPresence, getUsernamesInRoom, removePresence } from "../services/presence.service.js";
import { findOpenQuestion, toQuestionForRoom } from "../services/question.service.js";
import { enterRoom, isActiveMember } from "../services/room.service.js";
import type { AckResponse, AppServer, AppSocket, RoomMessage } from "../types.js";
import { onWithAck } from "../utils/ack.js";
import { isNonEmptyString } from "../utils/validation.js";

// Salons : rejoindre (un seul à la fois par onglet), quitter, chat du salon, liste des présents.
// C'est le serveur qui sait dans quel salon est chacun, pas le client. La room socket.io = le nom du salon.

// Envoie la liste des pseudos présents à tout le salon (et seulement à lui).
export const sendPresentUsernames = (io: AppServer, room: { id: number; name: string }) => io.to(room.name).emit("room:participants", getUsernamesInRoom(room.id));

type JoinResponse = AckResponse<{ room: string; lastMessageId: number }>;
type ResumeResponse = AckResponse<{ room: string; lastMessageId: number; missedMessages: RoomMessage[] }>;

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

    // Entrée dans un salon, commune à « rejoindre » et à la reprise après coupure.
    // Renvoie le salon rejoint, la raison du refus, ou null si le socket est déjà parti.
    const joinRoom = async (name: unknown): Promise<AckResponse<{ room: { id: number; name: string } }> | null> => {
        const presence = getPresence(socket.id);
        if (!presence) return null;
        const result = await enterRoom(user.id, name);
        if (!result.ok) return result;
        const room = { id: result.room.id, name: result.room.name };
        // Jamais dans deux salons à la fois : on quitte l'ancien d'abord.
        if (presence.room?.id !== room.id) leaveCurrentRoom();
        presence.room = room;
        socket.join(room.name);
        return { ok: true, room };
    };

    // Après l'ack : le salon est prévenu, l'arrivant reçoit la question ouverte et son prono s'il en a un.
    const announceArrival = async (room: { id: number; name: string }) => {
        sendPresentUsernames(io, room);
        requestDashboardUpdate();
        // socket.to(room) : membres du salon, sauf moi
        socket.to(room.name).emit("room:info", `${user.username} a rejoint ${room.name}`);
        const openQuestion = await findOpenQuestion(room.id);
        if (!openQuestion) return;
        socket.emit("question:opened", await toQuestionForRoom(openQuestion));
        const prediction = await findPrediction(openQuestion.id, user.id);
        if (prediction) socket.emit("prediction:mine", { questionId: openQuestion.id, value: prediction.value });
    };

    // lastMessageId : repère du client pour une éventuelle reprise après coupure.
    onWithAck<JoinResponse>(socket, "room:join", async (name, reply) => {
        const result = await joinRoom(name);
        if (!result) return;
        if (!result.ok) return reply(result);
        reply({ ok: true, room: result.room.name, lastMessageId: await findLastMessageId(result.room.id) });
        await announceArrival(result.room);
    });

    // Bonus reprise après coupure : le client revient seul dans son salon et récupère les messages
    // enregistrés après le dernier qu'il a reçu.
    onWithAck<ResumeResponse>(socket, "room:resume", async (request, reply) => {
        const { room: name, afterMessageId } = (request ?? {}) as { room?: unknown; afterMessageId?: unknown };
        const result = await joinRoom(name);
        if (!result) return;
        if (!result.ok) return reply(result);
        const missedMessages = Number.isInteger(afterMessageId) ? await listMessagesAfter(result.room, Number(afterMessageId)) : [];
        reply({ ok: true, room: result.room.name, lastMessageId: await findLastMessageId(result.room.id), missedMessages });
        await announceArrival(result.room);
    });

    onWithAck<AckResponse>(socket, "room:leave", (_data, reply) => {
        leaveCurrentRoom();
        reply({ ok: true });
    });

    socket.on("room:message", async (text: unknown) => {
        const room = getPresence(socket.id)?.room;
        // Guard dans un salon + texte non vide + pas exclu (un exclu ne peut plus écrire)
        if (!room || !isNonEmptyString(text) || !(await isActiveMember(user.id, room.id))) return;
        // io.to(room) : tous les membres du salon, moi compris. L'id sert de repère pour la reprise.
        io.to(room.name).emit("room:message", await saveMessage(room, user.id, text));
    });

    socket.on("disconnect", () => {
        const room = removePresence(socket.id)?.room;
        if (!room) return;
        sendPresentUsernames(io, room);
        requestDashboardUpdate();
        io.to(room.name).emit("room:info", `${user.username} s'est déconnecté`);
    });
};
