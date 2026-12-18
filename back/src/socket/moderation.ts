import { requestDashboardUpdate } from "../services/dashboard.service.js";
import { notify } from "../services/notification.service.js";
import { clearRoomForUser } from "../services/presence.service.js";
import { markExcluded } from "../services/room.service.js";
import type { AckResponse, AppServer } from "../types.js";
import { userRoom } from "./participant.socket.js";
import { sendPresentUsernames } from "./room.socket.js";

export const MANUAL_EXCLUSION_REASON = "Exclu par l'admin";

// Seule façon d'exclure un joueur d'un salon : modération de l'admin, et plus tard élimination.
// Base, puis sockets : le joueur est retiré tout de suite, sur tous ses onglets.
export const excludeFromRoom = async (io: AppServer, user: { id: number; username: string }, room: { id: number; name: string }, reason: string): Promise<AckResponse> => {
    const result = await markExcluded(user.id, room.id, reason);
    if (!result.ok) return result;

    clearRoomForUser(user.id, room.id);
    io.in(userRoom(user.id)).socketsLeave(room.name);
    io.to(userRoom(user.id)).emit("room:excluded", { room: room.name, reason });
    notify(user.id, `Vous avez été exclu de ${room.name} : ${reason}`);
    sendPresentUsernames(io, room);
    requestDashboardUpdate();
    io.to(room.name).emit("room:info", `${user.username} a été exclu (${reason})`);
    return { ok: true };
};
