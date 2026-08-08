import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/**
 * The database is OPTIONAL.
 *
 * Texting Now is playable end-to-end with no server at all — characters,
 * inventories, quests and saves live in localStorage. Postgres only backs the
 * optional cloud-save slot and the Hall of Renown leaderboard.
 *
 * When DATABASE_URL is absent (for example on a static Cloudflare deploy),
 * `getDb()` returns null and every caller degrades gracefully instead of
 * crashing the route.
 */

const globalForDb = globalThis as typeof globalThis & {
  __textingNowPool?: Pool;
  __textingNowDb?: NodePgDatabase | null;
};

export const databaseEnabled = (): boolean => Boolean(process.env.DATABASE_URL);

export function getDb(): NodePgDatabase | null {
  if (globalForDb.__textingNowDb !== undefined) return globalForDb.__textingNowDb;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    globalForDb.__textingNowDb = null;
    return null;
  }

  const pool =
    globalForDb.__textingNowPool ??
    new Pool({
      connectionString: databaseUrl,
      // Managed Postgres (Neon, Supabase, Railway…) requires TLS; local does not.
      ssl: /localhost|127\.0\.0\.1/.test(databaseUrl) ? undefined : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
    });

  // A pool-level error handler stops an unreachable database from taking the
  // whole process down with an unhandled 'error' event.
  pool.on("error", () => undefined);

  const db = drizzle(pool);
  globalForDb.__textingNowPool = pool;
  globalForDb.__textingNowDb = db;
  return db;
}
