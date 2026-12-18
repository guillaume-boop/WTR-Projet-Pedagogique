import { useState, type FormEvent } from "react";
import { useSecondsLeft } from "../realtime/useSecondsLeft";
import type { QuestionForRoom } from "../types";

type Props = {
  question: QuestionForRoom | null;
  closed: boolean;
  myUsername: string;
  // Valeur pronostiquée par ce joueur (acceptée par le serveur), null tant qu'il n'a pas voté.
  myChoice: string | null;
  error: string;
  onPrediction: (questionId: number, value: string) => void;
};

// Question du salon : compte à rebours, boutons de choix (le sien coloré), qui a voté.
// Vote fermé : compteur grisé et boutons désactivés, sans texte en plus.
export default function RoomQuestion({ question, closed, myUsername, myChoice, error, onPrediction }: Props) {
  const [value, setValue] = useState("");
  const secondsLeft = useSecondsLeft(question?.closesAt);
  if (!question) return <div className="room-empty">En attente de la prochaine question</div>;

  const isClosed = closed || secondsLeft === 0;
  const canVote = !isClosed && !question.votedUsernames.includes(myUsername);
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onPrediction(question.id, value);
  };

  return (
    <section className="question">
      <div className="question-head">
        <h2 className="question-label">{question.label}</h2>
        <span className={`countdown${isClosed ? " is-closed" : ""}`} aria-label="Temps restant">{isClosed ? 0 : secondsLeft} s</span>
      </div>
      {question.options.length > 0 ? (
        <div className="choices">
          {question.options.map((option) => (
            <button key={option} className={`choice${option === myChoice ? " is-chosen" : ""}`} disabled={!canVote} aria-pressed={option === myChoice} onClick={() => onPrediction(question.id, option)}>
              {option}
            </button>
          ))}
        </div>
      ) : (
        <form className="form-row" onSubmit={handleSubmit}>
          <input type={question.type === "NUMBER" ? "number" : "text"} aria-label="Votre pronostic" required disabled={!canVote} value={myChoice ?? value} onChange={(e) => setValue(e.target.value)} />
          <button type="submit" className="button-primary" disabled={!canVote}>Pronostiquer</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      <p className="question-foot">Ont voté : {question.votedUsernames.join(", ") || "personne"}</p>
    </section>
  );
}
