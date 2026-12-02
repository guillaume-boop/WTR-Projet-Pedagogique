import { useEffect, useRef, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";

// Chat global + messages privés vers un socket précis.
// Back : back/src/socket/messages-prives.ts
const NAMESPACE = "/messages-prives";

type ChatMessage = { from: string; text: string };

export default function MessagesPrives() {
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState("connexion…");
  const [myId, setMyId] = useState<string | undefined>();
  const [users, setUsers] = useState<string[]>([]);
  // Lignes déjà formatées : global, privé reçu ou privé envoyé.
  const [lines, setLines] = useState<string[]>([]);
  const [input, setInput] = useState("");
  // '' = tout le monde (chat global).
  const [recipient, setRecipient] = useState("");

  const addLine = (line: string) => setLines((prev) => [...prev, line]);

  useEffect(() => {
    const socket = io(NAMESPACE);
    socketRef.current = socket;

    socket.on("connect", () => { setStatus(`connecté (${socket.id})`); setMyId(socket.id); });
    socket.on("disconnect", () => setStatus("déconnecté"));
    socket.on("chat:message", ({ from, text }: ChatMessage) => addLine(`${from} : ${text}`));
    socket.on("chat:private", ({ from, text }: ChatMessage) => addLine(`[privé] ${from} : ${text}`));
    socket.on("chat:users", (socketIds: string[]) => {
      setUsers(socketIds);
      // Destinataire parti : on repasse en chat global.
      setRecipient((current) => (socketIds.includes(current) ? current : ""));
    });

    return () => { socket.disconnect(); };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const socket = socketRef.current;
    if (!socket || input.trim() === "") return;
    if (recipient === "") {
      // global
      socket.emit("chat:message", input);
    } else {
      // privé : le serveur ne nous le renvoie pas, on l'affiche nous-mêmes.
      socket.emit("chat:private", { to: recipient, text: input });
      addLine(`[privé] ${socket.id} → ${recipient} : ${input}`);
    }
    setInput("");
  };

  return (
    <section>
      <h2>Messages privés <small>{status}</small></h2>

      <h3>Connectés</h3>
      <ul>
        {users.map((id) => <li key={id}>{id === myId ? `${id} (moi)` : id}</li>)}
      </ul>

      <h3>Messages</h3>
      <ul>
        {lines.map((line, i) => <li key={i}>{line}</li>)}
      </ul>

      <form onSubmit={handleSubmit}>
        <select value={recipient} onChange={(e) => setRecipient(e.target.value)}>
          <option value="">Tout le monde</option>
          {users.filter((id) => id !== myId).map((id) => <option key={id} value={id}>{id}</option>)}
        </select>{" "}
        <input autoComplete="off" required value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">Envoyer</button>
      </form>
    </section>
  );
}
