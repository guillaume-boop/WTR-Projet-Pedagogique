import { db } from "../db.js";
import type { RoomMessage } from "../types.js";

const toRoomMessage = (roomName: string, { id, text, user }: { id: number; text: string; user: { username: string } }): RoomMessage =>
    ({ id, room: roomName, from: user.username, text });

export const saveMessage = async (room: { id: number; name: string }, userId: number, text: string) =>
    toRoomMessage(room.name, await db.message.create({ data: { roomId: room.id, userId, text }, include: { user: true } }));

// Dernier message du salon : repère du client pour savoir ce qu'il a manqué en cas de coupure.
export const findLastMessageId = async (roomId: number) =>
    (await db.message.findFirst({ where: { roomId }, orderBy: { id: "desc" }, select: { id: true } }))?.id ?? 0;

// Messages du salon arrivés après ce repère, dans l'ordre.
export const listMessagesAfter = async (room: { id: number; name: string }, afterMessageId: number) => {
    const messages = await db.message.findMany({ where: { roomId: room.id, id: { gt: afterMessageId } }, include: { user: true }, orderBy: { id: "asc" } });
    return messages.map((message) => toRoomMessage(room.name, message));
};
