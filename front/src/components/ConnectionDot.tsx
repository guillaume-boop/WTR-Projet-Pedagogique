// État du socket de la page : point vert ou rouge, le libellé exact au survol et pour les lecteurs d'écran.
export default function ConnectionDot({ connected, status }: { connected: boolean; status: string }) {
  return <span className={`status-dot${connected ? " is-on" : ""}`} title={status} role="img" aria-label={status} />;
}
