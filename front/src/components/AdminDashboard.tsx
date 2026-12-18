import { useEffect, useState } from "react";
import { useSecondsLeft } from "../realtime/useSecondsLeft";
import { useSse } from "../realtime/sse-context";
import type { Dashboard, RoomActivity } from "../types";

const STATUS_LABELS: Record<RoomActivity["status"], string> = { OPEN: "inscriptions", IN_GAME: "en cours", FINISHED: "terminée" };

function RoomActivityRow({ room }: { room: RoomActivity }) {
  const secondsLeft = useSecondsLeft(room.openQuestion?.closesAt);
  const { openQuestion } = room;
  return (
    <tr>
      <td>{room.name}</td>
      <td>{STATUS_LABELS[room.status]}</td>
      <td>{room.present.join(", ") || "—"}</td>
      <td>{room.playersInGame}</td>
      <td>{openQuestion ? `${openQuestion.label} (${secondsLeft} s)` : "—"}</td>
      <td>{openQuestion ? `${openQuestion.votes}/${openQuestion.expectedVotes}` : "—"}</td>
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

  if (!dashboard) return <p>Tableau de bord : en attente…</p>;
  return (
    <>
      <h3>Tableau de bord <small>{dashboard.connectedUsers} utilisateur(s) connecté(s)</small></h3>
      <table>
        <thead>
          <tr><th>Salon</th><th>Statut</th><th>Présents</th><th>En jeu</th><th>Question ouverte</th><th>Pronos</th></tr>
        </thead>
        <tbody>
          {dashboard.rooms.map((room) => <RoomActivityRow key={room.name} room={room} />)}
        </tbody>
      </table>
    </>
  );
}
