import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useAuth } from "../auth/auth-context";
import { ackText, NAMESPACES } from "../realtime/socket";
import { useSocket } from "../realtime/useSocket";
import { useTypingUsers } from "../realtime/useTypingUsers";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, TYPING_SIGNAL_INTERVAL_MS } from "../constants";
import type { AckResponse, ChatLine, PrivateMessage, QuestionForRoom, RoomExcluded, RoomImage, RoomInfo, RoomMessage } from "../types";
import ConnectionDot from "../components/ConnectionDot";
import MessageList from "../components/MessageList";
import ParticipantList from "../components/ParticipantList";
import RoomQuestion from "../components/RoomQuestion";
import RoomStatusPill from "../components/RoomStatusPill";

// Espace joueur : salons, présents, question en cours, prono, discussion, images et messages privés.
// Back : back/src/socket/participant.socket.ts (+ room, prediction, private-message, typing, image)

type JoinResponse = AckResponse<{ room: string; lastMessageId: number }>;
type ResumeResponse = AckResponse<{ room: string; lastMessageId: number; missedMessages: RoomMessage[] }>;

const IMAGE_REFUSED = "Image refusée : PNG, JPEG, GIF ou WebP, 1 Mo maximum";
const typingList = new Intl.ListFormat("fr", { type: "conjunction" });

const toChatLine = ({ from, text }: RoomMessage): ChatLine => ({ kind: "message", from, text });

// Image reçue en binaire → data URL affichable par <img>.
const toDataUrl = (data: ArrayBuffer, type: string) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(new Blob([data], { type }));
  });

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
  // Son propre prono, rattaché à sa question : affiché seulement si c'est la question en cours.
  const [myPrediction, setMyPrediction] = useState<{ questionId: number; value: string } | null>(null);
  const [predictionError, setPredictionError] = useState("");
  const { typingUsers, onTyping, clear: clearTyping } = useTypingUsers();
  // Lus par le handler "connect" pour la reprise après coupure : salon à rejoindre, dernier message reçu.
  const currentRoomRef = useRef<string | null>(null);
  const lastMessageIdRef = useRef(0);
  // Heure du dernier signal « en train d'écrire » envoyé, 0 = aucun en cours.
  const lastTypingSignalRef = useRef(0);

  const addLine = (line: ChatLine) => setLines((prev) => [...prev, line]);

  // Vide tout ce qui dépend du salon courant.
  const resetRoomState = useCallback((room: string | null = null) => {
    currentRoomRef.current = room;
    setCurrentRoom(room);
    clearTyping();
    setParticipants([]);
    setQuestion(null);
    setPredictionError("");
  }, [clearTyping]);

  useEffect(() => {
    // Le cookie de connexion identifie le compte : pas de pseudo à envoyer.
    const socket = connect(NAMESPACES.participant);
    // Bonus reprise après coupure : le serveur a oublié notre salon, on y retourne seul
    // et on récupère les messages enregistrés pendant l'absence.
    socket.on("connect", () => {
      const room = currentRoomRef.current;
      if (!room) return;
      socket.emit("room:resume", { room, afterMessageId: lastMessageIdRef.current }, (response: ResumeResponse) => {
        if (!response.ok) {
          addLine({ kind: "info", text: `Retour dans ${room} impossible : ${response.error}` });
          resetRoomState();
          return;
        }
        lastMessageIdRef.current = response.lastMessageId;
        setLines((prev) => [...prev, ...response.missedMessages.map(toChatLine)]);
      });
    });
    socket.on("rooms", setRooms);
    socket.on("room:participants", setParticipants);
    socket.on("room:message", (message: RoomMessage) => {
      lastMessageIdRef.current = message.id;
      addLine(toChatLine(message));
    });
    socket.on("room:image", async ({ from, type, data }: RoomImage) => addLine({ kind: "image", from, src: await toDataUrl(data, type) }));
    socket.on("room:typing", onTyping);
    socket.on("room:info", (text: string) => addLine({ kind: "info", text }));
    socket.on("chat:private", ({ from, to, text }: PrivateMessage) => addLine({ kind: "private", from, to, text }));
    socket.on("question:opened", (opened: QuestionForRoom) => {
      setQuestion(opened);
      setQuestionClosed(false);
      setPredictionError("");
    });
    // Son propre prono : sur tous ses onglets, et renvoyé quand on revient dans le salon.
    socket.on("prediction:mine", setMyPrediction);
    // Le salon voit qui a voté, jamais sa réponse.
    socket.on("prediction:voted", ({ questionId, username }: { questionId: number; username: string }) =>
      setQuestion((prev) => (prev?.id === questionId ? { ...prev, votedUsernames: [...prev.votedUsernames, username] } : prev)));
    socket.on("question:closed", () => setQuestionClosed(true));
    // Réinitialisation par l'admin : plus de question en cours.
    socket.on("room:reset", () => setQuestion(null));
    // Exclusion : le serveur nous a déjà retirés du salon ; l'onglet qui y était revient à « aucun salon ».
    socket.on("room:excluded", ({ room, reason }: RoomExcluded) => {
      addLine({ kind: "info", text: `Vous avez été exclu de ${room} : ${reason}` });
      if (currentRoomRef.current === room) resetRoomState();
    });
  }, [connect, onTyping, resetRoomState]);

  const joinRoom = (room: string) => {
    if (room === currentRoom) return;
    socketRef.current?.emit("room:join", room, (response: JoinResponse) => {
      setRoomError(ackText(response, () => ""));
      if (!response.ok) return;
      // La question ouverte du nouveau salon (s'il y en a une) arrive juste après.
      resetRoomState(response.room);
      lastMessageIdRef.current = response.lastMessageId;
    });
  };

  const leaveRoom = () => socketRef.current?.emit("room:leave", (response: AckResponse) => { if (response.ok) resetRoomState(); });

  // Prono accepté : le bouton choisi se colore (event "prediction:mine") ; refus : la raison s'affiche sous la question.
  const sendPrediction = (questionId: number, value: string) =>
    socketRef.current?.emit("prediction:send", { questionId, value }, (response: AckResponse) => setPredictionError(ackText(response, () => "")));

  const stopTyping = () => {
    if (lastTypingSignalRef.current === 0) return;
    lastTypingSignalRef.current = 0;
    socketRef.current?.emit("typing", false);
  };

  // Signal répété au plus toutes les TYPING_SIGNAL_INTERVAL_MS tant que l'on tape un message pour le salon.
  const handleInput = (value: string) => {
    setInput(value);
    if (value.trim() === "" || recipient !== "") return stopTyping();
    if (Date.now() - lastTypingSignalRef.current < TYPING_SIGNAL_INTERVAL_MS) return;
    lastTypingSignalRef.current = Date.now();
    socketRef.current?.emit("typing", true);
  };

  // L'image part en binaire (ArrayBuffer) sur le WebSocket ; le serveur revérifie type et taille.
  const sendImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) return setChatError(IMAGE_REFUSED);
    setChatError("");
    socketRef.current?.emit("room:image", { type: file.type, data: await file.arrayBuffer() }, (response: AckResponse) => setChatError(ackText(response, () => "")));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentRoom || input.trim() === "") return;
    setInput("");
    setChatError("");
    stopTyping();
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
            <RoomQuestion question={question} closed={questionClosed} myUsername={myUsername} myChoice={myPrediction?.questionId === question?.id ? myPrediction?.value ?? null : null} error={predictionError} onPrediction={sendPrediction} />
          </>
        ) : (
          <div className="room-empty">Rejoignez un salon pour jouer</div>
        )}

        <section className="panel">
          <h3>Discussion</h3>
          <MessageList lines={lines} />
          <p className="typing" aria-live="polite">
            {typingUsers.length > 0 && `${typingList.format(typingUsers)} ${typingUsers.length > 1 ? "écrivent" : "écrit"}…`}
          </p>
          <form className="chat-form" onSubmit={handleSubmit}>
            <select value={recipient} aria-label="Destinataire" onChange={(e) => setRecipient(e.target.value)}>
              <option value="">Tout le salon</option>
              {participants.filter((name) => name !== myUsername).map((name) => <option key={name} value={name}>{name} (privé)</option>)}
            </select>
            <input placeholder={currentRoom ? "Écrire un message" : "Rejoignez un salon pour écrire"} aria-label="Message" autoComplete="off" required
              disabled={!currentRoom} value={input} onChange={(e) => handleInput(e.target.value)} />
            <label className={`file-button${currentRoom ? "" : " is-disabled"}`}>
              Image
              <input type="file" accept={IMAGE_TYPES.join(",")} disabled={!currentRoom} onChange={sendImage} />
            </label>
            <button type="submit" disabled={!currentRoom}>Envoyer</button>
          </form>
          {chatError && <p className="error">{chatError}</p>}
        </section>
      </div>
    </div>
  );
}
