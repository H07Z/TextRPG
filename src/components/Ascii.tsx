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
    <div className={`scroll-area max-w-full overflow-x-auto text-center ${className}`}>
      <pre
        aria-label={describeAppearance(appearance)}
        className="mono inline-block text-left"
        style={{
          fontFamily: "'Courier New', Courier, monospace",
          fontSize: `${0.6 * scale}rem`,
          letterSpacing: "0.02em",
          lineHeight: "1.0",
        }}
      >
        {lines.map((l, i) => (
          <div key={i} style={{ color: tintColor(l.tint) }}>{l.text}</div>
        ))}
      </pre>
      {caption && (
        <div className="mono mt-1 text-[0.6rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">
          {describeAppearance(appearance)}
        </div>
      )}
    </div>
  );
}

export function MonsterPortrait({
  family, rank, className = "", scale = 1,
}: { family: string; rank: MonsterClass; className?: string; scale?: number }) {
  const art = monsterArt(family, rank);
  const color =
    rank === "boss" || rank === "world" ? "#fb7185" : rank === "normal" ? "var(--ink-dim)" : "#c084fc";
  return (
    <pre
      className={`mono inline-block text-left ${className}`}
      style={{
        fontFamily: "'Courier New', Courier, monospace",
        fontSize: `${0.42 * scale}rem`,
        color,
        letterSpacing: "0.015em",
        lineHeight: "1.0",
        textShadow: rank !== "normal" ? `0 0 8px ${color}44` : undefined,
      }}
      aria-label={`${family} ${rank}`}
    >
      {art.join("\n")}
    </pre>
  );
}

export function NpcPortrait({ role, className = "", scale = 1 }: { role: NpcRole; className?: string; scale?: number }) {
  return (
    <pre
      className={`mono inline-block text-left ${className}`}
      style={{
        fontFamily: "'Courier New', Courier, monospace",
        fontSize: `${0.46 * scale}rem`,
        color: "var(--gold-soft)",
        letterSpacing: "0.015em",
        lineHeight: "1.0",
      }}
      aria-label={`${role} portrait`}
    >
      {npcArt(role).join("\n")}
    </pre>
  );
}
