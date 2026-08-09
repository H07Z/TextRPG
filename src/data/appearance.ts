import type { Appearance, ClassId } from "@/game/types";
import { CHARACTER_ART, WEAPON_ART } from "./generated/ascii-art";

/* ------------------------------------------------------------------ options
 * User requested: face + dress + weapon only, same manageable dimension as NPC.
 * Each axis is 6 options.
 */

export interface AppearanceOption<T extends string> {
  id: T;
  label: string;
}

function opts<T extends string>(...pairs: [T, string][]): AppearanceOption<T>[] {
  return pairs.map(([id, label]) => ({ id, label }));
}

export const APPEARANCE_OPTIONS = {
  face: opts<Appearance["face"]>(
    ["young", "Young"], ["mature", "Mature"], ["scarred", "Scarred"],
    ["noble", "Noble"], ["fierce", "Fierce"], ["calm", "Calm"],
  ),
  dress: opts<Appearance["dress"]>(
    ["traveler", "Traveler"], ["knight", "Knight"], ["mage", "Mage"],
    ["assassin", "Assassin"], ["noble", "Noble"], ["adventurer", "Adventurer"],
  ),
  weapon: opts<Appearance["weapon"]>(
    ["sword", "Sword"], ["bow", "Bow"], ["staff", "Staff"],
    ["dagger", "Dagger"], ["axe", "Axe"], ["spear", "Spear"],
  ),
} as const;

export const CLASS_DEFAULT_APPEARANCE: Record<ClassId, Appearance> = {
  ironsworn:   { face: "scarred", dress: "knight",     weapon: "sword" },
  bulwark:     { face: "mature",  dress: "knight",     weapon: "axe" },
  bloodhowl:   { face: "fierce",  dress: "adventurer", weapon: "axe" },
  duskrunner:  { face: "calm",    dress: "traveler",   weapon: "bow" },
  nightveil:   { face: "fierce",  dress: "assassin",   weapon: "dagger" },
  runeweaver:  { face: "young",   dress: "mage",       weapon: "staff" },
  dawnkeeper:  { face: "noble",   dress: "noble",      weapon: "staff" },
  stormbinder: { face: "mature",  dress: "mage",       weapon: "spear" },
};

export const DEFAULT_APPEARANCE: Appearance = CLASS_DEFAULT_APPEARANCE.ironsworn;

export function randomAppearance(): Appearance {
  const pick = <T extends string>(list: readonly AppearanceOption<T>[]): T =>
    list[Math.floor(Math.random() * list.length)].id;
  return {
    face: pick(APPEARANCE_OPTIONS.face),
    dress: pick(APPEARANCE_OPTIONS.dress),
    weapon: pick(APPEARANCE_OPTIONS.weapon),
  };
}

/* ------------------------------------------------------------------ ASCII art
 * All portraits target the same manageable size as NPC — 40 cols × ~20 rows.
 * Character is composed from dress (full body base, clean stencil) + weapon
 * overlay on the right side + face tint (eye row highlight). This keeps the
 * art crisp and the customization visible without exploding dimensions.
 */

export const PORTRAIT_WIDTH = 40;

export function centerTo(text: string, width: number): string {
  const t = text.replace(/\s+$/, "");
  if (t.length >= width) return t.slice(0, width);
  const left = Math.floor((width - t.length) / 2);
  return " ".repeat(left) + t + " ".repeat(width - t.length - left);
}

export interface AsciiLine {
  text: string;
  tint?: "face" | "dress" | "weapon" | "skin" | "dim";
}

/** Which face affects eye row tint — used for color, not geometry. */
const FACE_EYE_TINT: Record<Appearance["face"], string> = {
  young: "face",
  mature: "face",
  scarred: "face",
  noble: "face",
  fierce: "weapon",
  calm: "face",
};

export function renderPortrait(a: Appearance): AsciiLine[] {
  const base = CHARACTER_ART[a.dress] ?? CHARACTER_ART.traveler ?? [];
  const weap = WEAPON_ART[a.weapon] ?? [];

  // Merge weapon on the right side, bottom-aligned.
  const width = Math.max(PORTRAIT_WIDTH, ...base.map((r: string) => r.length), ...(weap.map((r: string) => r.length + 28) as number[]));
  const height = Math.max(base.length, weap.length + 6);

  const lines: AsciiLine[] = [];
  const eyeRow = Math.round(base.length * 0.28);

  for (let i = 0; i < height; i++) {
    const baseRow = base[i] ?? " ".repeat(width);
    const isEye = i === eyeRow;
    const tint: AsciiLine["tint"] = isEye ? (FACE_EYE_TINT[a.face] as AsciiLine["tint"]) : "dress";

    // If weapon row exists in lower part, splice it at right edge
    if (i >= height - weap.length) {
      const wRow = weap[i - (height - weap.length)] ?? "";
      const merged = baseRow.slice(0, Math.max(0, width - wRow.length - 2)) + "  " + wRow;
      lines.push({ text: centerTo(merged, width), tint: i >= height - weap.length ? "weapon" : tint });
    } else {
      lines.push({ text: centerTo(baseRow, width), tint });
    }
  }

  return lines;
}

export function describeAppearance(a: Appearance): string {
  const face = APPEARANCE_OPTIONS.face.find((o) => o.id === a.face)?.label ?? a.face;
  const dress = APPEARANCE_OPTIONS.dress.find((o) => o.id === a.dress)?.label ?? a.dress;
  const weapon = APPEARANCE_OPTIONS.weapon.find((o) => o.id === a.weapon)?.label ?? a.weapon;
  return `${face} • ${dress} • ${weapon}`;
}
