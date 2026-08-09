import type { MonsterClass, NpcRole } from "@/game/types";
import {
  MAT, capsule, ellipse, mirrored, rasterize, roundedBox, triangle,
  type RenderedFigure, type Shape,
} from "./asciiEngine";

/* ============================================================================
 * Monster & NPC figures
 *
 * Same shape-recipe approach as the character portrait: each creature family
 * is a set of signed-distance shapes rasterised into a solid, shaded
 * silhouette, so wardens read as illustrations rather than outline doodles.
 * ========================================================================= */

const circleAt = (cx: number, cy: number, r: number) =>
  (x: number, y: number) => Math.hypot(x - cx, y - cy) - r;

/** Two glowing eyes, used by nearly every creature. */
function eyes(cx: number, cy: number, dx: number, rx: number, ry: number, shade = 1): Shape[] {
  return [
    { mat: MAT.skin, shade: 0.22, sdf: mirrored((s) => ellipse(cx + s * dx, cy, rx * 1.7, ry * 1.9)) },
    { mat: MAT.eye, shade, sdf: mirrored((s) => ellipse(cx + s * dx, cy, rx, ry)) },
  ];
}

const FAMILY_SHAPES: Record<string, () => Shape[]> = {
  vermin: () => [
    { mat: MAT.skin, shade: 0.55, sdf: ellipse(0, 0.28, 0.62, 0.46) },
    { mat: MAT.skin, shade: 0.7, sdf: ellipse(0, -0.32, 0.42, 0.34) },
    { mat: MAT.hair, shade: 0.8, sdf: mirrored((s) => triangle(s * 0.16, -0.60, s * 0.40, -0.92, s * 0.40, -0.44)) },
    ...eyes(0, -0.36, 0.17, 0.07, 0.06, 0.95),
    { mat: MAT.metal, shade: 0.9, sdf: capsule(0, -0.18, 0, -0.05, 0.03) },
    { mat: MAT.hair, shade: 0.5, sdf: capsule(0.55, 0.42, 0.95, 0.80, 0.05) },
    { mat: MAT.skin, shade: 0.45, sdf: mirrored((s) => capsule(s * 0.30, 0.66, s * 0.40, 0.94, 0.07)) },
  ],
  beast: () => [
    { mat: MAT.skin, shade: 0.5, sdf: ellipse(0, 0.34, 0.78, 0.42) },
    { mat: MAT.skin, shade: 0.72, sdf: ellipse(0, -0.30, 0.50, 0.40) },
    { mat: MAT.hair, shade: 0.85, sdf: mirrored((s) => triangle(s * 0.22, -0.62, s * 0.50, -1.0, s * 0.48, -0.40)) },
    ...eyes(0, -0.34, 0.20, 0.08, 0.055, 1),
    { mat: MAT.metal, shade: 0.95, sdf: ellipse(0, -0.10, 0.09, 0.06) },
    { mat: MAT.skin, shade: 0.35, sdf: roundedBox(0, -0.02, 0.20, 0.03, 0.01) },
    { mat: MAT.hair, shade: 0.6, sdf: mirrored((s) => capsule(s * 0.42, 0.60, s * 0.52, 0.96, 0.10)) },
    { mat: MAT.hair, shade: 0.55, sdf: capsule(-0.76, 0.16, -1.0, -0.12, 0.06) },
  ],
  plant: () => [
    { mat: MAT.hair, shade: 0.62, sdf: ellipse(0, -0.34, 0.86, 0.52) },
    { mat: MAT.hair, shade: 0.5, sdf: mirrored((s) => ellipse(s * 0.62, -0.10, 0.34, 0.26)) },
    { mat: MAT.skin, shade: 0.78, sdf: ellipse(0, -0.28, 0.44, 0.32) },
    ...eyes(0, -0.32, 0.16, 0.07, 0.06, 1),
    { mat: MAT.outfit, shade: 0.5, sdf: roundedBox(0, 0.42, 0.16, 0.46, 0.05) },
    { mat: MAT.outfit, shade: 0.42, sdf: mirrored((s) => capsule(0, 0.40, s * 0.62, 0.92, 0.07)) },
  ],
  undead: () => [
    { mat: MAT.outfit, shade: 0.38, sdf: (x, y) => (y < -0.10 ? 1 : Math.abs(x) - (0.34 + 0.44 * ((y + 0.10) / 1.1))) },
    { mat: MAT.skin, shade: 0.92, sdf: ellipse(0, -0.42, 0.38, 0.40) },
    { mat: MAT.skin, shade: 0.85, sdf: roundedBox(0, -0.16, 0.24, 0.14, 0.05) },
    { mat: MAT.none, subtract: true, sdf: mirrored((s) => ellipse(s * 0.15, -0.46, 0.10, 0.09)) },
    { mat: MAT.eye, shade: 1, sdf: mirrored((s) => circleAt(s * 0.15, -0.46, 0.045)) },
    { mat: MAT.none, subtract: true, sdf: roundedBox(0, -0.20, 0.05, 0.05, 0.01) },
    { mat: MAT.skin, shade: 0.3, sdf: mirrored((s) => capsule(s * 0.05, -0.14, s * 0.14, -0.06, 0.012)) },
    { mat: MAT.outfit, shade: 0.5, sdf: mirrored((s) => capsule(s * 0.34, 0.02, s * 0.66, 0.52, 0.06)) },
  ],
  construct: () => [
    { mat: MAT.metal, shade: 0.55, sdf: roundedBox(0, 0.34, 0.62, 0.50, 0.06) },
    { mat: MAT.metal, shade: 0.8, sdf: roundedBox(0, -0.38, 0.44, 0.34, 0.06) },
    ...eyes(0, -0.40, 0.18, 0.09, 0.05, 1),
    { mat: MAT.metal, shade: 0.35, sdf: roundedBox(0, -0.18, 0.30, 0.03, 0.01) },
    { mat: MAT.metal, shade: 0.95, sdf: mirrored((s) => roundedBox(s * 0.74, 0.16, 0.14, 0.24, 0.04)) },
    { mat: MAT.eye, shade: 1, sdf: circleAt(0, 0.26, 0.10) },
    { mat: MAT.metal, shade: 0.45, sdf: mirrored((s) => roundedBox(s * 0.30, 0.86, 0.16, 0.16, 0.03)) },
  ],
  spirit: () => [
    { mat: MAT.outfit, shade: 0.30, sdf: (x, y) => (y < -0.52 ? 1 : Math.abs(x) - (0.50 - 0.22 * ((y + 0.52) / 1.5))) },
    { mat: MAT.outfit, shade: 0.42, sdf: ellipse(0, -0.44, 0.50, 0.40) },
    ...eyes(0, -0.46, 0.18, 0.075, 0.065, 1),
    { mat: MAT.eye, shade: 0.7, sdf: circleAt(0, 0.10, 0.07) },
    { mat: MAT.outfit, shade: 0.22, sdf: mirrored((s) => capsule(s * 0.30, 0.30, s * 0.54, 0.78, 0.05)) },
  ],
  humanoid: () => [
    { mat: MAT.outfit, shade: 0.52, sdf: (x, y) => (y < -0.02 ? 1 : Math.abs(x) - (0.38 + 0.30 * ((y + 0.02) / 1.02))) },
    { mat: MAT.skin, shade: 0.85, sdf: ellipse(0, -0.44, 0.34, 0.34) },
    ...eyes(0, -0.46, 0.14, 0.065, 0.05, 0.9),
    { mat: MAT.skin, shade: 0.35, sdf: roundedBox(0, -0.28, 0.10, 0.02, 0.008) },
    { mat: MAT.metal, shade: 0.9, sdf: mirrored((s) => ellipse(s * 0.46, 0.02, 0.16, 0.10)) },
    { mat: MAT.metal, shade: 0.85, sdf: capsule(0.52, -0.30, 0.60, 0.80, 0.035) },
  ],
  dragon: () => [
    { mat: MAT.skin, shade: 0.48, sdf: ellipse(0, 0.42, 0.72, 0.40) },
    { mat: MAT.hair, shade: 0.52, sdf: mirrored((s) => triangle(s * 0.26, -0.02, s * 0.82, -0.52, s * 0.66, 0.40)) },
    { mat: MAT.skin, shade: 0.62, sdf: capsule(0, 0.20, 0.05, -0.32, 0.20) },
    { mat: MAT.skin, shade: 0.80, sdf: ellipse(0.05, -0.48, 0.40, 0.28) },
    { mat: MAT.skin, shade: 0.78, sdf: capsule(0.05, -0.48, 0.05, -0.72, 0.16) },
    { mat: MAT.hair, shade: 0.9, sdf: mirrored((s) => triangle(0.05 + s * 0.14, -0.70, 0.05 + s * 0.34, -1.0, 0.05 + s * 0.10, -0.56)) },
    ...eyes(0.05, -0.52, 0.17, 0.075, 0.045, 1),
    { mat: MAT.metal, shade: 0.95, sdf: mirrored((s) => triangle(0.05 + s * 0.06, -0.34, 0.05 + s * 0.14, -0.20, 0.05 + s * 0.02, -0.20)) },
    { mat: MAT.skin, shade: 0.42, sdf: capsule(-0.62, 0.52, -1.0, 0.90, 0.09) },
  ],
  demon: () => [
    { mat: MAT.outfit, shade: 0.42, sdf: (x, y) => (y < -0.10 ? 1 : Math.abs(x) - (0.42 + 0.36 * ((y + 0.10) / 1.1))) },
    { mat: MAT.skin, shade: 0.72, sdf: ellipse(0, -0.44, 0.40, 0.34) },
    { mat: MAT.hair, shade: 0.9, sdf: mirrored((s) => triangle(s * 0.24, -0.66, s * 0.62, -1.0, s * 0.30, -0.48)) },
    ...eyes(0, -0.46, 0.16, 0.075, 0.05, 1),
    { mat: MAT.metal, shade: 0.85, sdf: mirrored((s) => triangle(s * 0.05, -0.26, s * 0.13, -0.14, s * 0.01, -0.14)) },
    { mat: MAT.metal, shade: 0.95, sdf: mirrored((s) => ellipse(s * 0.52, 0.06, 0.16, 0.11)) },
    { mat: MAT.eye, shade: 1, sdf: circleAt(0, 0.30, 0.09) },
  ],
  celestial: () => [
    { mat: MAT.outfit, shade: 0.50, sdf: mirrored((s) => triangle(s * 0.26, -0.34, s * 0.80, -0.80, s * 0.52, 0.30)) },
    { mat: MAT.outfit, shade: 0.46, sdf: (x, y) => (y < -0.16 ? 1 : Math.abs(x) - (0.34 + 0.26 * ((y + 0.16) / 1.16))) },
    { mat: MAT.skin, shade: 0.9, sdf: ellipse(0, -0.48, 0.34, 0.32) },
    ...eyes(0, -0.50, 0.14, 0.065, 0.055, 1),
    { mat: MAT.metal, shade: 1, sdf: (x, y) => Math.max(ellipse(0, -0.86, 0.26, 0.09)(x, y), -ellipse(0, -0.86, 0.18, 0.05)(x, y)) },
    { mat: MAT.eye, shade: 0.85, sdf: circleAt(0, 0.16, 0.09) },
  ],
  void: () => [
    { mat: MAT.outfit, shade: 0.26, sdf: ellipse(0, 0.10, 0.82, 0.78) },
    { mat: MAT.outfit, shade: 0.40, sdf: ellipse(0, -0.14, 0.58, 0.52) },
    { mat: MAT.none, subtract: true, sdf: ellipse(0, -0.20, 0.34, 0.28) },
    { mat: MAT.eye, shade: 1, sdf: mirrored((s) => ellipse(s * 0.15, -0.24, 0.07, 0.09)) },
    { mat: MAT.outfit, shade: 0.5, sdf: mirrored((s) => capsule(s * 0.50, 0.40, s * 0.86, 0.88, 0.06)) },
  ],
};

const FALLBACK = (): Shape[] => [
  { mat: MAT.skin, shade: 0.7, sdf: ellipse(0, -0.10, 0.46, 0.44) },
  ...eyes(0, -0.16, 0.16, 0.07, 0.06, 0.9),
  { mat: MAT.outfit, shade: 0.5, sdf: (x, y) => (y < 0.30 ? 1 : Math.abs(x) - 0.44) },
];

export function monsterFigure(family: string, rank: MonsterClass, w = 46, h = 26): RenderedFigure {
  const build = FAMILY_SHAPES[family] ?? FALLBACK;
  const shapes = [...build()];

  if (rank === "boss" || rank === "world") {
    // A crown of spikes marks a warden.
    shapes.unshift({
      mat: MAT.metal, shade: 0.9,
      sdf: mirrored((s) => triangle(s * 0.10, -0.86, s * 0.22, -1.0, s * 0.34, -0.86)),
    });
  } else if (rank === "elite" || rank === "champion" || rank === "rare") {
    shapes.unshift({
      mat: MAT.metal, shade: 0.7,
      sdf: mirrored((s) => circleAt(s * 0.62, -0.80, 0.045)),
    });
  }
  return rasterize(shapes, w, h);
}

/* ------------------------------------------------------------------ NPCs */

const ROLE_SHAPES: Record<NpcRole, () => Shape[]> = {
  quest: () => npcBase(0.62, MAT.outfit, [
    { mat: MAT.metal, shade: 0.9, sdf: roundedBox(0, 0.46, 0.10, 0.22, 0.03) },
  ]),
  merchant: () => npcBase(0.58, MAT.outfit, [
    { mat: MAT.metal, shade: 1, sdf: ellipse(0, 0.50, 0.26, 0.14) },
    { mat: MAT.eye, shade: 1, sdf: circleAt(0, 0.50, 0.06) },
  ]),
  blacksmith: () => npcBase(0.80, MAT.metal, [
    { mat: MAT.metal, shade: 0.95, sdf: roundedBox(0, 0.62, 0.40, 0.10, 0.03) },
    { mat: MAT.eye, shade: 0.9, sdf: circleAt(-0.42, 0.34, 0.08) },
  ]),
  trainer: () => npcBase(0.66, MAT.outfit, [
    { mat: MAT.metal, shade: 0.9, sdf: capsule(-0.50, 0.20, 0.50, 0.20, 0.03) },
  ]),
  healer: () => npcBase(0.58, MAT.outfit, [
    { mat: MAT.eye, shade: 1, sdf: roundedBox(0, 0.48, 0.05, 0.16, 0.01) },
    { mat: MAT.eye, shade: 1, sdf: roundedBox(0, 0.48, 0.16, 0.05, 0.01) },
  ]),
  banker: () => npcBase(0.62, MAT.metal, [
    { mat: MAT.metal, shade: 0.95, sdf: roundedBox(0, 0.52, 0.30, 0.18, 0.03) },
  ]),
  guild: () => npcBase(0.66, MAT.outfit, [
    { mat: MAT.metal, shade: 1, sdf: triangle(0, 0.30, -0.20, 0.62, 0.20, 0.62) },
  ]),
  crafter: () => npcBase(0.60, MAT.outfit, [
    { mat: MAT.eye, shade: 1, sdf: circleAt(-0.02, 0.46, 0.09) },
    { mat: MAT.metal, shade: 0.85, sdf: capsule(-0.34, 0.62, 0.34, 0.62, 0.035) },
  ]),
  story: () => npcBase(0.54, MAT.outfit, []),
};

function npcBase(shoulder: number, torsoMat: typeof MAT.outfit, extras: Shape[]): Shape[] {
  return [
    { mat: torsoMat, shade: 0.5, sdf: (x, y) => (y < 0.14 ? 1 : Math.abs(x) - (shoulder * (0.72 + 0.42 * ((y - 0.14) / 0.86)))) },
    { mat: torsoMat, shade: 0.62, sdf: (x, y) => Math.max(ellipse(0, 0.18, shoulder * 0.60, 0.20)(x, y), -(y - 0.10)) },
    { mat: MAT.skin, shade: 0.66, sdf: roundedBox(0, 0.02, 0.11, 0.16, 0.04) },
    { mat: MAT.skin, shade: 0.92, sdf: ellipse(0, -0.44, 0.34, 0.40) },
    { mat: MAT.hair, shade: 0.8, sdf: (x, y) => Math.max(ellipse(0, -0.50, 0.36, 0.42)(x, y), y - (-0.58)) },
    ...eyes(0, -0.46, 0.14, 0.07, 0.055, 0.9),
    { mat: MAT.skin, shade: 0.45, sdf: capsule(0, -0.40, 0, -0.30, 0.02) },
    { mat: MAT.skin, shade: 0.3, sdf: roundedBox(0, -0.20, 0.10, 0.02, 0.008) },
    ...extras,
  ];
}

export function npcFigure(role: NpcRole, w = 34, h = 22): RenderedFigure {
  return rasterize(ROLE_SHAPES[role]?.() ?? ROLE_SHAPES.story(), w, h);
}
