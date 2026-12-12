import { useEffect, useState, type ReactNode } from "react";
import type { AuthUser } from "../types";
import { AuthContext } from "./auth-context";

const postJson = (url: string, body?: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

// Compte connecté pour toute l'appli. Le token est dans un cookie httpOnly (posé par le back) :
// le front ne le lit jamais, il demande seulement /api/me au chargement.
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/me").then(async (res) => setUser(res.ok ? await res.json() : null)).finally(() => setLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    const res = await postJson("/api/login", { username, password });
    const body = await res.json();
    if (!res.ok) return body.error as string;
    setUser(body);
    return null;
  };

  const logout = async () => {
    await postJson("/api/logout");
    setUser(null);
  };

  if (loading) return <p>Chargement…</p>;
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
