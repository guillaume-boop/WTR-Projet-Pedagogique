import { PrismaPg } from "@prisma/adapter-pg";
import { DATABASE_URL } from "./config.js";
import { PrismaClient } from "./generated/prisma/client.js";

// Un seul client Prisma pour tout le back (Prisma 7 : connexion via l'adapter pg).
export const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) });
