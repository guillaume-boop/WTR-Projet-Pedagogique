import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSse } from "../realtime/sse-context";
import type { Notification } from "../types";

// Durée d'affichage d'un bandeau (minuteur d'affichage seulement : aucune requête au serveur).
const NOTIFICATION_DISPLAY_MS = 5000;

const STACK_STYLE: CSSProperties = { position: "fixed", top: 8, right: 8, zIndex: 1, display: "flex", flexDirection: "column", gap: 4 };
const TOAST_STYLE: CSSProperties = { background: "#222", color: "#fff", padding: "6px 10px", borderRadius: 4 };

type ShownNotification = Notification & { key: number };

// Notifications personnelles poussées en SSE (event "notification"), affichées quelle que soit la page.
// Back : back/src/services/notification.service.ts
export default function Notifications() {
  const source = useSse();
  const [shown, setShown] = useState<ShownNotification[]>([]);
  const nextKey = useRef(0);

  const dismiss = (key: number) => setShown((prev) => prev.filter((notification) => notification.key !== key));

  useEffect(() => {
    if (!source) return;
    const onNotification = (event: MessageEvent<string>) => {
      const key = nextKey.current++;
      setShown((prev) => [...prev, { ...(JSON.parse(event.data) as Notification), key }]);
      setTimeout(() => setShown((prev) => prev.filter((notification) => notification.key !== key)), NOTIFICATION_DISPLAY_MS);
    };
    source.addEventListener("notification", onNotification);
    return () => source.removeEventListener("notification", onNotification);
  }, [source]);

  return (
    <div style={STACK_STYLE} role="status">
      {shown.map(({ key, text }) => (
        <div key={key} style={TOAST_STYLE}>
          {text} <button aria-label="Fermer" onClick={() => dismiss(key)}>×</button>
        </div>
      ))}
    </div>
  );
}
