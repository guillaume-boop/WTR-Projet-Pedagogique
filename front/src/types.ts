// Payloads échangés avec le back (voir back/src/types.ts).
export type AuthUser = { id: number; username: string; role: "USER" | "ADMIN" };

export type RoomInfo = { name: string; status: "OPEN" | "IN_GAME" | "FINISHED" };

export type RoomMessage = { id: number; room: string; from: string; text: string };
export type RoomImage = { from: string; type: string; data: ArrayBuffer };
export type PrivateMessage = { from: string; to: string; text: string };

// Ligne de la discussion du salon : message, image, message privé, ou info du serveur (arrivée, départ, exclusion…).
export type ChatLine =
  | { kind: "message"; from: string; text: string }
  | { kind: "image"; from: string; src: string }
  | { kind: "private"; from: string; to: string; text: string }
  | { kind: "info"; text: string };

export type QuestionType = "NUMBER" | "BOOLEAN" | "OPTIONS" | "TEXT";

// Vue du salon : la question et qui a voté, jamais les réponses.
export type QuestionForRoom = { id: number; label: string; type: QuestionType; options: string[]; closesAt: string; votedUsernames: string[] };

// Membre d'un salon vu par l'admin pour la modération (namespace /admin, event "room:members").
export type RoomMember = { username: string; connected: boolean };

// Reçu par tous les onglets du joueur exclu.
export type RoomExcluded = { room: string; reason: string };

// Question fermée dont l'admin doit publier la bonne réponse (poussée sur le namespace /admin).
export type QuestionAwaitingResult = { id: number; room: string; label: string; type: QuestionType; options: string[] };

// Tableau de bord admin : instantané complet poussé en SSE (event "dashboard").
export type RoomActivity = {
  name: string;
  status: RoomInfo["status"];
  present: string[];
  playersInGame: number;
  openQuestion: { label: string; closesAt: string; votes: number; expectedVotes: number } | null;
};
export type Dashboard = { connectedUsers: number; rooms: RoomActivity[] };

// Notification personnelle : event SSE "notification", jamais stockée.
export type Notification = { text: string; createdAt: string };

// Actualité : historique via GET /api/news, puis event SSE "news".
export type NewsItem = { id: number; text: string; createdAt: string };

// Réponse d'un accusé de réception : succès (+ données) ou refus motivé.
export type AckResponse<Data extends object = Record<never, never>> = ({ ok: true } & Data) | { ok: false; error: string };
