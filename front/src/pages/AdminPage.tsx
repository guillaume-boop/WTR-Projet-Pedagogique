import { useEffect, useState, type FormEvent } from "react";
import { ackText, NAMESPACES } from "../realtime/socket";
import { useSocket } from "../realtime/useSocket";
import type { AckResponse, QuestionAwaitingResult, QuestionForRoom, QuestionType, RoomInfo, RoomMember } from "../types";
import AdminDashboard from "../components/AdminDashboard";
import QuestionResultForm from "../components/QuestionResultForm";
import RoomSelect from "../components/RoomSelect";

// Espace admin : namespace /admin, réservé au rôle ADMIN (vérifié par le back).
// Poser une question dans un salon ; le back tient le chrono et ferme le vote. Exclure un joueur d'un salon.
// Publier une actu ou le résultat d'une question : POST HTTP, puis le back pousse l'actu à tous en SSE.
// Back : back/src/socket/admin.socket.ts, back/src/news/news.routes.ts
const QUESTION_TYPES: Record<QuestionType, string> = { NUMBER: "nombre", BOOLEAN: "vrai / faux", OPTIONS: "options", TEXT: "texte" };
const OPTION_SLOTS = 4;

export default function AdminPage() {
  const { socketRef, status, connect } = useSocket();
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  const [room, setRoom] = useState("");
  const [label, setLabel] = useState("");
  const [type, setType] = useState<QuestionType>("NUMBER");
  const [options, setOptions] = useState<string[]>(Array(OPTION_SLOTS).fill(""));
  const [durationSeconds, setDurationSeconds] = useState(30);
  const [message, setMessage] = useState("");
  const [newsText, setNewsText] = useState("");
  const [newsMessage, setNewsMessage] = useState("");
  // Questions fermées sans résultat, tenues à jour par le back via le socket admin.
  const [awaitingResult, setAwaitingResult] = useState<QuestionAwaitingResult[]>([]);
  const [resultMessage, setResultMessage] = useState("");
  // Modération : membres non exclus du salon choisi, demandés au back à chaque choix et après chaque exclusion.
  const [moderationRoom, setModerationRoom] = useState("");
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [moderationMessage, setModerationMessage] = useState("");

  useEffect(() => {
    const socket = connect(NAMESPACES.admin);
    socket.on("rooms", setRooms);
    socket.on("questions:awaiting-result", setAwaitingResult);
  }, [connect]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    // Seules les options remplies partent ; le serveur vérifie qu'il y en a 2 à 4 (type options).
    const request = { room, label, type, durationSeconds, options: options.filter((option) => option.trim() !== "") };
    socketRef.current?.emit("question:create", request, (response: AckResponse<{ question: QuestionForRoom }>) =>
      setMessage(ackText(response, ({ question }) => `question posée dans ${room} : ${question.label}`)));
  };

  const handlePublishNews = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/news", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: newsText }) });
    setNewsMessage(res.ok ? "actualité publiée" : `refusé : ${(await res.json()).error}`);
    if (res.ok) setNewsText("");
  };

  const publishResult = async (questionId: number, value: string) => {
    const res = await fetch(`/api/questions/${questionId}/result`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value }) });
    setResultMessage(res.ok ? "résultat publié" : `refusé : ${(await res.json()).error}`);
  };

  const loadMembers = (roomName: string) =>
    socketRef.current?.emit("room:members", roomName, (response: AckResponse<{ members: RoomMember[] }>) => setMembers(response.ok ? response.members : []));

  const selectModerationRoom = (roomName: string) => {
    setModerationRoom(roomName);
    setModerationMessage("");
    loadMembers(roomName);
  };

  const exclude = (username: string) =>
    socketRef.current?.emit("member:exclude", { room: moderationRoom, username }, (response: AckResponse) => {
      setModerationMessage(ackText(response, () => `${username} exclu de ${moderationRoom}`));
      loadMembers(moderationRoom);
    });

  return (
    <section>
      <h2>Admin <small>{status}</small></h2>

      <AdminDashboard />

      <h3>Poser une question</h3>
      <form onSubmit={handleCreate}>
        <RoomSelect rooms={rooms} value={room} onChange={setRoom} />{" "}
        <input placeholder="intitulé" autoComplete="off" required value={label} onChange={(e) => setLabel(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value as QuestionType)}>
          {Object.entries(QUESTION_TYPES).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
        <input type="number" min={5} max={600} value={durationSeconds} onChange={(e) => setDurationSeconds(Number(e.target.value))} /> s
        {type === "OPTIONS" && options.map((option, i) => (
          <input key={i} placeholder={`option ${i + 1}`} autoComplete="off" value={option}
            onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? e.target.value : o)))} />
        ))}
        <button type="submit">Poser</button>
      </form>
      <p>{message}</p>

      <h3>Publier une actualité</h3>
      <form onSubmit={handlePublishNews}>
        <input placeholder="annonce" autoComplete="off" required maxLength={500} value={newsText} onChange={(e) => setNewsText(e.target.value)} />
        <button type="submit">Publier</button>
      </form>
      <p>{newsMessage}</p>

      <h3>Résultats à publier</h3>
      {awaitingResult.length === 0 && <p>Aucune question en attente de résultat</p>}
      {awaitingResult.map((question) => <QuestionResultForm key={question.id} question={question} onPublish={publishResult} />)}
      <p>{resultMessage}</p>

      <h3>Modération</h3>
      <RoomSelect rooms={rooms} value={moderationRoom} onChange={selectModerationRoom} />
      {moderationRoom && members.length === 0 && <p>Aucun membre à exclure</p>}
      <ul>
        {members.map(({ username, connected }) => (
          <li key={username}>{username} {connected ? "(dans le salon)" : "(absent)"} <button onClick={() => exclude(username)}>Exclure</button></li>
        ))}
      </ul>
      <p>{moderationMessage}</p>
    </section>
  );
}
