"use client";

import { monsterArt, npcArt } from "@/data/ascii";
import { renderPortrait, describeAppearance } from "@/data/appearance";
import type { Appearance, MonsterClass, NpcRole } from "@/game/types";

/** Shared mono style so character / monster / NPC all read the same. */
const MONO: React.CSSProperties = {
  fontFamily: "'Courier New', Courier, monospace",
  fontSize: "0.42rem",
  lineHeight: "1.0",
  letterSpacing: "0.01em",
};

/**
 * The dark navy avatar card used everywhere a character's portrait is shown —
 * character creation preview, the Character sheet, and the Auto-Hunt view.
 * Keeping this in one place guarantees they always look identical.
 */
export function AvatarFrame({
  appearance, size = 220, minHeight = 190, fontSize = 0.4, className = "",
}: { appearance: Appearance; size?: number; minHeight?: number; fontSize?: number; className?: string }) {
  const lines = renderPortrait(appearance).map((l) => l.text);
  return (
    <div
      className={`mx-auto flex items-center justify-center overflow-hidden rounded-md py-4 ${className}`}
      style={{
        width: size,
        minHeight,
        background: "radial-gradient(circle at 50% 40%, #1a1e35, #0a0c18)",
        border: "1px solid rgba(217,164,65,0.25)",
      }}
    >
      <pre
        aria-label={describeAppearance(appearance)}
        className="mono inline-block text-left leading-none"
        style={{
          fontFamily: "'Courier New', Courier, monospace",
          fontSize: `${fontSize}rem`,
          color: "var(--gold-soft)",
          letterSpacing: "0.01em",
          lineHeight: "1.0",
          textShadow: "0 0 6px rgba(217,164,65,0.25)",
        }}
      >
        {lines.join("\n")}
      </pre>
    </div>
  );
}

export function CharacterPortrait({
  appearance, caption = true, scale = 1, className = "",
}: { appearance: Appearance; caption?: boolean; scale?: number; className?: string }) {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <AvatarFrame appearance={appearance} size={Math.round(220 * scale)} minHeight={Math.round(190 * scale)} fontSize={0.4 * scale} />
      {caption && (
        <div className="mono mt-1.5 text-[0.55rem] uppercase tracking-[0.22em] text-[var(--ink-faint)]">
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
        ...MONO,
        fontSize: `${0.42 * scale}rem`,
        color,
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
      style={{ ...MONO, fontSize: `${0.42 * scale}rem`, color: "var(--gold-soft)" }}
      aria-label={`${role} portrait`}
    >
      {npcArt(role).join("\n")}
    </pre>
  );
}
