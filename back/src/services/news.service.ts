import { db } from "../db.js";
import { fail } from "../errors.js";
import { sendToAll } from "../sse/sse.hub.js";
import type { AckResponse, NewsItem } from "../types.js";
import { isNonEmptyString } from "../utils/validation.js";

// Nombre d'actus renvoyées à l'ouverture du fil ; les suivantes arrivent en SSE.
const NEWS_HISTORY_SIZE = 20;
const NEWS_MAX_LENGTH = 500;

export const listRecentNews = (): Promise<NewsItem[]> => db.news.findMany({ orderBy: { id: "desc" }, take: NEWS_HISTORY_SIZE });

// Enregistre l'actu puis la pousse à toutes les connexions SSE ouvertes (event "news").
export const publishNews = async (text: string) => {
    const news = await db.news.create({ data: { text } });
    sendToAll("news", news);
    return news;
};

// Actu saisie par l'admin : validée ici, frontière avec le client.
export const publishAdminNews = async (request: unknown): Promise<AckResponse<{ news: NewsItem }>> => {
    const { text } = (request ?? {}) as { text?: unknown };
    if (!isNonEmptyString(text) || text.trim().length > NEWS_MAX_LENGTH) return fail("NEWS_INVALID");
    return { ok: true, news: await publishNews(text.trim()) };
};
