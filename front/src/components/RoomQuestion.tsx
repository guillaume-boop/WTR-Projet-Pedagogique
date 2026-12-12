import { useEffect, useState, type FormEvent } from "react";
import type { QuestionForRoom } from "../types";

type Props = {
  question: QuestionForRoom | null;
  closed: boolean;
  myUsername: string;
  predictionMessage: string;
  onPrediction: (questionId: number, value: string) => void;
};

// Secondes restantes avant closesAt. Le chrono est tenu par le serveur :
// le client ne fait qu'afficher le compte à rebours (aucune requête).
const useSecondsLeft = (closesAt: string | undefined) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return closesAt ? Math.max(0, Math.ceil((new Date(closesAt).getTime() - now) / 1000)) : 0;
};

// Question du salon : saisie selon le type, compte à rebours, qui a voté.
export default function RoomQuestion({ question, closed, myUsername, predictionMessage, onPrediction }: Props) {
  const [value, setValue] = useState("");
  const secondsLeft = useSecondsLeft(question?.closesAt);
  if (!question) return <h3>Aucune question</h3>;

  const canVote = !closed && secondsLeft > 0 && !question.votedUsernames.includes(myUsername);
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onPrediction(question.id, value);
  };

  return (
    <>
      <h3>{question.label} <small>{closed || secondsLeft === 0 ? "(vote fermé)" : `(${secondsLeft} s)`}</small></h3>
      {question.options.map((option) => <button key={option} disabled={!canVote} onClick={() => onPrediction(question.id, option)}>{option}</button>)}
      {question.options.length === 0 && (
        <form onSubmit={handleSubmit}>
          <input type={question.type === "NUMBER" ? "number" : "text"} required value={value} onChange={(e) => setValue(e.target.value)} />
          <button type="submit" disabled={!canVote}>Pronostiquer</button>
        </form>
      )}
      <p>Ont voté : {question.votedUsernames.join(", ") || "personne"}</p>
      <p>{predictionMessage}</p>
    </>
  );
}
