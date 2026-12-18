import { useEffect, useState } from "react";
import { useSse } from "../realtime/sse-context";
import type { NewsItem } from "../types";

// Ajoute des actus sans doublon, la plus récente en haut.
const mergeNews = (current: NewsItem[], incoming: NewsItem[]) => {
  const byId = new Map([...current, ...incoming].map((news) => [news.id, news]));
  return [...byId.values()].sort((a, b) => b.id - a.id);
};

// Fil d'actualités : historique par HTTP, puis chaque nouvelle actu poussée en SSE (event "news").
// L'historique est rechargé à chaque (re)connexion du flux : rien n'est perdu pendant une coupure.
// Back : back/src/news/news.routes.ts
export default function NewsFeed() {
  const source = useSse();
  const [news, setNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    if (!source) return;
    const loadHistory = () => fetch("/api/news").then((res) => res.json()).then((history: NewsItem[]) => setNews((prev) => mergeNews(prev, history)));
    const onNews = (event: MessageEvent<string>) => setNews((prev) => mergeNews(prev, [JSON.parse(event.data) as NewsItem]));
    void loadHistory();
    source.addEventListener("open", loadHistory);
    source.addEventListener("news", onNews);
    return () => {
      source.removeEventListener("open", loadHistory);
      source.removeEventListener("news", onNews);
    };
  }, [source]);

  return (
    <aside className="panel" aria-label="Actualités">
      <h3>Actualités</h3>
      {news.length === 0 && <p className="muted">Aucune actualité pour le moment</p>}
      <ul className="news-list">
        {news.map(({ id, text, createdAt }) => (
          <li key={id} className="news-item">
            <time className="news-time" dateTime={createdAt}>{new Date(createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
            {text}
          </li>
        ))}
      </ul>
    </aside>
  );
}
