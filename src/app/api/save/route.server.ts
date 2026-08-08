import { getDb } from "@/db";
import { saves, renown, chronicle } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

const DISABLED = { error: "cloud saves are disabled on this deployment", database: "disabled" };

export async function GET(request: Request) {
  const db = getDb();
  if (!db) return Response.json(DISABLED, { status: 503 });
  const url = new URL(request.url);
  const slot = url.searchParams.get("slot");
  if (!slot) return Response.json({ error: "slot required" }, { status: 400 });
  try {
    const rows = await db.select().from(saves).where(eq(saves.slotKey, slot)).limit(1);
    if (!rows.length) return Response.json({ error: "not found" }, { status: 404 });
    return Response.json({ payload: rows[0].payload, updatedAt: rows[0].updatedAt });
  } catch {
    return Response.json({ error: "database unavailable" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const db = getDb();
  if (!db) return Response.json(DISABLED, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid body" }, { status: 400 });
  }
  const slotKey = String(body.slotKey ?? "");
  if (!slotKey) return Response.json({ error: "slotKey required" }, { status: 400 });

  const characterName = String(body.characterName ?? "Unknown").slice(0, 40);
  const classId = String(body.classId ?? "ironsworn");
  const level = Number(body.level ?? 1);
  const combatPower = Math.round(Number(body.combatPower ?? 0));
  const bossKills = Number(body.bossKills ?? 0);
  const monsterKills = Number(body.monsterKills ?? 0);
  const deepestRegion = String(body.deepestRegion ?? "eldermere");
  const title = String(body.title ?? "title_novice");
  const full = Boolean(body.full);
  const payload = body.payload ?? {};

  try {
    if (full) {
      await db
        .insert(saves)
        .values({ slotKey, characterName, classId, level, combatPower, payload })
        .onConflictDoUpdate({
          target: saves.slotKey,
          set: { characterName, classId, level, combatPower, payload, updatedAt: new Date() },
        });
    }

    await db
      .insert(renown)
      .values({ slotKey, characterName, classId, level, combatPower, bossKills, monsterKills, deepestRegion, title })
      .onConflictDoUpdate({
        target: renown.slotKey,
        set: { characterName, classId, level, combatPower, bossKills, monsterKills, deepestRegion, title, updatedAt: new Date() },
      });

    if (level > 0 && level % 25 === 0) {
      const existing = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(chronicle)
        .where(sql`${chronicle.characterName} = ${characterName} and ${chronicle.kind} = ${`level${level}`}`);
      if (!existing[0]?.n) {
        await db.insert(chronicle).values({
          characterName,
          kind: `level${level}`,
          message: `${characterName} reached level ${level} in the Verge.`,
        });
      }
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "database unavailable" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const db = getDb();
  if (!db) return Response.json(DISABLED, { status: 503 });
  const url = new URL(request.url);
  const slot = url.searchParams.get("slot");
  if (!slot) return Response.json({ error: "slot required" }, { status: 400 });
  try {
    await db.delete(saves).where(eq(saves.slotKey, slot));
    await db.delete(renown).where(eq(renown.slotKey, slot));
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "database unavailable" }, { status: 500 });
  }
}

export async function PATCH() {
  const db = getDb();
  if (!db) return Response.json({ board: [] });
  try {
    const board = await db.select().from(renown).orderBy(desc(renown.combatPower)).limit(20);
    return Response.json({ board });
  } catch {
    return Response.json({ board: [] });
  }
}
