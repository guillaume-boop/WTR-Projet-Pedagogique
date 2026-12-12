import { db } from "../db.js";
import { fail } from "../errors.js";
import type { Room } from "../generated/prisma/client.js";
import type { AckResponse } from "../types.js";

export const listRooms = () => db.room.findMany({ select: { name: true, status: true }, orderBy: { id: "asc" } });

export const findRoomByName = async (name: unknown) => (typeof name === "string" ? db.room.findUnique({ where: { name } }) : null);

const findMember = (userId: number, roomId: number) => db.member.findUnique({ where: { userId_roomId: { userId, roomId } } });

// Inscrit et pas exclu : peut écrire et pronostiquer.
export const isActiveMember = async (userId: number, roomId: number) => {
    const member = await findMember(userId, roomId);
    return member !== null && member.excludedAt === null;
};

// Entrée dans un salon : refusée si exclu, ou si la partie a commencé et qu'on n'est pas inscrit.
// Pendant les inscriptions, la première entrée inscrit le joueur ; un inscrit qui recharge revient.
export const enterRoom = async (userId: number, name: unknown): Promise<AckResponse<{ room: Room }>> => {
    const room = await findRoomByName(name);
    if (!room) return fail("ROOM_UNKNOWN");
    const member = await findMember(userId, room.id);
    if (member?.excludedAt) return fail("EXCLUDED");
    if (!member && room.status !== "OPEN") return fail("GAME_STARTED");
    if (!member) await db.member.create({ data: { userId, roomId: room.id } });
    return { ok: true, room };
};
