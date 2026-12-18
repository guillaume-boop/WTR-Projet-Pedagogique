import { sendToUser } from "../sse/sse.hub.js";

// Notification personnelle : event SSE "notification" sur tous les onglets de ce compte, et de lui seul.
// Pas de stockage : elle n'existe qu'en direct.
export const notify = (userId: number, text: string) => sendToUser(userId, "notification", { text, createdAt: new Date() });
