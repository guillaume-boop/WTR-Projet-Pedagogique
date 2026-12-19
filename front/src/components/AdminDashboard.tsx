import { useEffect, useState } from "react";
import { useSecondsLeft } from "../realtime/useSecondsLeft";
import { useSse } from "../realtime/sse-context";
import type { Feedback } from "../realtime/socket";
import type { Dashboard, RoomActivity } from "../types";
import FeedbackLine from "./FeedbackLine";
import RoomStatusPill from "./RoomStatusPill";

type Props = { onReset: (roomName: string) => void; resetFeedback: Feedback };

function RoomActivityRow({ room, onReset }: { room: RoomActivity; onReset: Props["onReset"] }) {
  const secondsLeft = useSecondsLeft(room.openQuestion?.closesAt);
  const { openQuestion } = room;
  return (
    <tr>
      <td>{room.name}</td>
      <td><RoomStatusPill status={room.status} /></td>
      <td>{room.present.join(", ") || "—"}</td>
      <td>{room.playersInGame}</td>
      <td>{openQuestion ? openQuestion.label : "—"}</td>
      <td>{openQuestion ? `${openQuestion.votes}/${openQuestion.expectedVotes}` : "—"}</td>
      <td>{openQuestion ? <span className={`countdown${secondsLeft === 0 ? " is-closed" : ""}`}>{secondsLeft} s</span> : "—"}</td>
      <td><button className="button-ghost" onClick={() => onReset(room.name)}>Réinitialiser</button></td>
    </tr>
  );
}

// Tableau de bord : instantané poussé par le back en SSE (event "dashboard") à chaque changement, sans requête.
// Réinitialiser un salon (outil de test) : demandé sur le socket admin par la page.
// Back : back/src/services/dashboard.service.ts
export default function AdminDashboard({ onReset, resetFeedback }: Props) {
  const source = useSse();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);

  useEffect(() => {
    if (!source) return;
    const onDashboard = (event: MessageEvent<string>) => setDashboard(JSON.parse(event.data) as Dashboard);
    source.addEventListener("dashboard", onDashboard);
    return () => source.removeEventListener("dashboard", onDashboard);
  }, [source]);

  return (
    <section className="panel">
      <h3>Joueurs connectés</h3>
      <p className="metric">{dashboard ? dashboard.connectedUsers : "—"}</p>
      <table className="dashboard-table">
        <thead>
          <tr><th>Salon</th><th>Statut</th><th>Présents</th><th>En jeu</th><th>Question</th><th>Pronos</th><th>Temps</th><th><span className="visually-hidden">Actions</span></th></tr>
        </thead>
        <tbody>
          {dashboard?.rooms.map((room) => <RoomActivityRow key={room.name} room={room} onReset={onReset} />)}
        </tbody>
      </table>
      <FeedbackLine feedback={resetFeedback} />
    </section>
  );
}
