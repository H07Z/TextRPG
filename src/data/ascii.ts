import type { MonsterClass, NpcRole } from "@/game/types";
import { MONSTER_ART, NPC_ART } from "./generated/ascii-art";

/* ------------------------------------------------------------------ ASCII art
 * All creature and NPC portraits are produced by brightness->density
 * conversion of real artwork (tools/bake-ascii.mjs), which is how detailed
 * ASCII portraits are actually made. Nothing here is hand-typed.
 */

function normalise(rows: string[]): string[] {
  const trimmed = rows.map((r) => r.replace(/\s+$/, ""));
  const width = Math.max(1, ...trimmed.map((r) => r.length));
  return trimmed.map((r) => {
    const pad = Math.max(0, Math.floor((width - r.length) / 2));
    return " ".repeat(pad) + r + " ".repeat(Math.max(0, width - r.length - pad));
  });
}

/** Families that have no dedicated sheet fall back to a close relative. */
const FAMILY_ALIAS: Record<string, string> = {
  wyrm: "dragon",
  serpent: "serpent",
  fiend: "demon",
  wraith: "spirit",
  golem: "construct",
};

export function monsterArt(family: string, rank: MonsterClass): string[] {
  const key = MONSTER_ART[family] ? family : FAMILY_ALIAS[family] ?? "humanoid";
  const base = MONSTER_ART[key] ?? MONSTER_ART.humanoid ?? [];
  const width = Math.max(1, ...base.map((r) => r.length));

  if (rank === "boss" || rank === "world") {
    const bar = "=".repeat(width);
    const crown = rank === "world" ? "*  \\  |  /  *" : "\\   WWW   /";
    return normalise([crown, bar, ...base, bar]);
  }
  if (rank === "elite" || rank === "champion" || rank === "rare") {
    return normalise(["*   *   *   *", ...base]);
  }
  return normalise(base);
}

export function npcArt(role: NpcRole): string[] {
  return normalise(NPC_ART[role] ?? NPC_ART.story ?? []);
}
