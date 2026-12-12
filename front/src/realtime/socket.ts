import { io, type ManagerOptions, type SocketOptions } from "socket.io-client";
import type { AckResponse } from "../types";

// Namespaces du back (back/src/socket/*.socket.ts).
export const NAMESPACES = { participant: "/", admin: "/admin" } as const;

export type ConnectOptions = Partial<ManagerOptions & SocketOptions>;

// Chemin relatif : passe par le proxy Vite /socket.io (ws: true).
// Même origine : le cookie de connexion part tout seul avec le handshake.
export const connectTo = (namespace: string, options?: ConnectOptions) => io(namespace, options);

// Texte à afficher pour la réponse d'un ack : message de succès, ou « refusé : raison ».
export const ackText = <Data extends object>(response: AckResponse<Data>, okText: (success: { ok: true } & Data) => string) =>
  response.ok ? okText(response) : `refusé : ${response.error}`;
