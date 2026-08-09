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

/* ------------------------------------------------------------------ portrait
 * The portrait is a *recipe of shapes* rasterised into a solid, shaded
 * silhouette. It is framed as a bust (head + shoulders) so the face, hair,
 * eyes and accessories — which is what the options actually control — are
 * large enough to read.
 */

import {
  MAT, capsule, ellipse, mirrored, rasterize, roundedBox, triangle,
  type RenderedFigure, type Shape,
} from "./asciiEngine";

const circleAt = (cx: number, cy: number, r: number) =>
  (x: number, y: number) => Math.hypot(x - cx, y - cy) - r;

const SHOULDER_W: Record<Appearance["body"], number> = {
  slim: 0.62, average: 0.76, muscular: 0.92,
};

const OUTFIT_SHADE: Record<Appearance["outfit"], number> = {
  traveler: 0.54, knight: 0.72, mage: 0.46, assassin: 0.36, noble: 0.62, adventurer: 0.58,
};

/* Head geometry — large, because this is a bust. */
const HEAD_Y = -0.26;
const HEAD_RY = 0.46;

export function buildCharacterShapes(a: Appearance): Shape[] {
  const shapes: Shape[] = [];
  const female = a.gender === "female";
  const headRx = female ? 0.36 : 0.40;
  const cloth = OUTFIT_SHADE[a.outfit];
  const shoulderW = SHOULDER_W[a.body];
  const shoulderY = 0.62;
  const jawY = HEAD_Y + HEAD_RY;

  /* ---------- hair behind the head ---------- */
  if (a.hair === "long") {
    shapes.push({
      mat: MAT.hair, shade: 0.80,
      sdf: (x, y) => {
        if (y < HEAD_Y - HEAD_RY || y > 0.85) return 1;
        const t = (y - (HEAD_Y - HEAD_RY)) / (0.85 - (HEAD_Y - HEAD_RY));
        return Math.abs(x) - (headRx + 0.16 - 0.05 * t * t);
      },
    });
  } else if (a.hair === "ponytail") {
    shapes.push({ mat: MAT.hair, shade: 0.78, sdf: capsule(0.30, HEAD_Y - 0.24, 0.52, 0.45, 0.12) });
  } else if (a.hair === "braided") {
    shapes.push({
      mat: MAT.hair, shade: 0.78,
      sdf: mirrored((s) => capsule(s * (headRx + 0.06), HEAD_Y - 0.05, s * (headRx + 0.12), 0.55, 0.09)),
    });
  }

  /* ---------- shoulders / chest ---------- */
  shapes.push({
    mat: MAT.outfit, shade: cloth,
    sdf: (x, y) => {
      if (y < shoulderY - 0.06) return 1;
      const t = Math.min(1, (y - shoulderY) / (1 - shoulderY));
      return Math.abs(x) - (shoulderW * (0.74 + 0.42 * t));
    },
  });
  // collar
  shapes.push({
    mat: MAT.outfit, shade: cloth * 1.18,
    sdf: (x, y) => Math.max(
      ellipse(0, shoulderY + 0.02, shoulderW * 0.62, 0.20)(x, y),
      -(y - (shoulderY - 0.06)),
    ),
  });

  if (a.outfit === "knight" || a.outfit === "noble") {
    shapes.push({
      mat: MAT.metal, shade: a.outfit === "knight" ? 1 : 0.86,
      sdf: mirrored((s) => ellipse(s * shoulderW * 0.82, shoulderY + 0.14, 0.24, 0.16)),
    });
  }
  if (a.outfit === "mage") {
    shapes.push({ mat: MAT.eye, shade: 1, sdf: circleAt(0, shoulderY + 0.26, 0.09) });
  }
  if (a.outfit === "assassin") {
    shapes.push({
      mat: MAT.metal, shade: 0.85,
      sdf: mirrored((s) => capsule(s * 0.30, shoulderY + 0.02, -s * 0.30, 1.0, 0.03)),
    });
  }
  if (a.outfit === "traveler" || a.outfit === "adventurer") {
    shapes.push({
      mat: MAT.metal, shade: 0.8,
      sdf: capsule(-shoulderW * 0.7, shoulderY + 0.02, shoulderW * 0.55, 1.0, 0.045),
    });
  }

  /* ---------- neck ---------- */
  shapes.push({ mat: MAT.skin, shade: 0.66, sdf: roundedBox(0, jawY + 0.16, 0.17, 0.26, 0.06) });

  /* ---------- head ---------- */
  shapes.push({ mat: MAT.skin, shade: 0.95, sdf: ellipse(0, HEAD_Y, headRx, HEAD_RY) });

  // jaw shaping
  if (a.face === "fierce" || a.face === "mature" || a.face === "scarred") {
    shapes.push({
      mat: MAT.skin, shade: 0.9,
      sdf: roundedBox(0, HEAD_Y + HEAD_RY * 0.52, headRx * 0.84, HEAD_RY * 0.44, 0.10),
    });
  }
  if (a.face === "young" || a.face === "calm") {
    shapes.push({ mat: MAT.skin, shade: 0.97, sdf: ellipse(0, HEAD_Y + 0.10, headRx * 0.88, HEAD_RY * 0.82) });
  }

  /* ---------- hair on top ---------- */
  if (a.hair !== "bald") {
    if (a.hair === "spiky") {
      shapes.push({
        mat: MAT.hair, shade: 0.9,
        sdf: mirrored((s) => triangle(
          s * 0.06, HEAD_Y - HEAD_RY - 0.34, s * 0.34, HEAD_Y - HEAD_RY + 0.16, s * 0.02, HEAD_Y - HEAD_RY + 0.16,
        )),
      });
      shapes.push({
        mat: MAT.hair, shade: 0.9,
        sdf: triangle(0, HEAD_Y - HEAD_RY - 0.42, -0.18, HEAD_Y - HEAD_RY + 0.14, 0.18, HEAD_Y - HEAD_RY + 0.14),
      });
    }
    const fringeY = a.hair === "short" ? HEAD_Y - HEAD_RY * 0.16 : HEAD_Y - HEAD_RY * 0.40;
    shapes.push({
      mat: MAT.hair, shade: 0.86,
      sdf: (x, y) => Math.max(
        ellipse(0, HEAD_Y - 0.05, headRx + 0.03, HEAD_RY + 0.03)(x, y),
        y - fringeY,
      ),
    });
  }

  /* ---------- hood ---------- */
  if (a.accessory === "hood") {
    shapes.push({
      mat: MAT.outfit, shade: cloth * 1.25,
      sdf: (x, y) => Math.max(
        ellipse(0, HEAD_Y - 0.10, headRx + 0.20, HEAD_RY + 0.22)(x, y),
        -ellipse(0, HEAD_Y + 0.06, headRx * 0.84, HEAD_RY * 0.86)(x, y),
      ),
    });
  }

  /* ---------- eyes ---------- */
  const eyeY = HEAD_Y - 0.02;
  const eyeDx = headRx * 0.44;
  const eyeRy = a.eyes === "sharp" ? 0.045 : 0.075;

  // socket shadow
  shapes.push({
    mat: MAT.skin, shade: 0.30,
    sdf: mirrored((s) => ellipse(s * eyeDx, eyeY, 0.115, eyeRy + 0.045)),
  });

  const eyeShade = a.eyes === "glowing" ? 1 : a.eyes === "sharp" ? 0.92 : 0.82;
  if (a.accessory === "eyepatch") {
    shapes.push({ mat: MAT.eye, shade: eyeShade, sdf: ellipse(eyeDx, eyeY, 0.085, eyeRy) });
    shapes.push({ mat: MAT.outfit, shade: 0.30, sdf: ellipse(-eyeDx, eyeY, 0.13, 0.10) });
    shapes.push({ mat: MAT.outfit, shade: 0.45, sdf: capsule(-eyeDx - 0.12, eyeY - 0.10, headRx + 0.02, HEAD_Y - 0.26, 0.022) });
  } else {
    shapes.push({
      mat: MAT.eye, shade: eyeShade,
      sdf: mirrored((s) => ellipse(s * eyeDx, eyeY, 0.085, eyeRy)),
    });
  }

  /* ---------- brow ---------- */
  if (a.face === "fierce" || a.face === "scarred" || a.face === "mature") {
    shapes.push({
      mat: MAT.skin, shade: 0.28,
      sdf: mirrored((s) => capsule(
        s * (eyeDx - 0.11), eyeY - (a.face === "fierce" ? 0.13 : 0.16),
        s * (eyeDx + 0.11), eyeY - (a.face === "fierce" ? 0.09 : 0.14), 0.028,
      )),
    });
  }
  if (a.face === "noble") {
    shapes.push({ mat: MAT.metal, shade: 1, sdf: roundedBox(0, HEAD_Y - HEAD_RY - 0.02, headRx * 0.92, 0.06, 0.02) });
    shapes.push({ mat: MAT.metal, shade: 1, sdf: triangle(0, HEAD_Y - HEAD_RY - 0.20, -0.09, HEAD_Y - HEAD_RY - 0.02, 0.09, HEAD_Y - HEAD_RY - 0.02) });
  }

  /* ---------- nose + mouth ---------- */
  shapes.push({ mat: MAT.skin, shade: 0.52, sdf: capsule(0, eyeY + 0.06, 0, eyeY + 0.17, 0.022) });

  if (a.accessory === "mask") {
    shapes.push({
      mat: MAT.metal, shade: 0.75,
      sdf: (x, y) => Math.max(
        ellipse(0, HEAD_Y + 0.12, headRx * 0.94, HEAD_RY * 0.80)(x, y),
        -(y - (HEAD_Y + 0.08)),
      ),
    });
  } else {
    const mouthY = HEAD_Y + HEAD_RY * 0.56;
    shapes.push({
      mat: MAT.skin, shade: 0.32,
      sdf: roundedBox(0, mouthY, a.face === "calm" ? 0.09 : 0.13, 0.022, 0.01),
    });
  }

  /* ---------- scar ---------- */
  if (a.face === "scarred") {
    shapes.push({ mat: MAT.skin, shade: 0.25, sdf: capsule(-0.22, HEAD_Y - 0.30, -0.06, HEAD_Y + 0.20, 0.022) });
  }

  /* ---------- small accessories ---------- */
  if (a.accessory === "earrings") {
    shapes.push({ mat: MAT.metal, shade: 1, sdf: mirrored((s) => circleAt(s * (headRx + 0.02), HEAD_Y + 0.22, 0.05)) });
  }
  if (a.accessory === "necklace") {
    shapes.push({ mat: MAT.metal, shade: 1, sdf: ellipse(0, shoulderY + 0.10, 0.22, 0.07) });
    shapes.push({ mat: MAT.eye, shade: 1, sdf: circleAt(0, shoulderY + 0.20, 0.055) });
  }

  return shapes;
}

export function renderPortrait(a: Appearance, w = 52, h = 30): RenderedFigure {
  return rasterize(buildCharacterShapes(a), w, h);
}

export function describeAppearance(a: Appearance): string {
  const g = a.gender === "male" ? "Male" : "Female";
  const outfit = APPEARANCE_OPTIONS.outfit.find((o) => o.id === a.outfit)?.label ?? a.outfit;
  return `Human • ${g} • ${outfit}`;
}
