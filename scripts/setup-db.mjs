import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Missing DATABASE_URL in environment (.env.local)");
  process.exit(1);
}

const pool = new Pool({ connectionString });

const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-me-in-production-32chars",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  database: pool,
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      phone: { type: "string", required: false, defaultValue: "" },
      licensePlate: { type: "string", required: false, defaultValue: "" },
      role: { type: "string", required: false, defaultValue: "customer", input: false },
    },
  },
});

const { runMigrations } = await getMigrations(auth.options);
await runMigrations();
console.log("PostgreSQL Better Auth migrations applied.");

const existing = await pool.query('SELECT id FROM "user" WHERE email = $1', [
  "admin@arianabandenservice.example",
]);

if (existing.rowCount === 0) {
  await auth.api.signUpEmail({
    body: {
      email: "admin@arianabandenservice.example",
      password: "admin1234",
      name: "Ariana Admin",
      phone: "+31 6 0000 0001",
    },
  });
}

await pool.query(
  'UPDATE "user" SET role = $1, "emailVerified" = true WHERE email = $2',
  ["admin", "admin@arianabandenservice.example"]
);

console.log("Admin user ready: admin@arianabandenservice.example / admin1234");
await pool.end();
