import { getDb } from "@/db";
import { renown, chronicle } from "@/db/schema";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  if (!db) return Response.json({ board: [], feed: [], database: "disabled" });
  try {
    const [board, feed] = await Promise.all([
      db.select().from(renown).orderBy(desc(renown.combatPower)).limit(15),
      db.select().from(chronicle).orderBy(desc(chronicle.createdAt)).limit(12),
    ]);
    return Response.json({ board, feed });
  } catch {
    return Response.json({ board: [], feed: [], database: "unreachable" });
  }
}
