import type { Question, Room } from "../generated/prisma/client.js";
import { requestDashboardUpdate } from "../services/dashboard.service.js";
import { splitPlayers } from "../services/game.service.js";
import { publishNews } from "../services/news.service.js";
import { notify } from "../services/notification.service.js";
import { finishRoom, listRooms } from "../services/room.service.js";
import type { AppServer } from "../types.js";
import { excludeFromRoom } from "./moderation.js";

const WRONG_ANSWER_REASON = "Éliminé : mauvaise réponse";
const NO_PREDICTION_REASON = "Éliminé : pas de prono";

// Liste des salons avec leur statut, renvoyée à tous les joueurs quand un statut change.
export const pushRooms = async (io: AppServer) => io.emit("rooms", await listRooms());

// Après le résultat : perdants et absents éliminés (même fonction que la modération), puis fin de partie ou suite.
export const resolveQuestion = async (io: AppServer, question: Question & { room: Room }, answer: string) => {
    const { room } = question;
    const { winners, losers, absents } = await splitPlayers(question, answer);
    for (const user of losers) await excludeFromRoom(io, user, room, WRONG_ANSWER_REASON);
    for (const user of absents) await excludeFromRoom(io, user, room, NO_PREDICTION_REASON);

    if (winners.length >= 2) {
        io.to(room.name).emit("room:info", `Survivants : ${winners.map((user) => user.username).join(", ")}`);
        for (const user of winners) notify(user.id, `Bonne réponse ! Vous restez en jeu dans ${room.name}`);
        return;
    }
    // Un seul survivant : vainqueur. Aucun : tout le monde s'est trompé, partie terminée sans vainqueur.
    await finishRoom(room.id);
    requestDashboardUpdate();
    if (winners[0]) notify(winners[0].id, `Vous remportez ${room.name} !`);
    await publishNews(winners[0] ? `${winners[0].username} remporte ${room.name} !` : `Partie terminée dans ${room.name} : aucun survivant`);
    await pushRooms(io);
};
