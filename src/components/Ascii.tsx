"use client";

import { useMemo } from "react";
import { EYE_HEX, HAIR_COLOR_HEX, SKIN_HEX, describeAppearance, renderPortrait } from "@/data/appearance";
import { monsterFigure, npcFigure } from "@/data/ascii";
import { MAT, type RenderedFigure } from "@/data/asciiEngine";
import type { Appearance, MonsterClass, NpcRole } from "@/game/types";

type Palette = Record<number, string>;

function FigureView({
  figure, palette, scale, className = "", label,
}: { figure: RenderedFigure; palette: Palette; scale: number; className?: string; label?: string }) {
  return (
    <pre
      aria-label={label}
      className={`mono inline-block text-left ${className}`}
      style={{ fontSize: `${scale}rem`, lineHeight: "1.0", letterSpacing: "0.04em" }}
    >
      {figure.lines.map((segs, i) => (
        <div key={i}>
          {segs.map((s, j) => (
            <span key={j} style={{ color: palette[s.mat] }}>{s.text}</span>
          ))}
        </div>
      ))}
    </pre>
  );
}

/** Coloured ASCII bust of the player character. */
export function CharacterPortrait({
  appearance, caption = true, scale = 1, className = "",
}: { appearance: Appearance; caption?: boolean; scale?: number; className?: string }) {
  const figure = useMemo(() => renderPortrait(appearance), [appearance]);
  const palette: Palette = {
    [MAT.none]: "transparent",
    [MAT.hair]: HAIR_COLOR_HEX[appearance.hairColor],
    [MAT.skin]: SKIN_HEX[appearance.skin],
    [MAT.outfit]: "#8e97b5",
    [MAT.eye]: EYE_HEX[appearance.eyes],
    [MAT.metal]: "var(--gold-soft)",
  };
  return (
    <div className={`text-center ${className}`}>
      <FigureView figure={figure} palette={palette} scale={0.34 * scale} label={describeAppearance(appearance)} />
      {caption && (
        <div className="mono mt-1 text-[0.55rem] uppercase tracking-[0.22em] text-[var(--ink-faint)]">
          {describeAppearance(appearance)}
        </div>
      )}
    </div>
  );
}

export function MonsterPortrait({
  family, rank, className = "", scale = 1,
}: { family: string; rank: MonsterClass; className?: string; scale?: number }) {
  const figure = useMemo(() => monsterFigure(family, rank), [family, rank]);
  const boss = rank === "boss" || rank === "world";
  const palette: Palette = {
    [MAT.none]: "transparent",
    [MAT.hair]: boss ? "#8c2f3c" : "#5d6784",
    [MAT.skin]: boss ? "#e2606f" : rank === "normal" ? "#8b95b0" : "#b58ae0",
    [MAT.outfit]: boss ? "#6d2530" : "#4d566e",
    [MAT.eye]: boss ? "#ffd479" : "#9fd2ff",
    [MAT.metal]: "var(--gold-soft)",
  };
  return (
    <FigureView
      figure={figure}
      palette={palette}
      scale={0.30 * scale}
      className={className}
      label={`${family} ${rank}`}
    />
  );
}

export function NpcPortrait({ role, className = "", scale = 1 }: { role: NpcRole; className?: string; scale?: number }) {
  const figure = useMemo(() => npcFigure(role), [role]);
  const palette: Palette = {
    [MAT.none]: "transparent",
    [MAT.hair]: "#6b5136",
    [MAT.skin]: "#d9ab84",
    [MAT.outfit]: "#7d86a4",
    [MAT.eye]: "#9fd2ff",
    [MAT.metal]: "var(--gold-soft)",
  };
  return <FigureView figure={figure} palette={palette} scale={0.32 * scale} className={className} label={`${role}`} />;
}
