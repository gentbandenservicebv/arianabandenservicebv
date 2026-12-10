import { Pool } from "pg";

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
};

function normalizeDatabaseUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  return url.replace(
    /([?&])sslmode=(prefer|require|verify-ca)(?=&|$)/g,
    "$1sslmode=verify-full",
  );
}

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: normalizeDatabaseUrl(process.env.DATABASE_URL),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}
