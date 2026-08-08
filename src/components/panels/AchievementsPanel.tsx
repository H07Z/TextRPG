"use client";

import { useState } from "react";
import { ACHIEVEMENTS, TITLE_MAP } from "@/data/achievements";
import { fmt, fmtStat, STAT_LABEL } from "@/game/formulas";
import { claimAchievement, metricValue } from "@/game/state";
import { store } from "@/game/store";
import type { AchievementDef, GameState, StatBlock } from "@/game/types";
import { Bar, Chip, Panel } from "../ui";

const CATEGORIES = ["all", "combat", "boss", "progression", "exploration", "collection", "equipment", "quest", "hidden"] as const;

export default function AchievementsPanel({ state }: { state: GameState }) {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("all");
  const unlockedCount = Object.values(state.achievements).filter((a) => a.unlocked).length;
  const list = ACHIEVEMENTS.filter((a) => cat === "all" || a.category === cat);

  return (
    <div className="space-y-4">
      <Panel
        title="Achievements"
        gold
        right={<Chip tone="gold">{unlockedCount} / {ACHIEVEMENTS.length} unlocked</Chip>}
      >
        <Bar value={unlockedCount} max={ACHIEVEMENTS.length} kind="xp" height={12} />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button key={c} className={`btn btn-sm ${cat === c ? "btn-gold" : ""}`} onClick={() => setCat(c)}>{c.toUpperCase()}</button>
          ))}
        </div>
      </Panel>

      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {list.map((a) => (
          <AchievementCard key={a.id} a={a} state={state} />
        ))}
      </div>
    </div>
  );
}

function AchievementCard({ a, state }: { a: AchievementDef; state: GameState }) {
  const rec = state.achievements[a.id];
  const value = metricValue(state, a.metric);
  const pct = Math.min(100, (value / a.target) * 100);
  const hiddenLocked = a.hidden && !rec?.unlocked;

  return (
    <div className={`panel p-3 ${rec?.unlocked && !rec.claimed ? "panel-gold pulse-gold" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-[0.95rem] text-[var(--ink)]">{hiddenLocked ? "??? — Hidden" : a.name}</h3>
          <p className="mt-0.5 text-[0.75rem] text-[var(--ink-dim)]">{hiddenLocked ? "Unknown criteria." : a.description}</p>
        </div>
        <Chip tone={rec?.unlocked ? "gold" : "default"}>{a.category}</Chip>
      </div>

      <div className="mt-2">
        <Bar value={Math.min(value, a.target)} max={a.target} kind="xp" height={8} />
        <div className="mono mt-1 flex justify-between text-[0.68rem] text-[var(--ink-faint)]">
          <span>{fmt(Math.min(value, a.target))} / {fmt(a.target)}</span>
          <span>{pct.toFixed(0)}%</span>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[0.7rem]">
        {a.reward.gold ? <Chip tone="gold">{fmt(a.reward.gold)} Gold</Chip> : null}
        {a.reward.exp ? <Chip tone="gold">{fmt(a.reward.exp)} EXP</Chip> : null}
        {a.reward.shards ? <Chip>{a.reward.shards} Shards</Chip> : null}
        {a.reward.title ? <Chip tone="good">Title: {TITLE_MAP[a.reward.title]?.name ?? a.reward.title}</Chip> : null}
        {a.reward.stat ? (
          <Chip tone="good">
            +{fmtStat(a.reward.stat.key as keyof StatBlock, a.reward.stat.amount)} {STAT_LABEL[a.reward.stat.key as keyof StatBlock]}
          </Chip>
        ) : null}
      </div>

      {rec?.unlocked && (
        <button
          className={`btn btn-sm mt-2 w-full ${rec.claimed ? "" : "btn-gold"}`}
          disabled={rec.claimed}
          onClick={() => store.act((s) => claimAchievement(s, a.id))}
        >
          {rec.claimed ? "CLAIMED" : "CLAIM REWARD"}
        </button>
      )}
    </div>
  );
}
