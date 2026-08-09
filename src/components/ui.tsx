"use client";

import { useState, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { EQUIP_MAP, RARITY_META, SLOTS } from "@/data/equipment";
import { ITEM_MAP } from "@/data/items";
import { equipStats, fmt, fmtStat, PERCENT_STATS, STAT_LABEL, ATTR_LABEL } from "@/game/formulas";
import type { AttrKey, OwnedEquipment, Rarity, StatBlock } from "@/game/types";

export function Bar({
  value, max, kind = "hp", className = "", height = 10,
}: { value: number; max: number; kind?: "hp" | "mp" | "xp" | "enemy"; className?: string; height?: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className={`bar bar-${kind} ${className}`} style={{ height }} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Panel({ title, right, children, className = "", gold = false, theme }: {
  title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string; gold?: boolean;
  theme?: "gold" | "violet" | "green" | "blue" | "gray" | "rose" | "teal";
}) {
  if (theme) {
    return (
      <section className={`theme-card theme-${theme} ${className}`}>
        <div className="theme-card-body">
          {title && (
            <header className="flex items-center justify-between gap-3 pb-2.5">
              <h2 className="font-display text-[0.95rem] tracking-wide text-[var(--gold-soft)]">{title}</h2>
              {right}
            </header>
          )}
          <div className={title ? "pt-1" : ""}>{children}</div>
        </div>
      </section>
    );
  }
  return (
    <section className={`panel ${gold ? "panel-gold" : ""} ${className}`}>
      {title && (
        <header className="flex items-center justify-between gap-3 px-4 py-2.5 hairline">
          <h2 className="font-display text-[0.95rem] tracking-wide text-[var(--gold-soft)]">{title}</h2>
          {right}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

/** Uiverse-style animated-gradient card, used for themed quest rows & sections. */
export function ThemeCard({
  theme, pop = false, children, className = "", onClick, title,
}: {
  theme: "gold" | "violet" | "green" | "blue" | "gray" | "rose" | "teal";
  pop?: boolean;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <section
      title={title}
      onClick={onClick}
      className={`theme-card theme-${theme} ${pop ? "theme-pop" : ""} ${className}`}
      style={onClick ? { cursor: "pointer" } : undefined}
    >
      <div className="theme-card-body">{children}</div>
    </section>
  );
}

export function Chip({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "gold" | "danger" | "good" }) {
  const style =
    tone === "gold" ? { borderColor: "rgba(217,164,65,0.45)", color: "#f0cd82" }
      : tone === "danger" ? { borderColor: "rgba(239,91,107,0.45)", color: "#ff9aa5" }
        : tone === "good" ? { borderColor: "rgba(74,222,128,0.4)", color: "#86efac" }
          : undefined;
  return <span className="chip" style={style}>{children}</span>;
}

export function Hint({ content, children, className = "" }: { content: ReactNode; children: ReactNode; className?: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);

  const show = (e: React.MouseEvent | React.FocusEvent) => {
    const target = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = Math.min(window.innerWidth - 320, Math.max(8, target.left));
    const y = target.bottom + 240 > window.innerHeight ? Math.max(8, target.top - 250) : target.bottom + 8;
    setPos({ x, y });
  };

  return (
    <span
      ref={ref}
      className={className}
      tabIndex={0}
      onMouseEnter={show}
      onFocus={show}
      onMouseLeave={() => setPos(null)}
      onBlur={() => setPos(null)}
      onClick={(e) => (pos ? setPos(null) : show(e))}
    >
      {children}
      {/*
        The tooltip is portaled to <body> so it escapes any ancestor with a
        transform / backdrop-filter (every .panel has one), which would
        otherwise become the containing block for `position: fixed` and throw
        the viewport-based coordinates off, hiding the tooltip entirely.
      */}
      {pos &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="tooltip animate-rise" style={{ left: pos.x, top: pos.y }}>
            <span className="panel panel-gold block p-3 text-xs leading-relaxed">{content}</span>
          </div>,
          document.body,
        )}
    </span>
  );
}

export function RarityText({ rarity, children }: { rarity: Rarity | string; children: ReactNode }) {
  return <span className={`rarity-${rarity}`}>{children}</span>;
}

export function StatLine({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  const row = (
    <div className="flex items-center justify-between gap-3 py-[3px] text-[0.8rem]">
      <span className="text-[var(--ink-dim)]">{label}</span>
      <span className="mono font-semibold text-[var(--ink)]">{value}</span>
    </div>
  );
  return hint ? <Hint content={hint}>{row}</Hint> : row;
}

export function EquipTooltip({ owned, compareWith }: { owned: OwnedEquipment; compareWith?: OwnedEquipment }) {
  const def = EQUIP_MAP[owned.defId];
  if (!def) return <span>Unknown item</span>;
  const { stats, attrs } = equipStats(owned);
  const cmp = compareWith ? equipStats(compareWith) : null;
  const slotLabel = SLOTS.find((s) => s.id === def.slot)?.label ?? def.slot;

  return (
    <span className="block space-y-1.5">
      <span className="block font-display text-sm">
        <RarityText rarity={def.rarity}>{def.name}</RarityText>
        {owned.enhance > 0 && <span className="text-[var(--gold)]"> +{owned.enhance}</span>}
      </span>
      <span className="block text-[0.7rem] uppercase tracking-wider text-[var(--ink-faint)]">
        {RARITY_META[def.rarity].label} {slotLabel} · Tier {def.tier} · Requires Lv {def.levelReq}
      </span>
      <span className="block gold-rule my-1" />
      {(Object.entries(stats) as [keyof StatBlock, number][]).map(([k, v]) => {
        const other = cmp?.stats[k] ?? 0;
        const diff = v - other;
        return (
          <span key={k} className="flex justify-between gap-4">
            <span className="text-[var(--ink-dim)]">{STAT_LABEL[k]}</span>
            <span className="mono">
              +{fmtStat(k, v)}
              {cmp && diff !== 0 && (
                <span className={diff > 0 ? "text-emerald-400" : "text-rose-400"}>
                  {" "}({diff > 0 ? "+" : ""}{PERCENT_STATS.has(k) ? fmtStat(k, diff) : fmt(diff)})
                </span>
              )}
            </span>
          </span>
        );
      })}
      {Object.keys(attrs).length > 0 && (
        <>
          <span className="block gold-rule my-1" />
          {(Object.entries(attrs) as [AttrKey, number][]).map(([k, v]) => (
            <span key={k} className="flex justify-between gap-4">
              <span className="text-[var(--ink-dim)]">{ATTR_LABEL[k]}</span>
              <span className="mono text-[var(--teal)]">+{v}</span>
            </span>
          ))}
        </>
      )}
      {def.effect && (
        <>
          <span className="block gold-rule my-1" />
          <span className="block text-[var(--gold-soft)]">✦ {def.effect.text}</span>
        </>
      )}
      <span className="block gold-rule my-1" />
      <span className="block italic text-[var(--ink-faint)]">{def.flavor}</span>
      <span className="block text-[var(--ink-faint)]">Value: {fmt(Math.round(def.value * (1 + owned.enhance * 0.35)))} gold</span>
    </span>
  );
}

export function ItemTooltip({ id, qty }: { id: string; qty?: number }) {
  const item = ITEM_MAP[id];
  if (!item) return <span>{id}</span>;
  return (
    <span className="block space-y-1">
      <span className="block font-display text-sm">
        <RarityText rarity={item.rarity}>{item.name}</RarityText>
      </span>
      <span className="block text-[0.7rem] uppercase tracking-wider text-[var(--ink-faint)]">
        {item.category} · {RARITY_META[item.rarity].label}
      </span>
      <span className="block gold-rule my-1" />
      <span className="block text-[var(--ink-dim)]">{item.description}</span>
      {qty !== undefined && <span className="block text-[var(--ink-faint)]">Held: {qty}</span>}
      <span className="block text-[var(--ink-faint)]">Sells for {fmt(Math.max(1, Math.round(item.value * 0.55)))} gold</span>
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-[var(--ink-faint)]">{children}</p>;
}

export function Toast({ title, body, tone, onClose }: { title: string; body: string; tone: string; onClose: () => void }) {
  const accent =
    tone === "level" ? "#f0cd82" : tone === "loot" ? "#fbbf24" : tone === "quest" ? "#49a7f5"
      : tone === "achievement" ? "#35d0c0" : tone === "boss" ? "#c084fc" : tone === "danger" ? "#ef5b6b" : "#7c5cff";
  return (
    <button
      onClick={onClose}
      className="panel animate-rise w-full max-w-sm p-3 text-left"
      style={{ borderColor: `${accent}55`, boxShadow: `0 0 24px ${accent}22` }}
    >
      <div className="font-display text-xs uppercase tracking-[0.18em]" style={{ color: accent }}>{title}</div>
      <div className="mt-1 text-[0.82rem] text-[var(--ink)]">{body}</div>
    </button>
  );
}
