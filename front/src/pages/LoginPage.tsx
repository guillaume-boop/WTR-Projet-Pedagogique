import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/auth-context";
import FlameIcon from "../components/FlameIcon";
import { APP_NAME } from "../constants";

// Connexion avec un compte de test (voir le README).
export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError((await login(username, password)) ?? "");
  };

  return (
    <section className="panel login">
      <h2 className="brand"><FlameIcon size={20} /> {APP_NAME}</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Identifiant" aria-label="Identifiant" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
        <input type="password" placeholder="Mot de passe" aria-label="Mot de passe" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="button-primary">Se connecter</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
