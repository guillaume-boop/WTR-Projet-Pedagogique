import FlameIcon from "./FlameIcon";

type Props = { users: string[]; me: string };

// Joueurs présents dans le salon : une flamme chacun, le sien entouré.
export default function ParticipantList({ users, me }: Props) {
  return (
    <ul className="players" aria-label="Présents dans le salon">
      {users.map((name) => (
        <li key={name} className={`player-chip${name === me ? " is-me" : ""}`}><FlameIcon /> {name}</li>
      ))}
    </ul>
  );
}
