import { db } from "../db.js";
import { fail } from "../errors.js";
import type { Question } from "../generated/prisma/client.js";
import type { AckResponse } from "../types.js";
import { isValidValue } from "./question.service.js";
import { isActiveMember } from "./room.service.js";

// Valide le prono puis l'enregistre, ou renvoie la raison du refus.
// Un prono par compte et par question (clé primaire) : recharger la page ne permet pas de revoter.
export const castPrediction = async (userId: number, roomId: number, request: unknown): Promise<AckResponse<{ question: Question; value: string }>> => {
    const { questionId, value } = (request ?? {}) as { questionId?: unknown; value?: unknown };
    const question = typeof questionId === "number" ? await db.question.findUnique({ where: { id: questionId } }) : null;
    if (!question) return fail("QUESTION_UNKNOWN");
    if (question.roomId !== roomId) return fail("NOT_IN_ROOM");
    if (question.closed || question.closesAt <= new Date()) return fail("VOTE_CLOSED");
    if (!(await isActiveMember(userId, roomId))) return fail("EXCLUDED");
    const trimmedValue = typeof value === "string" ? value.trim() : "";
    if (!isValidValue[question.type](trimmedValue, question.options)) return fail("VALUE_INVALID");
    if (await db.prediction.findUnique({ where: { questionId_userId: { questionId: question.id, userId } } })) return fail("ALREADY_VOTED");

    await db.prediction.create({ data: { questionId: question.id, userId, value: trimmedValue } });
    return { ok: true, question, value: trimmedValue };
};

// Prono déjà enregistré de ce compte : renvoyé à l'onglet qui (re)rejoint le salon.
export const findPrediction = (questionId: number, userId: number) => db.prediction.findUnique({ where: { questionId_userId: { questionId, userId } } });
