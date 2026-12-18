import { db } from "../db.js";
import type { Question, QuestionType, User } from "../generated/prisma/client.js";
import { listActiveMembers } from "./room.service.js";

// Texte : sans casse, sans accents, sans aucun espace (« Saint Étienne » = « sainteetienne »).
const normalizeText = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/\s+/g, "").toLowerCase();

// Prono correct selon le type de question. Nombre : seule la valeur exacte gagne (12 = 12.0).
const isCorrectByType: Record<QuestionType, (prediction: string, answer: string) => boolean> = {
    NUMBER: (prediction, answer) => Number(prediction) === Number(answer),
    BOOLEAN: (prediction, answer) => prediction === answer,
    OPTIONS: (prediction, answer) => prediction === answer,
    TEXT: (prediction, answer) => normalizeText(prediction) === normalizeText(answer),
};

export type PlayerSplit = { winners: User[]; losers: User[]; absents: User[] };

// Joueurs encore en jeu (membres non exclus, connectés ou non) triés selon leur prono sur cette question.
export const splitPlayers = async (question: Question, answer: string): Promise<PlayerSplit> => {
    const players = await listActiveMembers(question.roomId);
    const predictions = await db.prediction.findMany({ where: { questionId: question.id } });
    const valueByUserId = new Map(predictions.map((prediction) => [prediction.userId, prediction.value]));

    const split: PlayerSplit = { winners: [], losers: [], absents: [] };
    for (const player of players) {
        const value = valueByUserId.get(player.id);
        if (value === undefined) split.absents.push(player);
        else if (isCorrectByType[question.type](value, answer)) split.winners.push(player);
        else split.losers.push(player);
    }
    return split;
};
