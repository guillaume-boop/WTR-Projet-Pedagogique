import { requireAdmin } from "../auth/socket-auth.js";
import { db } from "../db.js";
import { fail } from "../errors.js";
import type { Question } from "../generated/prisma/client.js";
import { getUserIdsInRoom, getUsernamesInRoom } from "../services/presence.service.js";
import { requestDashboardUpdate } from "../services/dashboard.service.js";
import { notify } from "../services/notification.service.js";
import {
    CLOSING_REMINDER_SECONDS,
    createQuestion,
    findOpenQuestion,
    findOpenQuestions,
    listMembersWithoutPrediction,
    listQuestionsAwaitingResult,
    scheduleClose,
    scheduleClosingReminder,
    toQuestionForRoom,
} from "../services/question.service.js";
import { findRoomByName, listActiveMembers, listRooms, resetRoom } from "../services/room.service.js";
import type { AckResponse, AppServer, QuestionForRoom, RoomMember } from "../types.js";
import { onWithAck } from "../utils/ack.js";
import { pushRooms } from "./game.js";
import { excludeFromRoom, MANUAL_EXCLUSION_REASON } from "./moderation.js";

// Namespace admin, réservé au rôle ADMIN : poser une question dans un salon, exclure un joueur.
export const ADMIN_NAMESPACE = "/admin";

// Liste des questions à trancher, poussée à tous les onglets admin quand elle change.
export const pushQuestionsAwaitingResult = async (io: AppServer) =>
    io.of(ADMIN_NAMESPACE).emit("questions:awaiting-result", await listQuestionsAwaitingResult());

// Chronos d'une question ouverte, tenus par le serveur.
// Rappel : ceux qui n'ont pas encore voté sont notifiés (SSE) peu avant la fermeture.
// Fermeture : le salon apprend que le vote est fermé, l'admin a un résultat à publier,
// et les joueurs voient le salon passer en « partie en cours » (1re question).
const scheduleQuestionClose = (io: AppServer, question: Question, roomName: string) => {
    scheduleClosingReminder(question, async () => {
        for (const user of await listMembersWithoutPrediction(question)) notify(user.id, `Plus que ${CLOSING_REMINDER_SECONDS} s pour voter dans ${roomName}`);
    });
    scheduleClose(question, () => {
        io.to(roomName).emit("question:closed", { id: question.id });
        io.to(roomName).emit("room:info", `Vote fermé : ${question.label}`);
        void pushQuestionsAwaitingResult(io);
        void pushRooms(io);
        requestDashboardUpdate();
    });
};

// Au démarrage du serveur : les questions encore ouvertes retrouvent leur chrono.
export const rescheduleOpenQuestions = async (io: AppServer) => {
    for (const question of await findOpenQuestions()) scheduleQuestionClose(io, question, question.room.name);
};

export const registerAdminSocket = (io: AppServer) => {
    const admin = io.of(ADMIN_NAMESPACE);

    admin.use(requireAdmin);

    admin.on("connection", async (socket) => {
        console.log("[admin] Admin connecté :", socket.data.user.username);

        onWithAck<AckResponse<{ question: QuestionForRoom }>>(socket, "question:create", async (request, reply) => {
            const result = await createQuestion(request);
            if (!result.ok) return reply(result);
            const question = await toQuestionForRoom(result.question);
            reply({ ok: true, question });
            io.to(result.room.name).emit("question:opened", question);
            scheduleQuestionClose(io, result.question, result.room.name);
            requestDashboardUpdate();
            // Prévient aussi les membres qui ne sont pas dans le salon en ce moment.
            for (const user of await listActiveMembers(result.room.id)) notify(user.id, `Nouvelle question dans ${result.room.name} : ${question.label}`);
        });

        // Modération : membres excluables d'un salon, à la demande (choix du salon, après une exclusion).
        onWithAck<AckResponse<{ members: RoomMember[] }>>(socket, "room:members", async (roomName, reply) => {
            const room = await findRoomByName(roomName);
            if (!room) return reply(fail("ROOM_UNKNOWN"));
            const present = getUsernamesInRoom(room.id);
            const members = await listActiveMembers(room.id);
            reply({ ok: true, members: members.map(({ username }) => ({ username, connected: present.includes(username) })) });
        });

        onWithAck<AckResponse>(socket, "member:exclude", async (request, reply) => {
            const { room: roomName, username } = (request ?? {}) as { room?: unknown; username?: unknown };
            const room = await findRoomByName(roomName);
            if (!room) return reply(fail("ROOM_UNKNOWN"));
            const user = typeof username === "string" ? await db.user.findUnique({ where: { username } }) : null;
            if (!user) return reply(fail("MEMBER_UNKNOWN"));
            reply(await excludeFromRoom(io, user, room, MANUAL_EXCLUSION_REASON));
        });

        // Outil de test : remet le salon à zéro. Refusé pendant un vote (son chrono tourne encore).
        onWithAck<AckResponse>(socket, "room:reset", async (roomName, reply) => {
            const room = await findRoomByName(roomName);
            if (!room) return reply(fail("ROOM_UNKNOWN"));
            if (await findOpenQuestion(room.id)) return reply(fail("VOTE_IN_PROGRESS"));
            await resetRoom(room.id, getUserIdsInRoom(room.id));
            reply({ ok: true });
            io.to(room.name).emit("room:reset");
            io.to(room.name).emit("room:info", `Salon ${room.name} réinitialisé`);
            void pushRooms(io);
            void pushQuestionsAwaitingResult(io);
            requestDashboardUpdate();
        });

        socket.on("disconnect", (reason) => console.log("[admin] Admin parti :", socket.data.user.username, `(${reason})`));
        socket.emit("rooms", await listRooms());
        socket.emit("questions:awaiting-result", await listQuestionsAwaitingResult());
    });
};
