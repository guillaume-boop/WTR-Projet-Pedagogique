import type { Feedback } from "../realtime/socket";

// Retour d'une action : confirmation discrète, ou refus en rouge.
export default function FeedbackLine({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  return <p className={feedback.ok ? "feedback" : "error"} role="status">{feedback.text}</p>;
}
