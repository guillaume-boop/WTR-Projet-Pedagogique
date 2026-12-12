type Props = { users: string[]; myId: string | undefined; title?: string };

// Liste des connectés (ids ou pseudos), le mien marqué « (moi) ».
export default function ParticipantList({ users, myId, title = "Connectés" }: Props) {
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {users.map((id) => <li key={id}>{id === myId ? `${id} (moi)` : id}</li>)}
      </ul>
    </>
  );
}
