import "dotenv/config";
import { defineConfig } from "drizzle-kit";

/**
 * Credentials come from the environment so nothing secret is ever committed.
 * Local dev falls back to the bundled Postgres container.
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
  },
});
