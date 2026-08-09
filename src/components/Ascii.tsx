"use client";

import { monsterArt, npcArt } from "@/data/ascii";
import { renderPortrait, describeAppearance } from "@/data/appearance";
import type { Appearance, MonsterClass, NpcRole } from "@/game/types";

export function CharacterPortrait({
  appearance, caption = true, scale = 1, className = "",
}: { appearance: Appearance; caption?: boolean; scale?: number; className?: string }) {
  const lines = renderPortrait(appearance);

  const tint = (t?: string) => {
    switch (t) {
      case "face": return "#f0cd82";
      case "weapon": return "#fb7185";
      case "dress": return "var(--gold-soft)";
      default: return "var(--ink-dim)";
    }
  };

  return (
    <div className={`text-center ${className}`}>
      <pre
        aria-label={describeAppearance(appearance)}
        className="mono inline-block text-left"
        style={{
          fontFamily: "'Courier New', Courier, monospace",
          fontSize: `${0.42 * scale}rem`,
          lineHeight: "1.0",
          letterSpacing: "0.01em",
        }}
      >
        {lines.map((l, i) => (
          <div key={i} style={{ color: tint(l.tint) }}>{l.text}</div>
        ))}
      </pre>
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
  const art = monsterArt(family, rank);
  const color = rank === "boss" || rank === "world" ? "#fb7185" : rank === "normal" ? "var(--ink-dim)" : "#c084fc";
  return (
    <pre
      className={`mono inline-block text-left ${className}`}
      style={{
        fontFamily: "'Courier New', Courier, monospace",
        fontSize: `${0.42 * scale}rem`,
        color,
        lineHeight: "1.0",
        letterSpacing: "0.01em",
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
        fontSize: `${0.42 * scale}rem`,
        color: "var(--gold-soft)",
        lineHeight: "1.0",
        letterSpacing: "0.01em",
      }}
      aria-label={`${role} portrait`}
    >
      {npcArt(role).join("\n")}
    </pre>
  );
}
