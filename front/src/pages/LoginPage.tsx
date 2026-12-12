import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/auth-context";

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
    <section>
      <h2>Connexion</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="identifiant" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
        <input type="password" placeholder="mot de passe" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Se connecter</button>
      </form>
      <p>{error}</p>
    </section>
  );
}
