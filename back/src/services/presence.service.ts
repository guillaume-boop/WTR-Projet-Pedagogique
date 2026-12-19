import type { AuthUser } from "../types.js";

// Qui est connecté, et dans quel salon (en mémoire : c'est l'état des sockets, pas des données).
// Une entrée par socket : un même compte peut avoir plusieurs onglets.
type Presence = { user: AuthUser; room: { id: number; name: string } | null };
const presenceBySocketId = new Map<string, Presence>();

export const addPresence = (socketId: string, user: AuthUser) => presenceBySocketId.set(socketId, { user, room: null });

export const getPresence = (socketId: string) => presenceBySocketId.get(socketId);

// Retire la présence et la renvoie (pour prévenir son ancien salon).
export const removePresence = (socketId: string) => {
    const presence = presenceBySocketId.get(socketId);
    presenceBySocketId.delete(socketId);
    return presence;
};

const presencesInRoom = (roomId: number) => [...presenceBySocketId.values()].filter((presence) => presence.room?.id === roomId);

// Pseudos présents dans le salon, sans doublon (plusieurs onglets = une seule fois).
export const getUsernamesInRoom = (roomId: number) => [...new Set(presencesInRoom(roomId).map((presence) => presence.user.username))];

// Exclusion : les onglets de ce compte ne sont plus dans ce salon.
export const clearRoomForUser = (userId: number, roomId: number) => {
    for (const presence of presenceBySocketId.values()) if (presence.user.id === userId && presence.room?.id === roomId) presence.room = null;
};

// Comptes présents dans le salon, sans doublon : ceux qu'une réinitialisation garde inscrits.
export const getUserIdsInRoom = (roomId: number) => [...new Set(presencesInRoom(roomId).map((presence) => presence.user.id))];

export const findUserInRoom = (roomId: number, username: unknown) => presencesInRoom(roomId).find((presence) => presence.user.username === username)?.user;
