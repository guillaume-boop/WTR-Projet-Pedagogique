import { hashPassword } from "../src/auth/auth.service.js";
import { db } from "../src/db.js";

// Fixtures : 1 admin, 3 joueurs, 3 salons. Relançable sans doublon (upsert).
const USERS = [
    { username: "admin", password: "admin", role: "ADMIN" as const },
    { username: "alice", password: "alice", role: "USER" as const },
    { username: "bob", password: "bob", role: "USER" as const },
    { username: "carol", password: "carol", role: "USER" as const },
];
const ROOMS = ["foot", "tennis", "f1"];

for (const { username, password, role } of USERS) {
    await db.user.upsert({ where: { username }, update: {}, create: { username, passwordHash: hashPassword(password), role } });
}
for (const name of ROOMS) await db.room.upsert({ where: { name }, update: {}, create: { name } });

console.log("Fixtures chargées :", USERS.map((user) => user.username).join(", "), "|", ROOMS.join(", "));
await db.$disconnect();
