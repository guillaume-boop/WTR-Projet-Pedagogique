import { useEffect, useState } from "react";

// Secondes restantes avant closesAt. Le chrono est tenu par le serveur :
// le client ne fait qu'afficher le compte à rebours (aucune requête).
export const useSecondsLeft = (closesAt: string | undefined) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return closesAt ? Math.max(0, Math.ceil((new Date(closesAt).getTime() - now) / 1000)) : 0;
};
