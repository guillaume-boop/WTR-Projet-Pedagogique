import { fail } from "../errors.js";
import { requestDashboardUpdate } from "../services/dashboard.service.js";
import { getPresence } from "../services/presence.service.js";
import { castPrediction } from "../services/prediction.service.js";
import type { AckResponse, AppServer, AppSocket } from "../types.js";
import { onWithAck } from "../utils/ack.js";

// Prono d'un joueur : emit + ack (accepté, ou refus avec la raison).
export const registerPredictionHandlers = (io: AppServer, socket: AppSocket) => {
    const { user } = socket.data;

    onWithAck<AckResponse>(socket, "prediction:send", async (request, reply) => {
        const room = getPresence(socket.id)?.room;
        if (!room) return reply(fail("NOT_IN_ROOM"));
        const result = await castPrediction(user.id, room.id, request);
        if (!result.ok) return reply(result);
        reply({ ok: true });
        // Le salon voit seulement qui a voté, jamais sa réponse.
        io.to(room.name).emit("prediction:voted", { questionId: result.question.id, username: user.username });
        requestDashboardUpdate();
    });
};
