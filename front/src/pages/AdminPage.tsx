import { useEffect, useState, type FormEvent } from "react";
import { ackFeedback, NAMESPACES, type Feedback } from "../realtime/socket";
import { useSocket } from "../realtime/useSocket";
import type { AckResponse, QuestionAwaitingResult, QuestionForRoom, QuestionType, RoomInfo, RoomMember } from "../types";
import AdminDashboard from "../components/AdminDashboard";
import ConnectionDot from "../components/ConnectionDot";
import FeedbackLine from "../components/FeedbackLine";
import QuestionResultForm from "../components/QuestionResultForm";
import RoomSelect from "../components/RoomSelect";

// Espace admin : namespace /admin, réservé au rôle ADMIN (vérifié par le back).
// Poser une question dans un salon ; le back tient le chrono et ferme le vote. Exclure un joueur d'un salon.
// Publier une actu ou le résultat d'une question : POST HTTP, puis le back pousse l'actu à tous en SSE.
// Back : back/src/socket/admin.socket.ts, back/src/news/news.routes.ts
const QUESTION_TYPES: Record<QuestionType, string> = { NUMBER: "nombre", BOOLEAN: "vrai / faux", OPTIONS: "options", TEXT: "texte" };
const OPTION_SLOTS = 4;

export default function AdminPage() {
  const { socketRef, status, connected, connect } = useSocket();
  const [rooms, setRooms] = useState<RoomInfo[]>([]);
  const [room, setRoom] = useState("");
  const [label, setLabel] = useState("");
  const [type, setType] = useState<QuestionType>("NUMBER");
  const [options, setOptions] = useState<string[]>(Array(OPTION_SLOTS).fill(""));
  const [durationSeconds, setDurationSeconds] = useState(30);
  const [questionFeedback, setQuestionFeedback] = useState<Feedback>(null);
  const [newsText, setNewsText] = useState("");
  const [newsFeedback, setNewsFeedback] = useState<Feedback>(null);
  // Questions fermées sans résultat, tenues à jour par le back via le socket admin.
  const [awaitingResult, setAwaitingResult] = useState<QuestionAwaitingResult[]>([]);
  const [resultFeedback, setResultFeedback] = useState<Feedback>(null);
  // Modération : membres non exclus du salon choisi, demandés au back à chaque choix et après chaque exclusion.
  const [moderationRoom, setModerationRoom] = useState("");
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [moderationFeedback, setModerationFeedback] = useState<Feedback>(null);
  const [resetFeedback, setResetFeedback] = useState<Feedback>(null);

  useEffect(() => {
    const socket = connect(NAMESPACES.admin);
    socket.on("rooms", setRooms);
    socket.on("questions:awaiting-result", setAwaitingResult);
  }, [connect]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    // Seules les options remplies partent ; le serveur vérifie qu'il y en a 2 à 4 (type options).
    const request = { room, label, type, durationSeconds, options: options.filter((option) => option.trim() !== "") };
    socketRef.current?.emit("question:create", request, (response: AckResponse<{ question: QuestionForRoom }>) => {
      setQuestionFeedback(ackFeedback(response, () => `Question posée dans ${room}`));
      if (response.ok) setLabel("");
    });
  };

  // Réponse HTTP du back : 2xx = fait, sinon { error } avec la raison.
  const httpFeedback = async (res: Response, okText: string): Promise<Feedback> => ({ ok: res.ok, text: res.ok ? okText : (await res.json()).error });

  const handlePublishNews = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/news", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: newsText }) });
    setNewsFeedback(await httpFeedback(res, "Actualité publiée"));
    if (res.ok) setNewsText("");
  };

  const publishResult = async (questionId: number, value: string) => {
    const res = await fetch(`/api/questions/${questionId}/result`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value }) });
    setResultFeedback(await httpFeedback(res, "Résultat publié"));
  };

  const loadMembers = (roomName: string) =>
    socketRef.current?.emit("room:members", roomName, (response: AckResponse<{ members: RoomMember[] }>) => setMembers(response.ok ? response.members : []));

  const selectModerationRoom = (roomName: string) => {
    setModerationRoom(roomName);
    setModerationFeedback(null);
    loadMembers(roomName);
  };

  const exclude = (username: string) =>
    socketRef.current?.emit("member:exclude", { room: moderationRoom, username }, (response: AckResponse) => {
      setModerationFeedback(ackFeedback(response, () => `${username} exclu de ${moderationRoom}`));
      loadMembers(moderationRoom);
    });

  // Outil de test : questions, pronos, inscriptions et exclusions du salon effacés ; les présents restent inscrits.
  const resetRoom = (roomName: string) => {
    if (!window.confirm(`Réinitialiser ${roomName} ? Questions, pronos, inscriptions et exclusions seront effacés.`)) return;
    socketRef.current?.emit("room:reset", roomName, (response: AckResponse) => {
      setResetFeedback(ackFeedback(response, () => `${roomName} réinitialisé`));
      if (response.ok && roomName === moderationRoom) loadMembers(roomName);
    });
  };

  return (
    <div className="admin-page">
      <AdminDashboard onReset={resetRoom} resetFeedback={resetFeedback} />

      <div className="admin-grid">
        <section className="panel">
          <h3>Poser une question <ConnectionDot connected={connected} status={status} /></h3>
          <form className="form-row" onSubmit={handleCreate}>
            <RoomSelect rooms={rooms} value={room} onChange={setRoom} />
            <select value={type} aria-label="Type de réponse" onChange={(e) => setType(e.target.value as QuestionType)}>
              {Object.entries(QUESTION_TYPES).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
            <label className="with-unit">
              <input type="number" min={5} max={600} aria-label="Durée en secondes" value={durationSeconds} onChange={(e) => setDurationSeconds(Number(e.target.value))} />
              s
            </label>
            <input placeholder="Intitulé" aria-label="Intitulé" autoComplete="off" required value={label} onChange={(e) => setLabel(e.target.value)} />
            {type === "OPTIONS" && options.map((option, i) => (
              <input key={i} placeholder={`Option ${i + 1}`} aria-label={`Option ${i + 1}`} autoComplete="off" value={option}
                onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? e.target.value : o)))} />
            ))}
            <button type="submit" className="button-primary">Poser</button>
          </form>
          <FeedbackLine feedback={questionFeedback} />
        </section>

        <section className="panel">
          <h3>Résultats à publier</h3>
          {awaitingResult.length === 0 && <p className="muted">Aucune question en attente</p>}
          <ul>
            {awaitingResult.map((question) => <li key={question.id}><QuestionResultForm question={question} onPublish={publishResult} /></li>)}
          </ul>
          <FeedbackLine feedback={resultFeedback} />
        </section>

        <section className="panel">
          <h3>Publier une actualité</h3>
          <form className="form-row" onSubmit={handlePublishNews}>
            <input placeholder="Prochaine partie à 21 h" aria-label="Actualité" autoComplete="off" required maxLength={500} value={newsText} onChange={(e) => setNewsText(e.target.value)} />
            <button type="submit">Publier</button>
          </form>
          <FeedbackLine feedback={newsFeedback} />
        </section>

        <section className="panel">
          <h3>Modération</h3>
          <RoomSelect rooms={rooms} value={moderationRoom} onChange={selectModerationRoom} />
          {moderationRoom && members.length === 0 && <p className="muted">Aucun membre à exclure</p>}
          <ul>
            {members.map(({ username, connected: inRoom }) => (
              <li key={username} className="member-row">
                <span className={`status-dot${inRoom ? " is-on" : ""}`} title={inRoom ? "Dans le salon" : "Absent du salon"} role="img" aria-label={inRoom ? "Dans le salon" : "Absent du salon"} />
                <span>{username}</span>
                <button onClick={() => exclude(username)}>Exclure</button>
              </li>
            ))}
          </ul>
          <FeedbackLine feedback={moderationFeedback} />
        </section>
      </div>
    </div>
  );
}
