type Props = { lines: string[] };

// Lignes de messages déjà formatées par la page.
export default function MessageList({ lines }: Props) {
  return (
    <>
      <h3>Messages</h3>
      <ul>
        {lines.map((line, i) => <li key={i}>{line}</li>)}
      </ul>
    </>
  );
}
