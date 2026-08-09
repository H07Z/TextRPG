import type { Appearance, ClassId } from "@/game/types";

/* ------------------------------------------------------------------ options */
export interface AppearanceOption<T extends string> {
  id: T;
  label: string;
}

function opts<T extends string>(...pairs: [T, string][]): AppearanceOption<T>[] {
  return pairs.map(([id, label]) => ({ id, label }));
}

export const APPEARANCE_OPTIONS = {
  gender: opts<Appearance["gender"]>(["male", "Male"], ["female", "Female"]),
  body: opts<Appearance["body"]>(["slim", "Slim"], ["average", "Average"], ["muscular", "Muscular"]),
  face: opts<Appearance["face"]>(
    ["young", "Young"], ["mature", "Mature"], ["scarred", "Scarred"],
    ["noble", "Noble"], ["fierce", "Fierce"], ["calm", "Calm"],
  ),
  hair: opts<Appearance["hair"]>(
    ["short", "Short"], ["long", "Long"], ["ponytail", "Ponytail"],
    ["braided", "Braided"], ["spiky", "Spiky"], ["bald", "Bald"],
  ),
  hairColor: opts<Appearance["hairColor"]>(
    ["black", "Black"], ["brown", "Brown"], ["white", "White"],
    ["silver", "Silver"], ["red", "Red"], ["blue", "Blue"],
  ),
  skin: opts<Appearance["skin"]>(["light", "Light"], ["tan", "Tan"], ["dark", "Dark"]),
  eyes: opts<Appearance["eyes"]>(
    ["normal", "Normal"], ["sharp", "Sharp"], ["glowing", "Glowing"], ["heterochromatic", "Mismatched"],
  ),
  accessory: opts<Appearance["accessory"]>(
    ["none", "None"], ["eyepatch", "Eyepatch"], ["mask", "Mask"],
    ["earrings", "Earrings"], ["necklace", "Necklace"], ["hood", "Hood"],
  ),
  outfit: opts<Appearance["outfit"]>(
    ["traveler", "Traveler"], ["knight", "Knight"], ["mage", "Mage"],
    ["assassin", "Assassin"], ["noble", "Noble"], ["adventurer", "Adventurer"],
  ),
} as const;

export const HAIR_COLOR_HEX: Record<Appearance["hairColor"], string> = {
  black: "#5a6275", brown: "#9e693b", white: "#f0f2f8",
  silver: "#d0d7e5", red: "#d44a33", blue: "#588de3",
};

export const SKIN_HEX: Record<Appearance["skin"], string> = {
  light: "#f2d0ab", tan: "#c89466", dark: "#946345",
};

export const EYE_HEX: Record<Appearance["eyes"], string> = {
  normal: "#dbe2f0", sharp: "#aae0ff", glowing: "#ffe085", heterochromatic: "#d8b4fe",
};

export const CLASS_DEFAULT_APPEARANCE: Record<ClassId, Appearance> = {
  ironsworn:   { gender: "male",   body: "muscular", face: "scarred", hair: "short",    hairColor: "brown",  skin: "tan",   eyes: "normal",  accessory: "none",     outfit: "knight" },
  bulwark:     { gender: "male",   body: "muscular", face: "mature",  hair: "bald",     hairColor: "black",  skin: "light", eyes: "normal",  accessory: "none",     outfit: "knight" },
  bloodhowl:   { gender: "male",   body: "muscular", face: "fierce",  hair: "spiky",    hairColor: "red",    skin: "tan",   eyes: "sharp",   accessory: "none",     outfit: "adventurer" },
  duskrunner:  { gender: "female", body: "slim",     face: "calm",    hair: "ponytail", hairColor: "brown",  skin: "light", eyes: "sharp",   accessory: "hood",     outfit: "traveler" },
  nightveil:   { gender: "female", body: "slim",     face: "fierce",  hair: "short",    hairColor: "black",  skin: "light", eyes: "sharp",   accessory: "mask",     outfit: "assassin" },
  runeweaver:  { gender: "female", body: "slim",     face: "young",   hair: "long",     hairColor: "blue",   skin: "light", eyes: "glowing", accessory: "necklace", outfit: "mage" },
  dawnkeeper:  { gender: "female", body: "average",  face: "noble",   hair: "braided",  hairColor: "white",  skin: "light", eyes: "glowing", accessory: "hood",     outfit: "noble" },
  stormbinder: { gender: "male",   body: "average",  face: "mature",  hair: "long",     hairColor: "silver", skin: "tan",   eyes: "glowing", accessory: "earrings", outfit: "mage" },
};

export const DEFAULT_APPEARANCE: Appearance = CLASS_DEFAULT_APPEARANCE.ironsworn;

export function randomAppearance(): Appearance {
  const pick = <T extends string>(list: readonly AppearanceOption<T>[]): T =>
    list[Math.floor(Math.random() * list.length)].id;
  return {
    gender: pick(APPEARANCE_OPTIONS.gender),
    body: pick(APPEARANCE_OPTIONS.body),
    face: pick(APPEARANCE_OPTIONS.face),
    hair: pick(APPEARANCE_OPTIONS.hair),
    hairColor: pick(APPEARANCE_OPTIONS.hairColor),
    skin: pick(APPEARANCE_OPTIONS.skin),
    eyes: pick(APPEARANCE_OPTIONS.eyes),
    accessory: pick(APPEARANCE_OPTIONS.accessory),
    outfit: pick(APPEARANCE_OPTIONS.outfit),
  };
}

/* ------------------------------------------------------------------ ASCII art
 * Portraits are COMPOSED from real converted artwork (see tools/bake-ascii.mjs).
 * Brightness->density conversion of generated illustrations gives far more
 * fidelity than hand-typed glyphs ever could.
 *
 *   hair / hood / mask  -> head sprite  (geometry)
 *   outfit              -> body sprite  (geometry)
 *   body type + gender  -> horizontal scaling of the build (geometry)
 *   hair / skin / eyes  -> per-row colour tint
 */
import { HEAD_ART, BODY_ART } from "./generated/ascii-art";

export const PORTRAIT_WIDTH = 44;

export function centerTo(text: string, width: number): string {
  const t = text.replace(/\s+$/, "");
  if (t.length >= width) return t.slice(0, width);
  const left = Math.floor((width - t.length) / 2);
  return " ".repeat(left) + t + " ".repeat(width - t.length - left);
}

export interface AsciiLine {
  text: string;
  tint?: "hair" | "skin" | "eyes" | "outfit" | "dim";
}

/** Nearest-neighbour column resample - broadens or narrows a build. */
function scaleRow(row: string, factor: number): string {
  if (Math.abs(factor - 1) < 0.02) return row;
  const out = Math.max(1, Math.round(row.length * factor));
  let s = "";
  for (let i = 0; i < out; i++) s += row[Math.min(row.length - 1, Math.floor(i / factor))] ?? " ";
  return s;
}

function headKey(a: Appearance): string {
  if (a.accessory === "hood") return "hood";
  if (a.accessory === "mask") return "mask";
  return a.hair;
}

const BODY_SCALE: Record<Appearance["body"], number> = {
  slim: 0.84,
  average: 1,
  muscular: 1.16,
};

export function renderPortrait(a: Appearance): AsciiLine[] {
  const head = HEAD_ART[headKey(a)] ?? HEAD_ART.short ?? [];
  const bodySrc = BODY_ART[a.outfit] ?? BODY_ART.traveler ?? [];

  const factor = BODY_SCALE[a.body] * (a.gender === "female" ? 0.94 : 1);
  const body = bodySrc.map((r) => scaleRow(r, factor));

  const width = Math.max(
    PORTRAIT_WIDTH,
    ...head.map((r) => r.length),
    ...body.map((r) => r.length),
  );

  const lines: AsciiLine[] = [];
  const eyeRow = Math.round(head.length * 0.52);
  head.forEach((row, i) => {
    const tint: AsciiLine["tint"] =
      i === eyeRow ? "eyes" : i < head.length * 0.45 ? "hair" : "skin";
    lines.push({ text: centerTo(row, width), tint });
  });
  body.forEach((row) => lines.push({ text: centerTo(row, width), tint: "outfit" }));

  return lines;
}

export function describeAppearance(a: Appearance): string {
  const g = a.gender === "male" ? "Male" : "Female";
  const outfit = APPEARANCE_OPTIONS.outfit.find((o) => o.id === a.outfit)?.label ?? a.outfit;
  return "Human \u2022 " + g + " \u2022 " + outfit;
}
