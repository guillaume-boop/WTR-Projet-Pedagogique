import { requireAdmin } from "../auth/socket-auth.js";
import type { Question } from "../generated/prisma/client.js";
import { createQuestion, findOpenQuestions, listQuestionsAwaitingResult, scheduleClose, toQuestionForRoom } from "../services/question.service.js";
import { listRooms } from "../services/room.service.js";
import type { AckResponse, AppServer, QuestionForRoom } from "../types.js";
import { onWithAck } from "../utils/ack.js";

// Namespace admin, réservé au rôle ADMIN : poser une question dans un salon.
export const ADMIN_NAMESPACE = "/admin";

// Liste des questions à trancher, poussée à tous les onglets admin quand elle change.
export const pushQuestionsAwaitingResult = async (io: AppServer) =>
    io.of(ADMIN_NAMESPACE).emit("questions:awaiting-result", await listQuestionsAwaitingResult());

// À la fin du chrono : le salon apprend que le vote est fermé, l'admin a un résultat à publier.
const scheduleQuestionClose = (io: AppServer, question: Question, roomName: string) =>
    scheduleClose(question, () => {
        io.to(roomName).emit("question:closed", { id: question.id });
        io.to(roomName).emit("room:info", `Vote fermé : ${question.label}`);
        void pushQuestionsAwaitingResult(io);
    });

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
        });

        socket.on("disconnect", (reason) => console.log("[admin] Admin parti :", socket.data.user.username, `(${reason})`));
        socket.emit("rooms", await listRooms());
        socket.emit("questions:awaiting-result", await listQuestionsAwaitingResult());
    });
};
