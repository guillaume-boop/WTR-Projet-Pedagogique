import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "../auth/auth-context";
import { SseContext } from "./sse-context";

// Ouvre l'EventSource à la racine de l'appli : les notifications arrivent quelle que soit la page.
// Le cookie de connexion part avec la requête (même origine) ; reconnexion automatique du navigateur.
export default function SseProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [source, setSource] = useState<EventSource | null>(null);

  useEffect(() => {
    if (!user) return;
    const eventSource = new EventSource("/sse");
    // Exposé aux composants une fois ouvert (callback : pas de setState direct dans l'effet).
    eventSource.addEventListener("open", () => setSource(eventSource));
    // Déconnexion ou démontage : on ferme le flux.
    return () => { eventSource.close(); setSource(null); };
  }, [user]);

  return <SseContext.Provider value={source}>{children}</SseContext.Provider>;
}
