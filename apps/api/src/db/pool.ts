import pg from "pg";
import { env } from "@repo/env/server";

// Shared Postgres connection pool. Repositories run queries through `pool.query()`;
// server.ts calls `pool.end()` on shutdown. When DATABASE_CA_CERT is set (e.g. Aiven),
// the server certificate is verified against it.
export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.DATABASE_CA_CERT ? { rejectUnauthorized: true, ca: env.DATABASE_CA_CERT } : undefined,
});
