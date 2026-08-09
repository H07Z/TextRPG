"use client";

import { useState } from "react";
import { DIFFICULTY_MOD, DUNGEONS, REGIONS, REGION_MAP } from "@/data/regions";
import { MONSTER_MAP } from "@/data/monsters";
import { fmt } from "@/game/formulas";
import { canTravel, explore, regionProgress, resolveEvent, startDungeon, startRift, travel } from "@/game/engine";
import { startCombat } from "@/game/combat";
import { store } from "@/game/store";
import type { DungeonDifficulty, GameState } from "@/game/types";
import { Chip, Empty, Panel } from "../ui";
import { MonsterPortrait } from "../Ascii";

export default function WorldPanel({ state, onEnterCombat }: { state: GameState; onEnterCombat: () => void }) {
  const [message, setMessage] = useState<string>("");
  const region = REGION_MAP[state.world.currentRegion];

  const doExplore = (locId: string) => {
    const result = store.act((s) => explore(s, locId));
    if (!result) return;
    if (result.kind === "combat") {
      setMessage("");
      onEnterCombat();
    } else if (result.kind === "event") {
      setMessage("");
    } else if ("text" in result) {
      setMessage(result.text);
    }
  };

  const ev = state.pendingEvent;

  return (
    <div className="space-y-4">
      {ev && (
        <Panel title={ev.title} gold theme="rose">
          <p className="text-[0.88rem] italic leading-relaxed text-[var(--ink-dim)]">{ev.text}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ev.choices.map((ch) => (
              <button
                key={ch.id}
                className="btn"
                onClick={() => {
                  const res = store.act((s) => resolveEvent(s, ch.id));
                  setMessage(res ?? "");
                  if (store.state?.combat?.active) onEnterCombat();
                }}
              >
                {ch.label}
              </button>
            ))}
          </div>
        </Panel>
      )}

      <Panel
        title={region.name}
        gold
        theme="gold"
        right={<Chip tone="gold">Recommended Lv {region.minLevel}–{region.maxLevel}</Chip>}
      >
        <p className="text-[0.86rem] leading-relaxed text-[var(--ink-dim)]">{region.description}</p>
        <p className="mt-2 text-[0.78rem] italic leading-relaxed text-[var(--ink-faint)]">{region.lore}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Chip>{region.environment}</Chip>
          <Chip tone="good">Explored {regionProgress(state, region.id)}%</Chip>
          <Chip>{region.locations.length} locations</Chip>
          <Chip tone="danger">{region.bosses.length} warden{region.bosses.length > 1 ? "s" : ""}</Chip>
        </div>
        {message && <p className="panel-inset mt-3 px-3 py-2 text-[0.82rem] text-[var(--gold-soft)]">{message}</p>}
      </Panel>

      <Panel title="Available Locations">
        <div className="grid-cards">
          {region.locations.map((loc) => {
            const found = state.world.discoveredLocations.includes(loc.id);
            return (
              <div key={loc.id} className="slot-card flex flex-col p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display text-[0.92rem] text-[var(--ink)]">{loc.name}</span>
                  <Chip>{loc.kind}</Chip>
                </div>
                <p className="mt-1 flex-1 text-[0.75rem] leading-snug text-[var(--ink-dim)]">{loc.description}</p>
                <div className="mt-2 text-[0.68rem] text-[var(--ink-faint)]">
                  {loc.monsters.slice(0, 3).map((m) => MONSTER_MAP[m]?.name).filter(Boolean).join(" · ")}
                  {loc.eliteChance > 0 && ` · ${Math.round(loc.eliteChance * 100)}% elite`}
                </div>
                <button className="btn btn-sm mt-2 w-full" onClick={() => doExplore(loc.id)}>
                  {found ? "EXPLORE" : "SCOUT AHEAD"}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Wardens of the Region" theme="rose">
        <div className="grid-cards">
          {region.bosses.map((bid) => {
            const boss = MONSTER_MAP[bid];
            if (!boss) return null;
            const kills = state.world.bossDefeats[bid] ?? 0;
            const scale = state.bossDefeatScale[bid] ?? 0;
            const scaledHp = Math.round(boss.hp * (1 + scale));
            const under = state.character.level + 6 < boss.level;
            return (
              <div key={bid} className="slot-card p-3">
                <MonsterPortrait family={boss.family} rank={boss.rank} kills={kills} className="mb-2" />
                <div className="font-display text-[0.92rem] text-[var(--gold-soft)]">{boss.name}</div>
                <div className="mt-0.5 text-[0.68rem] uppercase tracking-wider text-[var(--ink-faint)]">
                  Level {boss.level} · {boss.rank} · {fmt(scaledHp)} HP
                  {scale > 0 && <span className="text-[#fda4af]"> (+{Math.round(scale * 100)}% power)</span>}
                </div>
                <p className="mt-1.5 text-[0.75rem] italic leading-snug text-[var(--ink-dim)]">{boss.description}</p>
                {kills > 0 && (
                  <p className="mt-1 text-[0.68rem] text-[#fda4af]">
                    Each kill makes it slightly harder but worth more gold and EXP.
                  </p>
                )}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[0.7rem] text-[var(--ink-faint)]">Defeated ×{kills}</span>
                  <button
                    className={`btn btn-sm ${under ? "" : "btn-gold"}`}
                    onClick={() => {
                      store.act((s) => startCombat(s, bid, { context: "boss" }));
                      onEnterCombat();
                    }}
                  >
                    {under ? "CHALLENGE ANYWAY" : "CHALLENGE"}
                  </button>
                </div>
                {under && <p className="mt-1 text-[0.68rem] text-[var(--danger)]">Far above your level — expect to lose.</p>}
              </div>
            );
          })}
        </div>
      </Panel>

      <DungeonSection state={state} onEnterCombat={onEnterCombat} />
      <MapSection state={state} setMessage={setMessage} />
    </div>
  );
}

function DungeonSection({ state, onEnterCombat }: { state: GameState; onEnterCombat: () => void }) {
  const [msg, setMsg] = useState("");
  const available = DUNGEONS.filter((d) => state.world.unlockedRegions.includes(d.region));

  return (
    <Panel title="Dungeons & The Everdark Rift" right={<Chip tone="gold">Seals {state.currencies.tokens}</Chip>}>
      {msg && <p className="panel-inset mb-3 px-3 py-2 text-[0.8rem] text-[var(--gold-soft)]">{msg}</p>}
      <div className="grid-cards">
        {available.map((d) => {
          const clears = state.world.dungeonClears[d.id] ?? 0;
          return (
            <div key={d.id} className="slot-card p-3">
              <div className="font-display text-[0.92rem] text-[var(--ink)]">{d.name}</div>
              <div className="text-[0.68rem] uppercase tracking-wider text-[var(--ink-faint)]">
                Requires Lv {d.levelReq} · cleared ×{clears}
              </div>
              <p className="mt-1.5 text-[0.75rem] italic text-[var(--ink-dim)]">{d.description}</p>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(["normal", "hard", "nightmare"] as DungeonDifficulty[]).map((diff) => (
                  <button
                    key={diff}
                    className="btn btn-sm"
                    onClick={() => {
                      const res = store.act((s) => startDungeon(s, d.id, diff));
                      if (res?.ok) onEnterCombat();
                      else setMsg(res?.message ?? "");
                    }}
                  >
                    {DIFFICULTY_MOD[diff].label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div className="slot-card p-3" style={{ borderColor: "var(--edge-strong)" }}>
          <div className="font-display text-[0.92rem] text-[var(--gold-soft)]">The Everdark Rift</div>
          <div className="text-[0.68rem] uppercase tracking-wider text-[var(--ink-faint)]">
            Endless · best fold {state.world.riftBest}
          </div>
          <p className="mt-1.5 text-[0.75rem] italic text-[var(--ink-dim)]">
            Each fold is stronger than the last. Nobody has found a floor. Rewards scale forever; so does the risk.
          </p>
          <button
            className="btn btn-gold btn-sm mt-2 w-full"
            onClick={() => {
              store.act((s) => startRift(s, 1));
              onEnterCombat();
            }}
          >
            DESCEND (FOLD 1)
          </button>
        </div>
      </div>
    </Panel>
  );
}

function MapSection({ state, setMessage }: { state: GameState; setMessage: (s: string) => void }) {
  return (
    <Panel title="World Map">
      <div className="space-y-1.5">
        {REGIONS.map((r, i) => {
          const unlocked = state.world.unlockedRegions.includes(r.id);
          const here = state.world.currentRegion === r.id;
          const check = canTravel(state, r.id);
          return (
            <div key={r.id}>
              {i > 0 && <div className="ml-4 h-3 w-px bg-[var(--edge)]" />}
              <div
                className={`slot-card flex flex-wrap items-center gap-3 px-3 py-2.5 ${here ? "panel-gold" : ""}`}
                style={!unlocked ? { opacity: 0.55 } : undefined}
              >
                <span className="mono text-[0.7rem] text-[var(--ink-faint)]">{String(r.order).padStart(2, "0")}</span>
                <div className="min-w-[180px] flex-1">
                  <div className="font-display text-[0.9rem] text-[var(--ink)]">
                    {unlocked ? r.name : "??? — Sealed Region"} {here && <span className="text-[var(--gold)]">— you are here</span>}
                  </div>
                  <div className="text-[0.68rem] text-[var(--ink-faint)]">
                    Lv {r.minLevel}–{r.maxLevel} · {unlocked ? r.short : `Unlocks at level ${r.unlock.level} via the story`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {unlocked && <Chip>{regionProgress(state, r.id)}%</Chip>}
                  <Chip tone="gold">{r.travelCost === 0 ? "Free" : `${fmt(r.travelCost)}g`}</Chip>
                  <button
                    className="btn btn-sm"
                    disabled={!check.ok}
                    onClick={() => {
                      const res = store.act((s) => travel(s, r.id));
                      setMessage(res?.message ?? "");
                    }}
                  >
                    {here ? "CURRENT" : check.ok ? "TRAVEL" : "LOCKED"}
                  </button>
                </div>
              </div>
              {!check.ok && !here && unlocked && (
                <p className="ml-4 mt-1 text-[0.68rem] text-[var(--ink-faint)]">{check.reason}</p>
              )}
            </div>
          );
        })}
      </div>
      {REGIONS.every((r) => state.world.unlockedRegions.includes(r.id)) && (
        <Empty>Every region on the Verge is open to you. The margin is still receding.</Empty>
      )}
    </Panel>
  );
}
