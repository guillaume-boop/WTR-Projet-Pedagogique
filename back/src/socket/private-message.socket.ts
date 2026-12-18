import { fail } from "../errors.js";
import { findUserInRoom, getPresence } from "../services/presence.service.js";
import { notify } from "../services/notification.service.js";
import { isActiveMember } from "../services/room.service.js";
import type { AckResponse, AppServer, AppSocket } from "../types.js";
import { onWithAck } from "../utils/ack.js";
import { isNonEmptyString } from "../utils/validation.js";
import { userRoom } from "./participant.socket.js";

// Bonus : message privé à un autre membre du salon.
export const registerPrivateMessageHandlers = (io: AppServer, socket: AppSocket) => {
    const { user } = socket.data;

    onWithAck<AckResponse>(socket, "chat:private", async (request, reply) => {
        const { to, text } = (request ?? {}) as { to?: unknown; text?: unknown };
        const room = getPresence(socket.id)?.room;
        if (!room) return reply(fail("NOT_IN_ROOM"));
        if (!(await isActiveMember(user.id, room.id))) return reply(fail("EXCLUDED"));
        const recipient = findUserInRoom(room.id, to);
        if (!recipient) return reply(fail("RECIPIENT_NOT_IN_ROOM"));
        if (!isNonEmptyString(text)) return reply(fail("TEXT_EMPTY"));
        reply({ ok: true });
        // Room du compte (pas le socket.id) : tous les onglets du destinataire, et ceux de l'expéditeur.
        io.to([userRoom(recipient.id), userRoom(user.id)]).emit("chat:private", { from: user.username, to: recipient.username, text });
        notify(recipient.id, `Message privé de ${user.username}`);
    });
};
