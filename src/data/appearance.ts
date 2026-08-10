import type { Appearance, ClassId } from "@/game/types";
import { AVATAR_ART } from "./generated/ascii-art";

/* ------------------------------------------------------------------ Avatar gallery
 * No part customization — just pick a raw full-body avatar, same clean style
 * and dimensions as NPCs (~40×20, clean ramp). Randomize is available.
 */

export interface AvatarOption {
  id: string;
  label: string;
  /** Optional class affinity — used only as a default suggestion. */
  classHint?: ClassId[];
}

/** All selectable avatars. Broken thin cells are filtered out at bake time. */
export const AVATAR_CATALOG: AvatarOption[] = [
  { id: "traveler",   label: "Traveler",   classHint: ["duskrunner"] },
  { id: "knight",     label: "Knight",     classHint: ["ironsworn", "bulwark"] },
  { id: "mage",       label: "Mage",       classHint: ["runeweaver", "stormbinder"] },
  { id: "assassin",   label: "Assassin",   classHint: ["nightveil"] },
  { id: "noble",      label: "Noble",      classHint: ["dawnkeeper"] },
  { id: "adventurer", label: "Adventurer", classHint: ["bloodhowl", "duskrunner"] },
  { id: "barbarian",  label: "Barbarian",  classHint: ["bloodhowl"] },
  { id: "paladin",    label: "Paladin",    classHint: ["bulwark", "dawnkeeper"] },
  { id: "ranger",     label: "Ranger",     classHint: ["duskrunner"] },
  { id: "sorceress",  label: "Sorceress",  classHint: ["runeweaver"] },
  { id: "warden",     label: "Warden",     classHint: ["bulwark", "ironsworn"] },
  { id: "shadow",     label: "Shadow",     classHint: ["nightveil"] },
  { id: "dwarf",      label: "Dwarf",      classHint: ["ironsworn", "bloodhowl"] },
  { id: "archer",     label: "Archer",     classHint: ["duskrunner"] },
  { id: "cleric",     label: "Cleric",     classHint: ["dawnkeeper"] },
  { id: "rogue",      label: "Rogue",      classHint: ["nightveil"] },
  // spearman / battlemage omitted — bake produced broken thin sprites
];

/** Only keep avatars that actually have usable art (width ≥ 8). */
export const AVATARS: AvatarOption[] = AVATAR_CATALOG.filter((a) => {
  const art = AVATAR_ART[a.id];
  if (!art?.length) return false;
  const maxW = Math.max(...art.map((r) => r.trim().length));
  return maxW >= 8;
});

export const AVATAR_MAP: Record<string, AvatarOption> = Object.fromEntries(AVATARS.map((a) => [a.id, a]));

export function defaultAvatarForClass(classId: ClassId): string {
  const hit = AVATARS.find((a) => a.classHint?.includes(classId));
  return hit?.id ?? AVATARS[0]?.id ?? "knight";
}

export function randomAvatarId(): string {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)]?.id ?? "knight";
}

/* ------------------------------------------------------------------ defaults for createGame / migration */

export const DEFAULT_APPEARANCE: Appearance = { avatarId: "knight" };

export const CLASS_DEFAULT_APPEARANCE: Record<ClassId, Appearance> = {
  ironsworn:   { avatarId: "knight" },
  bulwark:     { avatarId: "paladin" },
  bloodhowl:   { avatarId: "barbarian" },
  duskrunner:  { avatarId: "ranger" },
  nightveil:   { avatarId: "assassin" },
  runeweaver:  { avatarId: "mage" },
  dawnkeeper:  { avatarId: "cleric" },
  stormbinder: { avatarId: "mage" },
};

export function randomAppearance(): Appearance {
  return { avatarId: randomAvatarId() };
}

/* ------------------------------------------------------------------ ASCII render */

export const PORTRAIT_WIDTH = 40;

export interface AsciiLine {
  text: string;
  tint?: "dress" | "face" | "weapon" | "skin" | "dim";
}

export function renderPortrait(a: Appearance): AsciiLine[] {
  // Return the art EXACTLY as the gallery thumbnails do. Each row's leading
  // spaces encode the figure's shape, so rows must never be re-aligned
  // individually — doing so warps the sprite. The container centres the block.
  return avatarArt(a?.avatarId ?? "knight").map((row) => ({ text: row, tint: "dress" as const }));
}


export function describeAppearance(a: Appearance): string {
  const id = a?.avatarId ?? "knight";
  return AVATAR_MAP[id]?.label ?? id;
}

/** Convenience: art lines for a raw avatar id (used by gallery thumbnails). */
export function avatarArt(id: string): string[] {
  return AVATAR_ART[id] ?? AVATAR_ART.knight ?? [];
}
