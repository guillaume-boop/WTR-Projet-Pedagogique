import { createContext, useContext } from "react";

// La connexion SSE de l'appli (une seule, ouverte à la racine), ou null si personne n'est connecté.
export const SseContext = createContext<EventSource | null>(null);

// Les composants s'abonnent avec source.addEventListener("nom", …) dans un useEffect.
export const useSse = () => useContext(SseContext);
