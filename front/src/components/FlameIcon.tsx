// Flamme : marque de l'appli et d'un joueur encore en jeu.
export default function FlameIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5.5C10 10 11 11 12 11c0-3-1.5-5.5 0-9z" />
    </svg>
  );
}
