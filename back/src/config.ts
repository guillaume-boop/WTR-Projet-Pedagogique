// Variables d'environnement, lues une seule fois ici (voir .env.example).
export const PORT = Number(process.env.PORT) || 3000;
export const DATABASE_URL = process.env.DATABASE_URL;
// Pas de secret par défaut : sans JWT_SECRET, le serveur refuse de démarrer.
if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET manquant (voir .env.example)");
export const JWT_SECRET = process.env.JWT_SECRET;
