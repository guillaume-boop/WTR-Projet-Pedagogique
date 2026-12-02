import { useEffect, useRef, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";

// Namespace /admin protégé par un token.
// Les annonces partent vers les clients des salons (ouvrir Salons dans un autre onglet).
// Back : back/src/socket/admin-annonces.ts
const NAMESPACE = "/admin";

export default function AdminAnnonces() {
  // Socket du namespace admin, créé seulement quand on se connecte en admin.
  const adminSocketRef = useRef<Socket | null>(null);
  const [adminStatus, setAdminStatus] = useState("non connecté");
  const [connected, setConnected] = useState(false);
  const [token, setToken] = useState("");
  const [announce, setAnnounce] = useState("");

  // Démontage : on ferme le socket admin s'il existe.
  useEffect(() => () => { adminSocketRef.current?.disconnect(); }, []);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    // Nouvel essai : on ferme l'ancien socket admin s'il existe.
    adminSocketRef.current?.disconnect();
    // Token dans auth, pas dans l'URL (une URL finit dans les logs).
    const adminSocket = io(NAMESPACE, { auth: { token } });
    adminSocketRef.current = adminSocket;
    adminSocket.on("connect", () => { setAdminStatus("connecté"); setConnected(true); });
    adminSocket.on("disconnect", () => { setAdminStatus("déconnecté"); setConnected(false); });
    // Refus du middleware : err.message = "unauthorized".
    adminSocket.on("connect_error", (err) => { setAdminStatus(`refusé : ${err.message}`); setConnected(false); });
  };

  const handleAnnounce = (e: FormEvent) => {
    e.preventDefault();
    if (!adminSocketRef.current?.connected || announce.trim() === "") return;
    adminSocketRef.current.emit("admin:announce", announce);
    setAnnounce("");
  };

  return (
    <section>
      <h2>Admin <small>{adminStatus}</small></h2>
      <p>Les annonces s'affichent dans Salons (à ouvrir dans un autre onglet).</p>

      <form onSubmit={handleLogin}>
        <input type="password" placeholder="token admin" autoComplete="off" required value={token} onChange={(e) => setToken(e.target.value)} />
        <button type="submit">Connexion admin</button>
      </form>

      {connected && (
        <form onSubmit={handleAnnounce}>
          <input placeholder="annonce à tout le monde" autoComplete="off" required value={announce} onChange={(e) => setAnnounce(e.target.value)} />
          <button type="submit">Envoyer l'annonce</button>
        </form>
      )}
    </section>
  );
}
