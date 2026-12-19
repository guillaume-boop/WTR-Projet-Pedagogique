import { useCallback, useRef, useState } from "react";
import { TYPING_EXPIRY_MS } from "../constants";

// Pseudos en train d'écrire dans le salon : ajoutés à chaque signal, retirés à l'arrêt
// ou faute de nouveau signal (coupure, onglet fermé).
export const useTypingUsers = () => {
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const remove = useCallback((username: string) => {
    clearTimeout(timers.current.get(username));
    timers.current.delete(username);
    setTypingUsers((prev) => prev.filter((name) => name !== username));
  }, []);

  const onTyping = useCallback(({ username, typing }: { username: string; typing: boolean }) => {
    if (!typing) return remove(username);
    clearTimeout(timers.current.get(username));
    timers.current.set(username, setTimeout(() => remove(username), TYPING_EXPIRY_MS));
    setTypingUsers((prev) => (prev.includes(username) ? prev : [...prev, username]));
  }, [remove]);

  const clear = useCallback(() => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();
    setTypingUsers([]);
  }, []);

  return { typingUsers, onTyping, clear };
};
