import { fail } from "../errors.js";
import { requestDashboardUpdate } from "../services/dashboard.service.js";
import { getPresence } from "../services/presence.service.js";
import { castPrediction } from "../services/prediction.service.js";
import type { AckResponse, AppServer, AppSocket } from "../types.js";
import { onWithAck } from "../utils/ack.js";
import { userRoom } from "./participant.socket.js";

// Prono d'un joueur : emit + ack (accepté, ou refus avec la raison).
export const registerPredictionHandlers = (io: AppServer, socket: AppSocket) => {
    const { user } = socket.data;

    onWithAck<AckResponse>(socket, "prediction:send", async (request, reply) => {
        const room = getPresence(socket.id)?.room;
        if (!room) return reply(fail("NOT_IN_ROOM"));
        const result = await castPrediction(user.id, room.id, request);
        if (!result.ok) return reply(result);
        reply({ ok: true });
        // Son propre choix : à tous ses onglets, et à eux seuls.
        io.to(userRoom(user.id)).emit("prediction:mine", { questionId: result.question.id, value: result.value });
        // Le salon voit seulement qui a voté, jamais sa réponse.
        io.to(room.name).emit("prediction:voted", { questionId: result.question.id, username: user.username });
        requestDashboardUpdate();
    });
};
