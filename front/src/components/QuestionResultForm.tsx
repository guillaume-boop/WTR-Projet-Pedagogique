import { useState, type FormEvent } from "react";
import type { QuestionAwaitingResult } from "../types";

type Props = { question: QuestionAwaitingResult; onPublish: (questionId: number, value: string) => void };

// Bonne réponse d'une question fermée : choix parmi les options (options, vrai / faux), ou valeur libre (nombre, texte).
export default function QuestionResultForm({ question, onPublish }: Props) {
  const [value, setValue] = useState(question.options[0] ?? "");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onPublish(question.id, value);
  };

  return (
    <form className="result-row" onSubmit={handleSubmit}>
      <span className="result-label"><span className="muted">{question.room}</span> · {question.label}</span>
      {question.options.length > 0 ? (
        <select value={value} aria-label="Bonne réponse" onChange={(e) => setValue(e.target.value)}>
          {question.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input type={question.type === "NUMBER" ? "number" : "text"} aria-label="Bonne réponse" required autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} />
      )}
      <button type="submit" className="button-primary">Publier</button>
    </form>
  );
}
