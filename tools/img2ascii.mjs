/**
 * img2ascii — converts artwork into high-detail ASCII using brightness→density
 * mapping (the classic jp2a technique) plus a Sobel edge pass for crisp
 * contours. This is how real ASCII portraits are made; hand-typing glyphs
 * cannot reach this fidelity.
 *
 * Usage:
 *   node tools/img2ascii.mjs <image> --cols 70 [--rows N]
 *                            [--grid 2x2] [--cell r,c]
 *                            [--gamma 1.0] [--floor 0.08] [--edges 0.35]
 */
import sharp from "sharp";

// Dark background UI: bright pixel => dense glyph. Index 0 = empty.
// Default = detailed noisy ramp; override with --ramp for cleaner line-art.
const DEFAULT_RAMP = " .`':,-~+=*ceoCO0QW#%@MB8&";
const CLEAN_RAMP = " .:-=+*#%@";
const EDGE_GLYPHS = { h: "-", v: "|", d1: "/", d2: "\\" };

function arg(name, dflt) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : dflt;
}

export async function imageToAscii(file, opts = {}) {
  const cols = Number(opts.cols ?? 70);
  const gamma = Number(opts.gamma ?? 1.0);
  const floor = Number(opts.floor ?? 0.08);   // below this brightness => blank
  const edgeAmt = Number(opts.edges ?? 0.35); // 0 disables edge pass
  const grid = opts.grid ?? null;             // e.g. "2x2"
  const cell = opts.cell ?? null;             // e.g. "0,1" (row,col)
  const RAMP = opts.ramp ?? DEFAULT_RAMP;
  // Source sheets with a LIGHT background must be inverted so the figure (not
  // the backdrop) becomes the dense glyphs. Otherwise you get a solid block
  // with the subject carved out in negative space.
  const invert = Boolean(opts.invert);

  let img = sharp(file).removeAlpha();
  const meta = await img.metadata();

  // Optionally crop one cell out of a sprite-sheet grid.
  if (grid && cell) {
    const [gr, gc] = grid.split("x").map(Number);
    const [r, c] = cell.split(",").map(Number);
    const cw = Math.floor(meta.width / gc);
    const ch = Math.floor(meta.height / gr);
    // Inset to avoid bleeding neighbouring cells or the sheet's own frame.
    const inset = Math.floor(Math.min(cw, ch) * Number(opts.inset ?? 0.06));
    img = sharp(file).removeAlpha().extract({
      left: c * cw + inset,
      top: r * ch + inset,
      width: cw - inset * 2,
      height: ch - inset * 2,
    });
  }

  const box = await img.metadata();
  const srcW = box.width ?? meta.width;
  const srcH = box.height ?? meta.height;

  // Monospace cells are ~2x taller than wide, so halve the row count.
  const rows = Number(opts.rows ?? Math.max(8, Math.round((cols * srcH) / srcW / 2.05)));

  const { data, info } = await img
    .resize(cols, rows, { fit: "fill", kernel: "lanczos3" })
    .grayscale()
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const at = (x, y) => {
    const raw = data[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))] / 255;
    return invert ? 1 - raw : raw;
  };

  // Sobel edges for contour emphasis.
  const edge = new Float32Array(W * H);
  const dir = new Uint8Array(W * H);
  if (edgeAmt > 0) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const gx =
          -at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1) +
          at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1);
        const gy =
          -at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1) +
          at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1);
        edge[y * W + x] = Math.min(1, Math.hypot(gx, gy) / 2);
        const a = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
        dir[y * W + x] = a < 22.5 || a >= 157.5 ? 0 : a < 67.5 ? 1 : a < 112.5 ? 2 : 3;
      }
    }
  }

  const lines = [];
  for (let y = 0; y < H; y++) {
    let line = "";
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let v = data[i] / 255;
      if (invert) v = 1 - v;
      v = Math.pow(v, gamma);
      if (v < floor) { line += " "; continue; }

      if (edgeAmt > 0 && edge[i] > edgeAmt && v > floor * 1.5) {
        const d = dir[i];
        line += d === 0 ? EDGE_GLYPHS.h : d === 1 ? EDGE_GLYPHS.d2 : d === 2 ? EDGE_GLYPHS.v : EDGE_GLYPHS.d1;
        continue;
      }
      const idx = Math.min(RAMP.length - 1, Math.max(0, Math.round(v * (RAMP.length - 1))));
      line += RAMP[idx];
    }
    lines.push(line.replace(/\s+$/, ""));
  }

  // Trim fully blank border rows/columns so the subject fills the canvas.
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  let minIndent = Infinity;
  for (const l of lines) {
    if (!l.trim()) continue;
    minIndent = Math.min(minIndent, l.length - l.trimStart().length);
  }
  if (isFinite(minIndent) && minIndent > 0) {
    for (let i = 0; i < lines.length; i++) lines[i] = lines[i].slice(minIndent);
  }
  return lines;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  const out = await imageToAscii(file, {
    cols: arg("cols", 70), rows: arg("rows"), gamma: arg("gamma", 1.0),
    floor: arg("floor", 0.08), edges: arg("edges", 0.35),
    grid: arg("grid"), cell: arg("cell"), ramp: arg("ramp") ?? undefined,
    invert: process.argv.includes("--invert"),
  });
  console.log(out.join("\n"));
}
