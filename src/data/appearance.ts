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
  black: "#4b5162", brown: "#8a5a34", white: "#e8e9f0",
  silver: "#c3cad8", red: "#c2452f", blue: "#4a7fd4",
};

export const SKIN_HEX: Record<Appearance["skin"], string> = {
  light: "#e8c39e", tan: "#c08a5a", dark: "#8a5a3c",
};

export const EYE_HEX: Record<Appearance["eyes"], string> = {
  normal: "#cfd6e6", sharp: "#9fd2ff", glowing: "#ffd479", heterochromatic: "#c084fc",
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
 * We deliberately use U+2571 (╱) and U+2572 (╲) for slashes so no backslash
 * escaping is needed and the art stays readable in source. The canvas is
 * 22 characters wide with ~18 rows, giving far more detail than the old 14×13.
 * Tint tells the renderer which colour to apply (hair / skin / eyes / outfit).
 */

export const PORTRAIT_WIDTH = 22;

export function centerTo(text: string, width: number): string {
  const t = text.trimEnd();
  if (t.length >= width) return t.slice(0, width);
  const left = Math.floor((width - t.length) / 2);
  return " ".repeat(left) + t + " ".repeat(width - t.length - left);
}

export interface AsciiLine {
  text: string;
  tint?: "hair" | "skin" | "eyes" | "outfit" | "dim";
}

const HAIR_TOP: Record<Appearance["hair"], string[]> = {
  short: [
    "      ,;;;;;,      ",
    "    ,;;;;;;;;;,    ",
    "   ;;;;;;;;;;;;;   ",
  ],
  long: [
    "    ,;;;;;;;;;,    ",
    "   ;;;;;;;;;;;;;,  ",
    "  ;;;;;;   ;;;;;;  ",
  ],
  ponytail: [
    "      ,;;;;;,      ",
    "    ,;;;;;;;;;╲    ",
    "   ;;;;;;;;;;  │   ",
  ],
  braided: [
    "    .%;;;;;;;;%,   ",
    "   %%;;;;;;;;;;%%  ",
    "     ║  ;;;;  ║    ",
  ],
  spiky: [
    "     ╱╲╱╲╱╲╱╲╱╲     ",
    "    ,;;;;;;;;;,    ",
    "   ;;;;╱╲╱╲;;;;;   ",
  ],
  bald: [
    "                   ",
    "      ______       ",
    "    ╱________╲     ",
  ],
};

const EYE_GLYPH: Record<Appearance["eyes"], string> = {
  normal: "o   o",
  sharp: ">   <",
  glowing: "*   *",
  heterochromatic: "o   *",
};

type FaceBuilder = (eyes: string) => string[];

const FACE_ROWS: Record<Appearance["face"], FaceBuilder> = {
  young: (e) => [
    "   .--------------.   ",
    `  ╱   ${e}   ╲  `,
    " │      -       │   ",
    " │     ╲_╱      │   ",
    "  '--------------'    ",
  ],
  mature: (e) => [
    "   .--------------.   ",
    `  ╱   ${e}   ╲  `,
    " │      ^       │   ",
    " │     ___      │   ",
    "  '--------------'    ",
  ],
  scarred: (e) => [
    "   .--------------.   ",
    `  ╱  ╱${e}   ╲  `,
    " │  ╱   ^       │   ",
    " │     ╲_╱      │   ",
    "  '------╱-------'    ",
  ],
  noble: (e) => [
    "   .==============.   ",
    `  ╱   ${e}   ╲  `,
    " │      !       │   ",
    " │     ╲_╱      │   ",
    "  '==============    ",
  ],
  fierce: (e) => [
    "   .--------------.   ",
    `  ╱  ╲${e}╱  ╲  `,
    " │      ^       │   ",
    " │     ╱╲╱╲     │   ",
    "  '--------------'    ",
  ],
  calm: (e) => [
    "   .--------------.   ",
    `  ╱   ${e}   ╲  `,
    " │      .       │   ",
    " │     ╲__╱     │   ",
    "  '--------------'    ",
  ],
};

const BODY_ROWS: Record<Appearance["body"], string[]> = {
  slim: [
    "    ╱|      |╲     ",
    "   ╱ |      | ╲    ",
    "     │  ||  │      ",
    "     │  ||  │      ",
    "     │  __  │      ",
    "    ╱  ╱  ╲  ╲     ",
    "   ╱__╱    ╲__╲    ",
  ],
  average: [
    "   ╱|        |╲    ",
    "  ╱ |        | ╲   ",
    "    │  ||||  │     ",
    "    │  ||||  │     ",
    "    │   __   │     ",
    "   ╱   ╱__╲   ╲    ",
    "  ╱___╱    ╲___╲   ",
  ],
  muscular: [
    "  ╱#|        |#╲   ",
    " ╱# |  _||_  | #╲  ",
    "   │  |####|  │    ",
    "   │  |####|  │    ",
    "   │   ╲╱╲╱   │    ",
    "  ╱#  ╱_||_╲  #╲   ",
    " ╱##_╱      ╲_##╲  ",
  ],
};

const OUTFIT_TORSO: Record<Appearance["outfit"], string[]> = {
  traveler: [
    "   [~~~~~~~~~~]     ",
    "   │   ╲╱   │      ",
    "   │   ╱╲   │      ",
  ],
  knight: [
    "   [##||||##]      ",
    "   │==||||==│      ",
    "   │  ╲||╱  │      ",
  ],
  mage: [
    "   {~~*~~*~~}      ",
    "   │  ****  │      ",
    "   │  *++*  │      ",
  ],
  assassin: [
    "   [╱╱||||╲╲]      ",
    "   │ >    < │      ",
    "   │╱╱_||_╲╲│      ",
  ],
  noble: [
    "   {@=||||=@}      ",
    "   │  ╲__╱  │      ",
    "   │==╱╲==│      ",
  ],
  adventurer: [
    "   [=/||||╲=]      ",
    "   │  (  )  │      ",
    "   │ =/||╲= │      ",
  ],
};

const ACCESSORY_LINE: Record<Appearance["accessory"], string> = {
  none: "",
  eyepatch: "     x—      ",
  mask: "    [====]   ",
  earrings: "   o      o  ",
  necklace: "    (---)    ",
  hood: "   ╱______╲  ",
};

export function renderPortrait(a: Appearance): AsciiLine[] {
  const lines: AsciiLine[] = [];
  const hair = HAIR_TOP[a.hair] ?? HAIR_TOP.short;
  for (const row of hair) lines.push({ text: row, tint: "hair" });

  if (a.accessory === "hood") lines.push({ text: ACCESSORY_LINE.hood, tint: "outfit" });

  const eyeGlyph = a.accessory === "eyepatch" ? "x   o" : EYE_GLYPH[a.eyes];
  const faceBuilder = FACE_ROWS[a.face] ?? FACE_ROWS.young;
  const face = faceBuilder(eyeGlyph);
  face.forEach((row, i) => lines.push({ text: row, tint: i === 1 ? "eyes" : "skin" }));

  if (a.accessory === "mask") lines.push({ text: ACCESSORY_LINE.mask, tint: "outfit" });
  if (a.accessory === "earrings") lines.push({ text: ACCESSORY_LINE.earrings, tint: "outfit" });
  if (a.accessory === "necklace") lines.push({ text: ACCESSORY_LINE.necklace, tint: "outfit" });
  if (a.accessory === "eyepatch") lines.push({ text: ACCESSORY_LINE.eyepatch, tint: "outfit" });

  const torso = OUTFIT_TORSO[a.outfit] ?? OUTFIT_TORSO.traveler;
  for (const row of torso) lines.push({ text: row, tint: "outfit" });

  const body = BODY_ROWS[a.body] ?? BODY_ROWS.average;
  for (const row of body) lines.push({ text: row, tint: "skin" });

  lines.push({ text: "  _╱    ╲_   ", tint: "dim" });

  return lines.map((l) => ({ ...l, text: centerTo(l.text, PORTRAIT_WIDTH) }));
}

export function describeAppearance(a: Appearance): string {
  const g = a.gender === "male" ? "Male" : "Female";
  const outfit = APPEARANCE_OPTIONS.outfit.find((o) => o.id === a.outfit)?.label ?? a.outfit;
  return `Human • ${g} • ${outfit}`;
}
