import type { ChatLine } from "../types";

// Discussion du salon : messages, images, messages privés (couleur sable) et infos du serveur (grisées).
export default function MessageList({ lines }: { lines: ChatLine[] }) {
  return (
    <ul className="chat-lines" aria-live="polite">
      {lines.map((line, i) => {
        if (line.kind === "image") return <li key={i} className="chat-line"><span className="chat-from">{line.from}</span><img className="chat-image" src={line.src} alt={`Image envoyée par ${line.from}`} /></li>;
        if (line.kind === "info") return <li key={i} className="chat-line is-info">{line.text}</li>;
        if (line.kind === "private") return <li key={i} className="chat-line is-private"><span className="chat-from">{line.from} → {line.to}</span>{line.text}</li>;
        return <li key={i} className="chat-line"><span className="chat-from">{line.from}</span>{line.text}</li>;
      })}
    </ul>
  );
}
