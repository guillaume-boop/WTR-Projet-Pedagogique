import { useEffect, useRef, useState } from "react";
import { useSse } from "../realtime/sse-context";
import type { Notification } from "../types";

// Durée d'affichage d'un bandeau (minuteur d'affichage seulement : aucune requête au serveur).
const NOTIFICATION_DISPLAY_MS = 5000;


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
    <div className="toasts" role="status">
      {shown.map(({ key, text }) => (
        <div key={key} className="toast">
          <span>{text}</span>
          <button aria-label="Fermer" onClick={() => dismiss(key)}>×</button>
        </div>
      ))}
    </div>
  );
}
