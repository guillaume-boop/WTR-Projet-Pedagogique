import type { RoomInfo } from "../types";

const PILLS: Record<RoomInfo["status"], { label: string; className: string }> = {
  OPEN: { label: "inscriptions", className: "pill-open" },
  IN_GAME: { label: "en cours", className: "pill-live" },
  FINISHED: { label: "terminée", className: "pill-done" },
};

// Statut d'un salon : pastille seule, partagée par la page joueur et le tableau de bord.
export default function RoomStatusPill({ status }: { status: RoomInfo["status"] }) {
  const { label, className } = PILLS[status];
  return <span className={`pill ${className}`}>{label}</span>;
}
