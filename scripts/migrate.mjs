// Applies the SQL files in ./drizzle. Runs before every build, so a deploy
// creates or updates the tables by itself. Does nothing without a database.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

// Prefer a direct connection: poolers are not meant for schema changes.
const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  console.log("DATABASE_URL is not set, skipping database migrations.");
  process.exit(0);
}

const client = new pg.Client({
  connectionString,
  connectionTimeoutMillis: 15_000,
});

try {
  await client.connect();
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  console.log("Database migrations are up to date.");
} finally {
  await client.end();
}
