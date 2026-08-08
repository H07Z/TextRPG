import { getDb, databaseEnabled } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  // No database configured is a valid, fully-supported deployment mode:
  // the game runs entirely client-side. Report healthy.
  if (!databaseEnabled()) {
    return Response.json({ ok: true, database: "disabled", mode: "client-only" });
  }
  try {
    const db = getDb();
    if (!db) return Response.json({ ok: true, database: "disabled", mode: "client-only" });
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, database: "connected", mode: "full" });
  } catch {
    return Response.json({ ok: false, database: "unreachable" }, { status: 500 });
  }
}
