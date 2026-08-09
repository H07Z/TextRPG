"use client";

import { EYE_HEX, HAIR_COLOR_HEX, SKIN_HEX, describeAppearance, renderPortrait } from "@/data/appearance";
import { monsterArt, npcArt } from "@/data/ascii";
import type { Appearance, MonsterClass, NpcRole } from "@/game/types";

/** Coloured ASCII portrait of the player character. */
export function CharacterPortrait({
  appearance, caption = true, scale = 1, className = "",
}: { appearance: Appearance; caption?: boolean; scale?: number; className?: string }) {
  const lines = renderPortrait(appearance);
  const tintColor = (tint?: string) => {
    switch (tint) {
      case "hair": return HAIR_COLOR_HEX[appearance.hairColor];
      case "skin": return SKIN_HEX[appearance.skin];
      case "eyes": return EYE_HEX[appearance.eyes];
      case "outfit": return "var(--gold-soft)";
      case "dim": return "var(--ink-faint)";
      default: return "var(--ink-dim)";
    }
  };
  return (
    <div className={`text-center ${className}`}>
      <pre
        aria-label={describeAppearance(appearance)}
        className="mono inline-block text-left leading-[1.05]"
        style={{ fontSize: `${0.58 * scale}rem` }}
      >
        {lines.map((l, i) => (
          <div key={i} style={{ color: tintColor(l.tint) }}>{l.text}</div>
        ))}
      </pre>
      {caption && (
        <div className="mono mt-1 text-[0.66rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">
          {describeAppearance(appearance)}
        </div>
      )}
    </div>
  );
}

export function MonsterPortrait({
  family, rank, className = "", scale = 1, kills,
}: {
  family: string; rank: MonsterClass; className?: string; scale?: number;
  /** Number of times this boss has been killed — shown when > 0. */
  kills?: number;
}) {
  const art = monsterArt(family, rank);
  const color =
    rank === "world" ? "#fb7185"
    : rank === "boss" ? "#fda4af"
    : rank === "elite" || rank === "champion" ? "#c084fc"
    : rank === "rare" ? "#93c5fd"
    : "var(--ink-dim)";
  return (
    <div className={className}>
      <pre
        className="mono inline-block text-left leading-[1.05]"
        style={{ fontSize: `${0.52 * scale}rem`, color }}
        aria-label={`${family} ${rank}`}
      >
        {art.join("\n")}
      </pre>
      {kills !== undefined && kills > 0 && (
        <div
          className="mono mt-0.5 text-center text-[0.54rem] uppercase tracking-[0.18em]"
          style={{ color: rank === "boss" || rank === "world" ? "#fda4af" : "var(--ink-faint)" }}
        >
          {rank === "world" ? "Growing Stronger" : rank === "boss" ? `Defeated ×${kills} · Growing` : `×${kills}`}
        </div>
      )}
    </div>
  );
}

export function NpcPortrait({ role, className = "", scale = 1 }: { role: NpcRole; className?: string; scale?: number }) {
  return (
    <pre
      className={`mono inline-block text-left leading-[1.05] ${className}`}
      style={{ fontSize: `${0.52 * scale}rem`, color: "var(--gold-soft)" }}
      aria-label={`${role} portrait`}
    >
      {npcArt(role).join("\n")}
    </pre>
  );
}
