import type { MonsterClass, NpcRole } from "@/game/types";
import { MONSTER_ART, NPC_ART } from "./generated/ascii-art";

/** All portraits share this canvas so character / monster / NPC look the same size. */
export const PORTRAIT_COLS = 40;
export const PORTRAIT_ROWS = 20;

/**
 * Fit art into a fixed COLS×ROWS canvas.
 *
 * IMPORTANT: each row's leading spaces encode the sprite's shape, so rows are
 * NEVER centred individually — that warps the figure. Instead the whole block
 * is shifted by one uniform offset, preserving relative alignment.
 */
export function fitCanvas(rows: string[], cols = PORTRAIT_COLS, targetRows = PORTRAIT_ROWS): string[] {
  if (!rows.length) return Array.from({ length: targetRows }, () => " ".repeat(cols));

  // Vertical fit: pad or crop to targetRows, keeping the subject centred.
  let work = rows.map((r) => r.replace(/\s+$/, ""));
  if (work.length > targetRows) {
    const start = Math.floor((work.length - targetRows) / 2);
    work = work.slice(start, start + targetRows);
  } else if (work.length < targetRows) {
    const padTop = Math.floor((targetRows - work.length) / 2);
    const padBot = targetRows - work.length - padTop;
    work = [
      ...Array.from({ length: padTop }, () => ""),
      ...work,
      ...Array.from({ length: padBot }, () => ""),
    ];
  }

  // Horizontal fit: one shared offset for the whole block.
  const naturalWidth = Math.max(1, ...work.map((r) => r.length));
  const offset = Math.max(0, Math.floor((cols - naturalWidth) / 2));
  const pad = " ".repeat(offset);
  return work.map((r) => {
    const shifted = r.length ? pad + r : "";
    return shifted.length > cols ? shifted.slice(0, cols) : shifted.padEnd(cols, " ");
  });
}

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
  let framed = base;
  if (rank === "boss" || rank === "world") {
    framed = [rank === "world" ? "*  \\ | /  *" : "\\   WWW   /", ...base, "=".repeat(20)];
  } else if (rank === "elite" || rank === "champion" || rank === "rare") {
    framed = ["*  *  *  *", ...base];
  }
  return fitCanvas(framed);
}

export function npcArt(role: NpcRole): string[] {
  return fitCanvas(NPC_ART[role] ?? NPC_ART.story ?? []);
}
