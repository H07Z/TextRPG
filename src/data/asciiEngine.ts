/* ============================================================================
 * ASCII rasteriser
 *
 * Produces solid, shaded, silhouette-style ASCII art (the "Hollow Knight
 * ASCII" look): figures are described as signed-distance shapes, filled, lit
 * from the upper-left, and mapped onto a density ramp so dark→light becomes
 * sparse→dense glyphs.
 *
 * This replaces hand-drawn row strings: every class, body type, outfit and
 * monster family is a *recipe of shapes*, so the art is genuinely different
 * for each combination instead of being a fixed picture.
 * ========================================================================= */

export type MaterialId = 0 | 1 | 2 | 3 | 4 | 5;
export const MAT = {
  none: 0 as MaterialId,
  hair: 1 as MaterialId,
  skin: 2 as MaterialId,
  outfit: 3 as MaterialId,
  eye: 4 as MaterialId,
  metal: 5 as MaterialId,
};

/** Light → dark ramp. On a dark UI, denser glyphs read as *brighter*. */
const RAMP = " .:;+co0KW@";
/** Tonal bands — flat, poster-like fills read far cleaner than smooth gradients. */
const LEVELS = 6;

export type Sdf = (x: number, y: number) => number;

export interface Shape {
  sdf: Sdf;
  mat: MaterialId;
  /** base brightness 0..1 — lets us make cloth darker than skin, etc. */
  shade?: number;
  /** carve this shape out of what is already drawn (eye sockets, gaps) */
  subtract?: boolean;
}

/* ------------------------------------------------------------------ shapes */

export const ellipse = (cx: number, cy: number, rx: number, ry: number): Sdf =>
  (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry) - 1;

export const circle = (cx: number, cy: number, r: number): Sdf =>
  (x, y) => Math.hypot(x - cx, y - cy) - r;

/** Rounded line segment — the workhorse for limbs, horns and cloak folds. */
export const capsule = (x1: number, y1: number, x2: number, y2: number, r: number): Sdf =>
  (x, y) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1e-6;
    let t = ((x - x1) * dx + (y - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy)) - r;
  };

/** Box with rounded corners. */
export const roundedBox = (cx: number, cy: number, hw: number, hh: number, r = 0.02): Sdf =>
  (x, y) => {
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };

/** Triangle (used for horns, cloak hems, wings). */
export const triangle = (
  ax: number, ay: number, bx: number, by: number, cx2: number, cy2: number,
): Sdf => (x, y) => {
  const sign = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) =>
    (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
  const d1 = sign(x, y, ax, ay, bx, by);
  const d2 = sign(x, y, bx, by, cx2, cy2);
  const d3 = sign(x, y, cx2, cy2, ax, ay);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  const inside = !(hasNeg && hasPos);
  // Approximate distance: good enough for shading purposes.
  const m = Math.min(Math.abs(d1), Math.abs(d2), Math.abs(d3));
  return inside ? -m * 0.5 : m * 0.5;
};

/** Union two shapes into one silhouette (smooth blend keeps it organic). */
export const union = (a: Sdf, b: Sdf, k = 0.0): Sdf => (x, y) => {
  const da = a(x, y);
  const db = b(x, y);
  if (k <= 0) return Math.min(da, db);
  const h = Math.max(k - Math.abs(da - db), 0) / k;
  return Math.min(da, db) - h * h * k * 0.25;
};

/** Mirror a shape across x = 0 so limbs/horns come in pairs. */
export const mirrored = (make: (sign: number) => Sdf): Sdf => {
  const left = make(-1);
  const right = make(1);
  return (x, y) => Math.min(left(x, y), right(x, y));
};

/* ------------------------------------------------------------------ raster */

export interface RunSeg {
  text: string;
  mat: MaterialId;
}

export interface RenderedFigure {
  lines: RunSeg[][];
  width: number;
  height: number;
}

export interface RasterOptions {
  /** Character cells are ~2× taller than wide; widen x so figures aren't squashed. */
  aspect?: number;
  /** Trim fully-blank rows/columns from the result. */
  trim?: boolean;
}

// Light travels down-right, so surfaces facing up-left are lit.
const LX = 0.55;
const LY = 0.83;

export function rasterize(
  shapes: Shape[],
  w: number,
  h: number,
  opts: RasterOptions = {},
): RenderedFigure {
  const aspect = opts.aspect ?? 2.0;
  const lum = new Float32Array(w * h);
  const mats = new Uint8Array(w * h);

  const eps = 0.012;

  for (let row = 0; row < h; row++) {
    // y spans [-1, 1] top→bottom
    const y = ((row + 0.5) / h) * 2 - 1;
    for (let col = 0; col < w; col++) {
      // x spans [-1, 1] but is widened by the aspect ratio of a character cell
      const x = (((col + 0.5) / w) * 2 - 1) * (w / (h * aspect)) * (h * aspect) / w;
      const xw = (((col + 0.5) / w) * 2 - 1);
      void x;
      const i = row * w + col;

      for (const s of shapes) {
        const d = s.sdf(xw, y);
        if (s.subtract) {
          if (d < 0) {
            lum[i] = 0;
            mats[i] = MAT.none;
          }
          continue;
        }
        if (d >= 0) continue;

        // Surface normal from the SDF gradient.
        const nx = (s.sdf(xw + eps, y) - s.sdf(xw - eps, y)) / (2 * eps);
        const ny = (s.sdf(xw, y + eps) - s.sdf(xw, y - eps)) / (2 * eps);
        const nl = Math.hypot(nx, ny) || 1;
        const illum = Math.max(0, -((nx / nl) * LX + (ny / nl) * LY));

        // Deeper inside the shape = more "core" = brighter fill.
        const core = Math.min(1, -d * 3.2);
        // Darker rim gives every shape a readable outline.
        const rim = Math.min(1, -d * 12);

        const base = s.shade ?? 0.8;
        // Core dominates so shapes fill solidly; light only tilts the tone a
        // little, and the rim keeps a readable dark outline.
        const value = base * (0.34 + 0.20 * illum + 0.50 * core) * (0.62 + 0.38 * rim);
        // Quantise into flat bands.
        const q = Math.round(Math.max(0, Math.min(1, value)) * LEVELS) / LEVELS;

        lum[i] = q;
        mats[i] = s.mat;
      }
    }
  }

  // luminance → glyph
  const grid: string[][] = [];
  for (let row = 0; row < h; row++) {
    const line: string[] = [];
    for (let col = 0; col < w; col++) {
      const v = lum[row * w + col];
      const idx = v <= 0.001 ? 0 : Math.max(1, Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1))));
      line.push(RAMP[idx]);
    }
    grid.push(line);
  }

  // trim blank borders
  let top = 0;
  let bottom = h - 1;
  let left = 0;
  let right = w - 1;
  if (opts.trim !== false) {
    const rowBlank = (r: number) => grid[r].every((ch) => ch === " ");
    const colBlank = (c: number) => grid.every((r) => r[c] === " ");
    while (top < bottom && rowBlank(top)) top++;
    while (bottom > top && rowBlank(bottom)) bottom--;
    while (left < right && colBlank(left)) left++;
    while (right > left && colBlank(right)) right--;
  }

  // group into coloured runs so the DOM stays light
  const lines: RunSeg[][] = [];
  for (let row = top; row <= bottom; row++) {
    const segs: RunSeg[] = [];
    let cur: RunSeg | null = null;
    for (let col = left; col <= right; col++) {
      const ch = grid[row][col];
      const m = (ch === " " ? MAT.none : mats[row * w + col]) as MaterialId;
      if (cur && cur.mat === m) cur.text += ch;
      else {
        cur = { text: ch, mat: m };
        segs.push(cur);
      }
    }
    lines.push(segs);
  }

  return { lines, width: right - left + 1, height: bottom - top + 1 };
}

/** Convenience: flatten a figure to plain text (used by tests / debugging). */
export function figureToText(fig: RenderedFigure): string {
  return fig.lines.map((segs) => segs.map((s) => s.text).join("")).join("\n");
}
