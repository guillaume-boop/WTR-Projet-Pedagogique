import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/auth-context";
import { ackText, NAMESPACES } from "../realtime/socket";
import { useSocket } from "../realtime/useSocket";
import type { AckResponse, PrivateMessage, QuestionForRoom, RoomExcluded, RoomMessage, RoomInfo } from "../types";
import ParticipantList from "../components/ParticipantList";
import MessageList from "../components/MessageList";
import RoomQuestion from "../components/RoomQuestion";

// Espace joueur : salons, présents, chat du salon, question en cours, prono, messages privés.
// Back : back/src/socket/participant.socket.ts (+ room, prediction, private-message)
// Libellé du bouton d'un salon selon son statut (liste renvoyée par le back à chaque changement).
const ROOM_STATUS_LABELS: Record<RoomInfo["status"], string> = { OPEN: "", IN_GAME: "(partie en cours)", FINISHED: "(terminée)" };

export default function RoomsPage() {
  const { user } = useAuth();
  const myUsername = user?.username ?? "";
  const { socketRef, status, connect } = useSocket();
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  // Salon courant (un seul à la fois), null = aucun.
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [roomError, setRoomError] = useState("");
  const [participants, setParticipants] = useState<string[]>([]);
  const [lines, setLines] = useState<string[]>([]);
  const [input, setInput] = useState("");
  // '' = tout le salon, sinon le pseudo du destinataire du message privé.
  const [recipient, setRecipient] = useState("");
  const [question, setQuestion] = useState<QuestionForRoom | null>(null);
  const [questionClosed, setQuestionClosed] = useState(false);
  const [predictionMessage, setPredictionMessage] = useState("");

  const addLine = (line: string) => setLines((prev) => [...prev, line]);

  // Vide tout ce qui dépend du salon courant.
  const resetRoomState = (room: string | null = null) => {
    setCurrentRoom(room);
    setParticipants([]);
    setQuestion(null);
    setPredictionMessage("");
  };

  useEffect(() => {
    // Le cookie de connexion identifie le compte : pas de pseudo à envoyer.
    const socket = connect(NAMESPACES.participant);
    // Après une reconnexion, le serveur a oublié notre salon : on repart sans salon.
    socket.on("connect", () => resetRoomState());
    socket.on("rooms", setRooms);
    socket.on("room:participants", setParticipants);
    socket.on("room:message", ({ room, from, text }: RoomMessage) => addLine(`[${room}] ${from} : ${text}`));
    socket.on("room:info", addLine);
    socket.on("chat:private", ({ from, to, text }: PrivateMessage) => addLine(`[privé] ${from} → ${to} : ${text}`));
    socket.on("question:opened", (opened: QuestionForRoom) => { setQuestion(opened); setQuestionClosed(false); setPredictionMessage(""); });
    // Le salon voit qui a voté, jamais sa réponse.
    socket.on("prediction:voted", ({ questionId, username }: { questionId: number; username: string }) =>
      setQuestion((prev) => (prev?.id === questionId ? { ...prev, votedUsernames: [...prev.votedUsernames, username] } : prev)));
    socket.on("question:closed", () => setQuestionClosed(true));
    // Exclusion : le serveur nous a déjà retirés du salon ; l'onglet qui y était revient à « aucun salon ».
    socket.on("room:excluded", ({ room, reason }: RoomExcluded) => {
      addLine(`Vous avez été exclu de ${room} : ${reason}`);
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

  const sendPrediction = (questionId: number, value: string) =>
    socketRef.current?.emit("prediction:send", { questionId, value }, (response: AckResponse) => setPredictionMessage(ackText(response, () => "prono enregistré")));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentRoom || input.trim() === "") return;
    setInput("");
    if (recipient === "") { socketRef.current?.emit("room:message", input); return; }
    // Privé : le serveur renvoie le message à nos onglets aussi, pas besoin de l'afficher ici.
    socketRef.current?.emit("chat:private", { to: recipient, text: input }, (response: AckResponse) => { if (!response.ok) addLine(ackText(response, () => "")); });
  };

  return (
    <section>
      <h2>Salons <small>{status}</small></h2>

      {rooms.map(({ name, status: roomStatus }) => (
        <button key={name} onClick={() => joinRoom(name)}>{name} {ROOM_STATUS_LABELS[roomStatus]}</button>
      ))}{" "}
      <button onClick={leaveRoom} disabled={!currentRoom}>Quitter</button>
      <p>Salon courant : {currentRoom ?? "aucun"} {roomError}</p>

      {currentRoom && (
        <>
          <ParticipantList title="Présents dans le salon" users={participants} myId={myUsername} />
          <RoomQuestion question={question} closed={questionClosed} myUsername={myUsername} predictionMessage={predictionMessage} onPrediction={sendPrediction} />
        </>
      )}

      <MessageList lines={lines} />

      <form onSubmit={handleSubmit}>
        <select value={recipient} onChange={(e) => setRecipient(e.target.value)}>
          <option value="">Tout le salon</option>
          {participants.filter((name) => name !== myUsername).map((name) => <option key={name} value={name}>{name} (privé)</option>)}
        </select>{" "}
        <input autoComplete="off" required value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit" disabled={!currentRoom}>Envoyer</button>
      </form>
    </section>
  );
}
