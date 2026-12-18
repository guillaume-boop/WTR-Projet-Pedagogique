import type { RoomInfo } from "../types";

type Props = { rooms: RoomInfo[]; value: string; onChange: (room: string) => void };

// Liste déroulante des salons (envoyés par le back à la connexion).
export default function RoomSelect({ rooms, value, onChange }: Props) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} required>
      <option value="">Choisir un salon</option>
      {rooms.map(({ name }) => <option key={name} value={name}>{name}</option>)}
    </select>
  );
}
