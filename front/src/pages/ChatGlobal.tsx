import { useEffect, useRef, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";

// Chat global + liste des connectés.
// Back : back/src/socket/chat-global.ts
const NAMESPACE = "/chat-global";

type ChatMessage = { from: string; text: string };

export default function ChatGlobal() {
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState("connexion…");
  const [myId, setMyId] = useState<string | undefined>();
  const [users, setUsers] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    const socket = io(NAMESPACE);
    socketRef.current = socket;

    socket.on("connect", () => { setStatus(`connecté (${socket.id})`); setMyId(socket.id); });
    socket.on("disconnect", () => setStatus("déconnecté"));
    socket.on("chat:message", (message: ChatMessage) => setMessages((prev) => [...prev, message]));
    // Reçu à chaque connexion/déconnexion : la liste complète des ids connectés.
    socket.on("chat:users", (socketIds: string[]) => setUsers(socketIds));

    return () => { socket.disconnect(); };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() === "") return;
    socketRef.current?.emit("chat:message", input);
    setInput("");
  };

  return (
    <section>
      <h2>Chat global <small>{status}</small></h2>

      <h3>Connectés</h3>
      <ul>
        {users.map((id) => <li key={id}>{id === myId ? `${id} (moi)` : id}</li>)}
      </ul>

      <h3>Messages</h3>
      <ul>
        {messages.map((m, i) => <li key={i}>{m.from} : {m.text}</li>)}
      </ul>

      <form onSubmit={handleSubmit}>
        <input autoComplete="off" required value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">Envoyer</button>
      </form>
    </section>
  );
}
