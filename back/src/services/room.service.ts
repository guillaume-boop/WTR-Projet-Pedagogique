import { db } from "../db.js";
import { fail } from "../errors.js";
import type { Room } from "../generated/prisma/client.js";
import type { AckResponse } from "../types.js";

export const listRooms = () => db.room.findMany({ select: { name: true, status: true }, orderBy: { id: "asc" } });

export const findRoomByName = async (name: unknown) => (typeof name === "string" ? db.room.findUnique({ where: { name } }) : null);

const findMember = (userId: number, roomId: number) => db.member.findUnique({ where: { userId_roomId: { userId, roomId } } });

export const finishRoom = (roomId: number) => db.room.update({ where: { id: roomId }, data: { status: "FINISHED" } });

// Inscrit et pas exclu : peut écrire et pronostiquer.
export const isActiveMember = async (userId: number, roomId: number) => {
    const member = await findMember(userId, roomId);
    return member !== null && member.excludedAt === null;
};

// Membres inscrits et non exclus, connectés ou non : ceux que l'admin peut exclure.
export const listActiveMembers = async (roomId: number) => {
    const members = await db.member.findMany({ where: { roomId, excludedAt: null }, include: { user: true }, orderBy: { joinedAt: "asc" } });
    return members.map((member) => member.user);
};

// Enregistre l'exclusion en base : le joueur ne peut plus revenir, écrire ni pronostiquer.
export const markExcluded = async (userId: number, roomId: number, reason: string): Promise<AckResponse> => {
    if (!(await findMember(userId, roomId))) return fail("MEMBER_UNKNOWN");
    // Écriture conditionnelle : deux exclusions simultanées n'en enregistrent qu'une.
    const { count } = await db.member.updateMany({ where: { userId, roomId, excludedAt: null }, data: { excludedAt: new Date(), exclusionReason: reason } });
    if (count === 0) return fail("ALREADY_EXCLUDED");
    return { ok: true };
};

// Outil de test admin : le salon repart à zéro (questions, pronos, inscriptions, exclusions).
// Les comptes présents restent inscrits ; les messages sont gardés.
export const resetRoom = (roomId: number, presentUserIds: number[]) =>
    db.$transaction([
        db.prediction.deleteMany({ where: { question: { roomId } } }),
        db.question.deleteMany({ where: { roomId } }),
        db.member.deleteMany({ where: { roomId } }),
        db.member.createMany({ data: presentUserIds.map((userId) => ({ userId, roomId })) }),
        db.room.update({ where: { id: roomId }, data: { status: "OPEN" } }),
    ]);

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
