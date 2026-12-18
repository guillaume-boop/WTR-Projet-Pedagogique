import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/auth-context";
import { ackText, NAMESPACES } from "../realtime/socket";
import { useSocket } from "../realtime/useSocket";
import type { AckResponse, ChatLine, PrivateMessage, QuestionForRoom, RoomExcluded, RoomInfo, RoomMessage } from "../types";
import ConnectionDot from "../components/ConnectionDot";
import MessageList from "../components/MessageList";
import ParticipantList from "../components/ParticipantList";
import RoomQuestion from "../components/RoomQuestion";
import RoomStatusPill from "../components/RoomStatusPill";

// Espace joueur : salons, présents, question en cours, prono, discussion et messages privés.
// Back : back/src/socket/participant.socket.ts (+ room, prediction, private-message)
export default function RoomsPage() {
  const { user } = useAuth();
  const myUsername = user?.username ?? "";
  const { socketRef, status, connected, connect } = useSocket();
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  // Salon courant (un seul à la fois), null = aucun.
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [roomError, setRoomError] = useState("");
  const [participants, setParticipants] = useState<string[]>([]);
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [input, setInput] = useState("");
  const [chatError, setChatError] = useState("");
  // '' = tout le salon, sinon le pseudo du destinataire du message privé.
  const [recipient, setRecipient] = useState("");
  const [question, setQuestion] = useState<QuestionForRoom | null>(null);
  const [questionClosed, setQuestionClosed] = useState(false);
  const [myChoice, setMyChoice] = useState<string | null>(null);
  const [predictionError, setPredictionError] = useState("");

  const addLine = (line: ChatLine) => setLines((prev) => [...prev, line]);

  // Vide tout ce qui dépend du salon courant.
  const resetRoomState = (room: string | null = null) => {
    setCurrentRoom(room);
    setParticipants([]);
    setQuestion(null);
    setMyChoice(null);
    setPredictionError("");
  };

  useEffect(() => {
    // Le cookie de connexion identifie le compte : pas de pseudo à envoyer.
    const socket = connect(NAMESPACES.participant);
    // Après une reconnexion, le serveur a oublié notre salon : on repart sans salon.
    socket.on("connect", () => resetRoomState());
    socket.on("rooms", setRooms);
    socket.on("room:participants", setParticipants);
    socket.on("room:message", ({ from, text }: RoomMessage) => addLine({ kind: "message", from, text }));
    socket.on("room:info", (text: string) => addLine({ kind: "info", text }));
    socket.on("chat:private", ({ from, to, text }: PrivateMessage) => addLine({ kind: "private", from, to, text }));
    socket.on("question:opened", (opened: QuestionForRoom) => {
      setQuestion(opened);
      setQuestionClosed(false);
      setMyChoice(null);
      setPredictionError("");
    });
    // Le salon voit qui a voté, jamais sa réponse.
    socket.on("prediction:voted", ({ questionId, username }: { questionId: number; username: string }) =>
      setQuestion((prev) => (prev?.id === questionId ? { ...prev, votedUsernames: [...prev.votedUsernames, username] } : prev)));
    socket.on("question:closed", () => setQuestionClosed(true));
    // Exclusion : le serveur nous a déjà retirés du salon ; l'onglet qui y était revient à « aucun salon ».
    socket.on("room:excluded", ({ room, reason }: RoomExcluded) => {
      addLine({ kind: "info", text: `Vous avez été exclu de ${room} : ${reason}` });
      setCurrentRoom((prev) => (prev === room ? null : prev));
    });
  }, [connect]);

  const joinRoom = (room: string) => {
    if (room === currentRoom) return;
    socketRef.current?.emit("room:join", room, (response: AckResponse<{ room: string }>) => {
      setRoomError(ackText(response, () => ""));
      // La question ouverte du nouveau salon (s'il y en a une) arrive juste après.
      if (response.ok) resetRoomState(response.room);
    });
  };

  const leaveRoom = () => socketRef.current?.emit("room:leave", (response: AckResponse) => { if (response.ok) resetRoomState(); });

  // Prono accepté : le bouton choisi se colore ; refus : la raison s'affiche sous la question.
  const sendPrediction = (questionId: number, value: string) =>
    socketRef.current?.emit("prediction:send", { questionId, value }, (response: AckResponse) => {
      setPredictionError(ackText(response, () => ""));
      if (response.ok) setMyChoice(value);
    });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentRoom || input.trim() === "") return;
    setInput("");
    setChatError("");
    if (recipient === "") { socketRef.current?.emit("room:message", input); return; }
    // Privé : le serveur renvoie le message à nos onglets aussi, pas besoin de l'afficher ici.
    socketRef.current?.emit("chat:private", { to: recipient, text: input }, (response: AckResponse) => setChatError(ackText(response, () => "")));
  };

  return (
    <div className="rooms-page">
      <nav className="room-list" aria-label="Salons">
        <h3>Salons <ConnectionDot connected={connected} status={status} /></h3>
        {rooms.map(({ name, status: roomStatus }) => (
          <button key={name} className={`room-card${name === currentRoom ? " is-current" : ""}${roomStatus === "FINISHED" ? " is-finished" : ""}`}
            aria-current={name === currentRoom} onClick={() => joinRoom(name)}>
            <span className="room-card-name">{name}</span>
            <RoomStatusPill status={roomStatus} />
          </button>
        ))}
        {roomError && <p className="error">{roomError}</p>}
      </nav>

      <div className="room">
        {currentRoom ? (
          <>
            <div className="room-header">
              <h2>{currentRoom}</h2>
              <button className="button-ghost" onClick={leaveRoom}>Quitter le salon</button>
            </div>
            <ParticipantList users={participants} me={myUsername} />
            <RoomQuestion question={question} closed={questionClosed} myUsername={myUsername} myChoice={myChoice} error={predictionError} onPrediction={sendPrediction} />
          </>
        ) : (
          <div className="room-empty">Rejoignez un salon pour jouer</div>
        )}

        <section className="panel">
          <h3>Discussion</h3>
          <MessageList lines={lines} />
          <form className="chat-form" onSubmit={handleSubmit}>
            <select value={recipient} aria-label="Destinataire" onChange={(e) => setRecipient(e.target.value)}>
              <option value="">Tout le salon</option>
              {participants.filter((name) => name !== myUsername).map((name) => <option key={name} value={name}>{name} (privé)</option>)}
            </select>
            <input placeholder={currentRoom ? "Écrire un message" : "Rejoignez un salon pour écrire"} aria-label="Message" autoComplete="off" required
              disabled={!currentRoom} value={input} onChange={(e) => setInput(e.target.value)} />
            <button type="submit" disabled={!currentRoom}>Envoyer</button>
          </form>
          {chatError && <p className="error">{chatError}</p>}
        </section>
      </div>
    </div>
  );
}
