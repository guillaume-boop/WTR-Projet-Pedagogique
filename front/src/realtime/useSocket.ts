import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { connectTo, type ConnectOptions } from "./socket";

// Un socket par page : connexion, statut affiché, fermeture au démontage.
// connect() ferme l'ancien socket avant d'en ouvrir un nouveau (nouvel essai de pseudo / token).
export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState("non connecté");
  const [connected, setConnected] = useState(false);

  const connect = useCallback((namespace: string, options?: ConnectOptions) => {
    socketRef.current?.disconnect();
    const socket = connectTo(namespace, options);
    socketRef.current = socket;
    socket.on("connect", () => { setStatus("connecté"); setConnected(true); });
    socket.on("disconnect", () => { setStatus("déconnecté"); setConnected(false); });
    // Refus d'un middleware : err.message = la raison envoyée par le back.
    socket.on("connect_error", (err) => { setStatus(`refusé : ${err.message}`); setConnected(false); });
    return socket;
  }, []);

  // Démontage : on ferme le socket s'il existe.
  useEffect(() => () => { socketRef.current?.disconnect(); }, []);

  return { socketRef, status, connected, connect };
};
