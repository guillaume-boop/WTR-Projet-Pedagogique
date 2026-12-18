import { useEffect, useState } from "react";
import { useSecondsLeft } from "../realtime/useSecondsLeft";
import { useSse } from "../realtime/sse-context";
import type { Dashboard, RoomActivity } from "../types";
import RoomStatusPill from "./RoomStatusPill";

function RoomActivityRow({ room }: { room: RoomActivity }) {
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
    </tr>
  );
}

// Tableau de bord : instantané poussé par le back en SSE (event "dashboard") à chaque changement, sans requête.
// Back : back/src/services/dashboard.service.ts
export default function AdminDashboard() {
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
          <tr><th>Salon</th><th>Statut</th><th>Présents</th><th>En jeu</th><th>Question</th><th>Pronos</th><th>Temps</th></tr>
        </thead>
        <tbody>
          {dashboard?.rooms.map((room) => <RoomActivityRow key={room.name} room={room} />)}
        </tbody>
      </table>
    </section>
  );
}
