import { useEffect, useRef, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";

// Salons de discussion (rooms).
// Back : back/src/socket/salons.ts
// Les annonces de l'admin arrivent aussi ici.
const NAMESPACE = "/salons";
const ROOMS = ["js", "php", "devops"];

type RoomMessage = { room: string; from: string; text: string };

export default function Salons() {
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState("connexion…");
  const [myId, setMyId] = useState<string | undefined>();
  const [users, setUsers] = useState<string[]>([]);
  const [lines, setLines] = useState<string[]>([]);
  const [input, setInput] = useState("");
  // Salon courant (un seul à la fois), null = aucun.
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);

  const addLine = (line: string) => setLines((prev) => [...prev, line]);

  useEffect(() => {
    const socket = io(NAMESPACE);
    socketRef.current = socket;

    // Après une reconnexion, le serveur a oublié nos rooms : on repart sans salon.
    socket.on("connect", () => { setStatus(`connecté (${socket.id})`); setMyId(socket.id); setCurrentRoom(null); });
    socket.on("disconnect", () => setStatus("déconnecté"));
    socket.on("room:message", ({ room, from, text }: RoomMessage) => addLine(`[${room}] ${from} : ${text}`));
    socket.on("room:info", (text: string) => addLine(text));
    socket.on("announce", (text: string) => addLine(`[annonce] ${text}`));
    socket.on("chat:users", (socketIds: string[]) => setUsers(socketIds));

    return () => { socket.disconnect(); };
  }, []);

  // Clic sur un salon : on quitte l'ancien puis on rejoint le nouveau.
  const joinRoom = (room: string) => {
    if (room === currentRoom) return;
    if (currentRoom) socketRef.current?.emit("room:leave", currentRoom);
    socketRef.current?.emit("room:join", room);
    setCurrentRoom(room);
  };

  const leaveRoom = () => {
    if (!currentRoom) return;
    socketRef.current?.emit("room:leave", currentRoom);
    setCurrentRoom(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentRoom || input.trim() === "") return;
    socketRef.current?.emit("room:message", { room: currentRoom, text: input });
    setInput("");
  };

  return (
    <section>
      <h2>Salons <small>{status}</small></h2>

      <h3>Connectés</h3>
      <ul>
        {users.map((id) => <li key={id}>{id === myId ? `${id} (moi)` : id}</li>)}
      </ul>

      <h3>Salons <small>(courant : {currentRoom ?? "aucun"})</small></h3>
      {ROOMS.map((room) => <button key={room} onClick={() => joinRoom(room)}>{room}</button>)}{" "}
      <button onClick={leaveRoom}>Quitter</button>

      <h3>Messages</h3>
      <ul>
        {lines.map((line, i) => <li key={i}>{line}</li>)}
      </ul>

      <form onSubmit={handleSubmit}>
        <input autoComplete="off" required value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit" disabled={!currentRoom}>Envoyer</button>
      </form>
    </section>
  );
}
