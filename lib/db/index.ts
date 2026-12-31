import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// Kept on globalThis so hot reloads in development reuse one pool.
const store = globalThis as typeof globalThis & { gitfolioDb?: NodePgDatabase };

export function getDb() {
  if (!store.gitfolioDb) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 10_000,
    });

    // Hosted Postgres closes idle connections. Without a listener that would
    // crash the process instead of just dropping the connection from the pool.
    pool.on("error", (error) => {
      console.error("Idle database connection failed", error.message);
    });

    store.gitfolioDb = drizzle(pool);
  }

  return store.gitfolioDb;
}
