import { db } from "../db.js";
import { fail } from "../errors.js";
import { QuestionType, type Question, type Room } from "../generated/prisma/client.js";
import type { AckResponse, QuestionAwaitingResult, QuestionForRoom } from "../types.js";
import { isListOfNonEmptyStrings, isNonEmptyString } from "../utils/validation.js";
import { findRoomByName } from "./room.service.js";

// Réponse valide selon le type de question.
export const isValidValue: Record<QuestionType, (value: string, options: string[]) => boolean> = {
    NUMBER: (value) => /^-?\d+(\.\d+)?$/.test(value),
    BOOLEAN: (value, options) => options.includes(value),
    OPTIONS: (value, options) => options.includes(value),
    TEXT: (value) => value !== "",
};

// Options imposées par le type (OPTIONS : celles de l'admin, NUMBER / TEXT : aucune).
const FIXED_OPTIONS: Partial<Record<QuestionType, string[]>> = { BOOLEAN: ["vrai", "faux"] };

const isQuestionType = (type: unknown): type is QuestionType => Object.values(QuestionType).includes(type as QuestionType);

// Un salon a au plus une question ouverte.
export const findOpenQuestion = (roomId: number) => db.question.findFirst({ where: { roomId, closed: false } });

export const findOpenQuestions = () => db.question.findMany({ where: { closed: false }, include: { room: true } });

// Vue du salon : la question et qui a voté, jamais la valeur des pronos.
export const toQuestionForRoom = async ({ id, label, type, options, closesAt }: Question): Promise<QuestionForRoom> => {
    const predictions = await db.prediction.findMany({ where: { questionId: id }, select: { user: { select: { username: true } } }, orderBy: { createdAt: "asc" } });
    return { id, label, type, options, closesAt, votedUsernames: predictions.map((prediction) => prediction.user.username) };
};

// Valide la demande de l'admin puis crée la question, ou renvoie la raison du refus.
export const createQuestion = async (request: unknown): Promise<AckResponse<{ question: Question; room: Room }>> => {
    const { room: roomName, label, type, options, durationSeconds = 30 } = (request ?? {}) as Record<string, unknown>;
    const room = await findRoomByName(roomName);
    if (!room) return fail("ROOM_UNKNOWN");
    if (room.status === "FINISHED") return fail("GAME_FINISHED");
    if (!isNonEmptyString(label)) return fail("LABEL_MISSING");
    if (!isQuestionType(type)) return fail("TYPE_UNKNOWN");
    if (type === "OPTIONS" && (!isListOfNonEmptyStrings(options) || options.length < 2 || options.length > 4)) return fail("OPTIONS_INVALID");
    if (!Number.isInteger(durationSeconds) || Number(durationSeconds) < 5 || Number(durationSeconds) > 600) return fail("DURATION_INVALID");
    if (await findOpenQuestion(room.id)) return fail("QUESTION_ALREADY_OPEN");

    const question = await db.question.create({
        data: {
            roomId: room.id,
            label: label.trim(),
            type,
            options: type === "OPTIONS" ? (options as string[]).map((option) => option.trim()) : (FIXED_OPTIONS[type] ?? []),
            closesAt: new Date(Date.now() + Number(durationSeconds) * 1000),
        },
    });
    return { ok: true, question, room };
};

// Questions fermées sans bonne réponse : ce que l'admin doit encore trancher.
export const listQuestionsAwaitingResult = async (): Promise<QuestionAwaitingResult[]> => {
    const questions = await db.question.findMany({ where: { closed: true, answer: null }, include: { room: true }, orderBy: { closesAt: "asc" } });
    return questions.map(({ id, room, label, type, options }) => ({ id, room: room.name, label, type, options }));
};

// Enregistre la bonne réponse d'une question fermée, une seule fois (pas de correction possible).
export const setQuestionAnswer = async (questionId: number, value: unknown): Promise<AckResponse<{ question: Question & { room: Room; answer: string } }>> => {
    const question = Number.isInteger(questionId) ? await db.question.findUnique({ where: { id: questionId }, include: { room: true } }) : null;
    if (!question) return fail("QUESTION_UNKNOWN");
    if (!question.closed) return fail("VOTE_NOT_CLOSED");
    const answer = typeof value === "string" ? value.trim() : "";
    if (!isValidValue[question.type](answer, question.options)) return fail("VALUE_INVALID");
    // Écriture conditionnelle : deux onglets admin qui publient en même temps n'enregistrent qu'une réponse.
    const { count } = await db.question.updateMany({ where: { id: question.id, answer: null }, data: { answer } });
    if (count === 0) return fail("RESULT_ALREADY_PUBLISHED");
    return { ok: true, question: { ...question, answer } };
};

// Rappel « vote bientôt fermé », envoyé ce nombre de secondes avant closesAt.
export const CLOSING_REMINDER_SECONDS = 10;

// Programmé seulement s'il reste plus que ce délai (question plus longue, ou pas encore dépassé après un redémarrage).
export const scheduleClosingReminder = (question: Question, onReminder: () => void) => {
    const delay = question.closesAt.getTime() - CLOSING_REMINDER_SECONDS * 1000 - Date.now();
    if (delay > 0) setTimeout(onReminder, delay);
};

// Membres non exclus du salon qui n'ont pas encore voté pour cette question.
export const listMembersWithoutPrediction = (question: Question) =>
    db.user.findMany({ where: { members: { some: { roomId: question.roomId, excludedAt: null } }, predictions: { none: { questionId: question.id } } } });

// Le chrono est tenu par le serveur : fermeture à closesAt, même si personne ne fait rien.
// La 1re question fermée démarre la partie : le salon se ferme aux nouveaux joueurs.
export const scheduleClose = (question: Question, onClosed: () => void) =>
    setTimeout(async () => {
        await db.question.update({ where: { id: question.id }, data: { closed: true } });
        await db.room.updateMany({ where: { id: question.roomId, status: "OPEN" }, data: { status: "IN_GAME" } });
        onClosed();
    }, Math.max(0, question.closesAt.getTime() - Date.now()));
