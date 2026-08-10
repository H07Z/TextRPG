"use client";

import { useCallback, useEffect, useState } from "react";
import { store, useGame } from "@/game/store";
import { autoDescendRift, autoHuntStep, claimIdle, explore, AUTO_HUNT_LEVEL, AUTO_DESCEND_LEVEL } from "@/game/engine";
import { endCombat, hasContinuation } from "@/game/combat";
import { combatPower, computeStats, expPercent, expToLevel, fmt } from "@/game/formulas";
import { CLASS_MAP } from "@/data/classes";
import { REGION_MAP } from "@/data/regions";
import { MONSTER_MAP } from "@/data/monsters";
import { QUEST_MAP } from "@/data/quests";
import { TITLE_MAP } from "@/data/achievements";
import type { GameState, LogEntry } from "@/game/types";
import TitleScreen from "@/components/TitleScreen";
import CharacterPanel from "@/components/panels/CharacterPanel";
import InventoryPanel from "@/components/panels/InventoryPanel";
import SkillsPanel from "@/components/panels/SkillsPanel";
import QuestPanel from "@/components/panels/QuestPanel";
import WorldPanel from "@/components/panels/WorldPanel";
import CombatPanel from "@/components/panels/CombatPanel";
import NpcPanel from "@/components/panels/NpcPanel";
import AchievementsPanel from "@/components/panels/AchievementsPanel";
import SettingsPanel from "@/components/panels/SettingsPanel";
import { Bar, Chip, Empty, Panel, ThemeCard, Toast } from "@/components/ui";
import { CharacterPortrait, MonsterPortrait } from "@/components/Ascii";

type Tab = "home" | "character" | "inventory" | "skills" | "quests" | "world" | "combat" | "npc" | "achievements" | "settings";

const NAV: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "Overview", icon: "◈" },
  { id: "character", label: "Character", icon: "☗" },
  { id: "inventory", label: "Inventory", icon: "▤" },
  { id: "skills", label: "Skills", icon: "✧" },
  { id: "quests", label: "Quests", icon: "❖" },
  { id: "world", label: "World & Map", icon: "⛰" },
  { id: "combat", label: "Combat", icon: "⚔" },
  { id: "npc", label: "Town & NPCs", icon: "☖" },
  { id: "achievements", label: "Achievements", icon: "★" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

export default function Page() {
  const { state } = useGame();
  const [tab, setTab] = useState<Tab>("home");

  useEffect(() => {
    store.boot();
  }, []);

  // `boot()` emits, so the store subscription re-renders us once it is ready.
  const booted = store.booted;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const idx = Number(e.key);
      if (idx >= 1 && idx <= NAV.length) setTab(NAV[idx - 1].id);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const t = setInterval(() => store.saveNow(), 30000);
    return () => clearInterval(t);
  }, []);

  if (!booted) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="mono text-sm text-[var(--ink-faint)]">Loading the Verge…</p>
      </main>
    );
  }

  if (!state) {
    return <TitleScreen hasSave={store.hasSave()} onLoad={() => { store.boot(); }} />;
  }

  return <GameShell state={state} tab={tab} setTab={setTab} />;
}

function GameShell({ state, tab, setTab }: { state: GameState; tab: Tab; setTab: (t: Tab) => void }) {
  const stats = computeStats(state);
  const cp = combatPower(state, stats.total);
  const cls = CLASS_MAP[state.character.classId];
  const region = REGION_MAP[state.world.currentRegion];
  const title = state.character.titleId ? TITLE_MAP[state.character.titleId] : null;
  const need = expToLevel(state.character.level);
  const idle = store.idle;

  const questBadge = Object.values(state.quests).filter((q) => q.status === "complete").length;
  const achievementBadge = Object.values(state.achievements).filter((a) => a.unlocked && !a.claimed).length;

  const goCombat = useCallback(() => setTab("combat"), [setTab]);

  // Auto-return to exploration once a fight ends, unless there is a follow-up
  // to choose (next dungeon wave / rift descent). The finished battle is kept
  // in `lastCombat`, so its log stays reviewable on the Combat tab.
  const combatActive = state.combat?.active ?? false;
  const combatResult = state.combat?.result;
  useEffect(() => {
    const c = store.state?.combat;
    if (!c || c.active) return;
    if (hasContinuation(c)) {
      if (c.rift && store.state?.settings.autoHunt && store.state.character.level >= AUTO_DESCEND_LEVEL) {
        store.act((s) => autoDescendRift(s));
        return;
      }
      return; // otherwise the player still presses NEXT / DESCEND
    }
    // Auto-hunted fights show the victory/defeat for a moment before returning,
    // so the portrait doesn't flash from full HP to gone.
    const delay = c.autoHunted ? 1600 : 0;
    const t = setTimeout(() => {
      store.act((s) => endCombat(s));
      if (tab === "combat") setTab("world");
    }, delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combatActive, combatResult]);

  // Auto-hunt: 1-second delay between each action so the player can follow
  // the back-and-forth (attack → enemy counter → skill → defend …).
  useEffect(() => {
    if (!state.settings.autoHunt) return;
    if (state.character.level < AUTO_HUNT_LEVEL) return;
    store.act((s) => autoHuntStep(s));
    const timer = setInterval(() => {
      store.act((s) => autoHuntStep(s));
    }, 1000);
    return () => clearInterval(timer);
  }, [state.settings.autoHunt, state.character.level]);

  return (
    <div className={state.settings.reduceMotion ? "reduce-motion" : ""}>
      {/* toasts */}
      <div className="pointer-events-none fixed right-3 top-3 z-50 flex w-[min(92vw,380px)] flex-col items-end gap-2">
        {store.notifications.map((n) => (
          <div key={n.id} className="pointer-events-auto w-full">
            <Toast title={n.title} body={n.body} tone={n.tone} onClose={() => store.dismissNotification(n.id)} />
          </div>
        ))}
      </div>

      {idle && <IdleModal state={state} />}

      {/* top bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--edge)] bg-[rgba(8,10,16,0.86)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-3 py-2.5 sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="font-display truncate text-[1.05rem] text-[var(--gold-soft)]">{state.character.name}</span>
              <span className="hidden text-[0.68rem] uppercase tracking-wider text-[var(--ink-faint)] sm:inline">
                {title?.name ?? "Untitled"} · Lv {state.character.level} {cls.name}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <Bar value={state.character.exp} max={isFinite(need) ? need : 1} kind="xp" height={6} className="max-w-[240px] flex-1" />
              <span className="mono text-[0.64rem] text-[var(--ink-faint)]">{expPercent(state.character.level, state.character.exp).toFixed(1)}%</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[0.72rem]">
            <Chip tone="gold">◇ {fmt(state.currencies.gold)} Gold</Chip>
            <Chip>✦ {fmt(state.currencies.shards)} Shards</Chip>
            <Chip>◆ {state.currencies.tokens} Seals</Chip>
            <Chip tone="gold">CP {cp.toLocaleString()}</Chip>
            {state.character.level >= AUTO_HUNT_LEVEL ? (
              <button
                className={`btn btn-sm ${state.settings.autoHunt ? "btn-gold" : ""}`}
                onClick={() => store.act((s) => { s.settings.autoHunt = !s.settings.autoHunt; })}
                title="Auto-hunt explores and fights automatically (toggle anytime)"
              >
                ⚡ AUTO HUNT {state.settings.autoHunt ? "ON" : "OFF"}
              </button>
            ) : (
              <span className="chip" title={`Auto-hunt unlocks at level ${AUTO_HUNT_LEVEL}`}>⚡ Lv{AUTO_HUNT_LEVEL}+</span>
            )}
          </div>

          <div className="hidden w-[210px] flex-col gap-1 md:flex">
            <div className="flex justify-between text-[0.64rem] text-[var(--ink-faint)]">
              <span>HP {fmt(state.character.hp)}/{fmt(stats.total.hp)}</span>
              <span>MP {fmt(state.character.mp)}/{fmt(stats.total.mp)}</span>
            </div>
            <Bar value={state.character.hp} max={stats.total.hp} kind="hp" height={6} />
            <Bar value={state.character.mp} max={stats.total.mp} kind="mp" height={6} />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1500px] gap-4 px-3 py-4 sm:px-5">
        {/* sidebar nav */}
        <nav className="sticky top-[86px] hidden h-fit w-[200px] shrink-0 lg:block">
          <div className="panel p-2">
            {NAV.map((n) => (
              <button key={n.id} className={`nav-item ${tab === n.id ? "active" : ""}`} onClick={() => setTab(n.id)}>
                <span className="w-4 text-center opacity-80">{n.icon}</span>
                <span>{n.label}</span>
                {n.id === "quests" && questBadge > 0 && <span className="badge">{questBadge}</span>}
                {n.id === "achievements" && achievementBadge > 0 && <span className="badge">{achievementBadge}</span>}
                {n.id === "combat" && state.combat?.active && <span className="badge">!</span>}
              </button>
            ))}
          </div>
          <div className="panel mt-3 p-3">
            <div className="text-[0.66rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">Current Location</div>
            <div className="font-display mt-1 text-[0.95rem] text-[var(--gold-soft)]">{region.name}</div>
            <div className="text-[0.7rem] text-[var(--ink-dim)]">{region.short} · Lv {region.minLevel}–{region.maxLevel}</div>
          </div>
        </nav>

        <main className="min-w-0 flex-1 pb-28 lg:pb-4">
          {state.settings.autoHunt ? (
            <AutoHuntView state={state} />
          ) : (
            <>
              {tab === "home" && <HomePanel state={state} setTab={setTab} onEnterCombat={goCombat} />}
              {tab === "character" && <CharacterPanel state={state} />}
              {tab === "inventory" && <InventoryPanel state={state} />}
              {tab === "skills" && <SkillsPanel state={state} />}
              {tab === "quests" && <QuestPanel state={state} />}
              {tab === "world" && <WorldPanel state={state} onEnterCombat={goCombat} />}
              {tab === "combat" && <CombatPanel state={state} />}
              {tab === "npc" && <NpcPanel state={state} />}
              {tab === "achievements" && <AchievementsPanel state={state} />}
              {tab === "settings" && <SettingsPanel state={state} />}
              <ActivityLog state={state} />
            </>
          )}
        </main>
      </div>

      {/* mobile nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--edge)] bg-[rgba(8,10,16,0.94)] backdrop-blur-md lg:hidden">
        <div className="scroll-area flex gap-1 overflow-x-auto px-2 py-2">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`flex min-w-[68px] flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[0.62rem] ${
                tab === n.id ? "bg-[rgba(217,164,65,0.16)] text-[var(--gold-soft)]" : "text-[var(--ink-dim)]"
              }`}
            >
              <span className="text-[0.95rem]">{n.icon}</span>
              <span className="uppercase tracking-wide">{n.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

/* Region-themed backgrounds so the auto-hunt scene matches the current map. */
const REGION_THEME: Record<string, { sky: string; ground: string; groundBorder: string; accent: string }> = {
  eldermere:   { sky: "linear-gradient(180deg,#080b14,#0e1424 40%,#151c30 70%,#1a2238)",     ground: "rgba(217,164,65,0.08)",  groundBorder: "rgba(217,164,65,0.08)",  accent: "#d9a441" },
  whisperbark: { sky: "linear-gradient(180deg,#060d08,#0c1a10 40%,#12261a 70%,#1a3024)",     ground: "rgba(74,222,128,0.08)",   groundBorder: "rgba(74,222,128,0.08)",  accent: "#4ade80" },
  cairnfall:   { sky: "linear-gradient(180deg,#0a090e,#141220 40%,#1c1a2e 70%,#24203a)",     ground: "rgba(160,140,200,0.07)",  groundBorder: "rgba(160,140,200,0.08)", accent: "#c4b5fd" },
  skyfang:     { sky: "linear-gradient(180deg,#080c14,#0e1828 40%,#162438 70%,#1e3048)",     ground: "rgba(147,197,253,0.07)",  groundBorder: "rgba(147,197,253,0.08)", accent: "#93c5fd" },
  sunsear:     { sky: "linear-gradient(180deg,#120e06,#221808 40%,#302210 70%,#3a2c14)",     ground: "rgba(251,191,36,0.1)",    groundBorder: "rgba(251,191,36,0.1)",   accent: "#fbbf24" },
  mirebloom:   { sky: "linear-gradient(180deg,#060a06,#0c160c 40%,#142014 70%,#1a2a1a)",     ground: "rgba(34,197,94,0.06)",    groundBorder: "rgba(34,197,94,0.06)",   accent: "#22c55e" },
  rendfields:  { sky: "linear-gradient(180deg,#0a0808,#181210 40%,#241c18 70%,#302420)",     ground: "rgba(239,91,107,0.06)",   groundBorder: "rgba(239,91,107,0.06)",  accent: "#ef5b6b" },
  deepworks:   { sky: "linear-gradient(180deg,#08080c,#101018 40%,#181824 70%,#20202e)",     ground: "rgba(251,113,133,0.06)",  groundBorder: "rgba(251,113,133,0.06)", accent: "#fb7185" },
  cinderclaw:  { sky: "linear-gradient(180deg,#100806,#201008 40%,#30180c 70%,#3a2010)",     ground: "rgba(251,191,36,0.08)",   groundBorder: "rgba(251,191,36,0.06)",  accent: "#f97316" },
  nullspire:   { sky: "linear-gradient(180deg,#04040a,#080814 40%,#0c0c20 70%,#10102a)",     ground: "rgba(124,92,255,0.06)",   groundBorder: "rgba(124,92,255,0.06)",  accent: "#7c5cff" },
};

const DEFAULT_THEME = REGION_THEME.eldermere;

/* ------------------------------------------------------------------ auto-hunt view */
function AutoHuntView({ state }: { state: GameState }) {
  const region = REGION_MAP[state.world.currentRegion];
  const stats = computeStats(state).total;
  const c = state.combat ?? state.lastCombat;
  const monster = c ? MONSTER_MAP[c.monsterId] : null;
  const theme = REGION_THEME[region.id] ?? DEFAULT_THEME;

  return (
    <div className="space-y-4">
      {/* Battle scene — region-themed landscape, player left, monster right, aligned on baseline */}
      <div
        className="relative overflow-hidden rounded-xl"
        style={{
          background: theme.sky,
          border: `1px solid ${theme.accent}22`,
          boxShadow: `inset 0 -40px 60px rgba(0,0,0,0.4), 0 12px 32px rgba(0,0,0,0.5), 0 0 80px -20px ${theme.accent}18`,
        }}
      >
        {/* Horizon line / ground plane — tinted to region */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{
            height: "35%",
            background: `linear-gradient(180deg, transparent, ${theme.ground} 40%, ${theme.ground})`,
            borderTop: `1px solid ${theme.groundBorder}`,
          }}
        />
        {/* Stars / particles */}
        <div className="absolute inset-0 overflow-hidden opacity-30" style={{ background: "radial-gradient(1px 1px at 15% 20%, #fff 50%, transparent), radial-gradient(1px 1px at 45% 12%, #fff 50%, transparent), radial-gradient(1px 1px at 72% 8%, #fff 50%, transparent), radial-gradient(1px 1px at 88% 25%, #fff 50%, transparent), radial-gradient(1px 1px at 30% 5%, #fff 50%, transparent), radial-gradient(1px 1px at 60% 18%, #fff 50%, transparent)" }} />

        <div className="relative z-10 flex items-end justify-between gap-3 px-4 pb-6 pt-6 sm:px-8 md:px-12">
          {/* Player — aligned to bottom */}
          <div className="flex flex-col items-center" style={{ minWidth: "180px" }}>
            <CharacterPortrait appearance={state.character.appearance} scale={0.85} caption={false} />
            <div className="mt-2 w-full max-w-[180px] space-y-1">
              <Bar value={state.character.hp} max={stats.hp} kind="hp" height={6} />
              <Bar value={state.character.mp} max={stats.mp} kind="mp" height={4} />
            </div>
          </div>

          {/* VS divider */}
          <div className="flex flex-col items-center gap-1 pb-8 opacity-70">
            <span className="text-[1.1rem] text-[var(--gold-soft)]">⚡</span>
            <span className="mono text-[0.6rem] uppercase tracking-[0.25em] text-[var(--ink-faint)]">vs</span>
          </div>

          {/* Monster — aligned to same bottom baseline */}
          <div className="flex flex-col items-center" style={{ minWidth: "180px" }}>
            {monster ? (
              <>
                <MonsterPortrait family={monster.family} rank={monster.rank} scale={0.85} />
                <div className="mt-2 w-full max-w-[180px] space-y-1">
                  <Bar value={c?.enemyHp ?? 0} max={c?.enemyMaxHp ?? 1} kind="enemy" height={6} />
                </div>
              </>
            ) : (
              <div className="mono py-8 text-[0.68rem] text-[var(--ink-faint)]">Searching…</div>
            )}
          </div>
        </div>

        {/* Name plates below the scene, inside the card */}
        <div className="relative z-10 flex items-start justify-between gap-3 px-4 pb-4 sm:px-8 md:px-12">
          <div className="text-center" style={{ minWidth: "180px" }}>
            <div className="font-display text-[1.05rem] text-[var(--gold-soft)]">{state.character.name}</div>
            <div className="mono text-[0.58rem] text-[var(--ink-faint)]">HP {fmt(state.character.hp)} / {fmt(stats.hp)}</div>
          </div>
          <div />
          <div className="text-center" style={{ minWidth: "180px" }}>
            <div className="font-display text-[0.95rem] text-[var(--ink)]">{monster?.name ?? "—"}</div>
            {c && <div className="mono text-[0.58rem] text-[var(--ink-faint)]">{fmt(c.enemyHp)} / {fmt(c.enemyMaxHp)}</div>}
          </div>
        </div>
      </div>

      {/* Combat log */}
      {c && (
        <Panel title="Battle Log">
          <div className="scroll-area mono max-h-[180px] space-y-0.5 pr-1 text-[0.75rem] leading-relaxed">
            {c.log.slice(-14).map((l, i) => (
              <div key={i} className={`combat-line-${l.kind}`}>{l.text}</div>
            ))}
          </div>
        </Panel>
      )}

      {/* Status bar */}
      <div className="panel flex flex-wrap items-center justify-center gap-2 px-4 py-3 text-[0.72rem]"
           style={{ borderColor: `${theme.accent}33` }}>
        <Chip tone="gold">⚡ Hunting {region.name}</Chip>
        <Chip>{fmt(state.stats.autoHuntKillCount)} auto kills</Chip>
        <Chip>Lv {state.character.level}</Chip>
        {state.character.level >= AUTO_DESCEND_LEVEL && <Chip tone="good">Auto-descend</Chip>}
        <button className="btn btn-danger btn-sm" onClick={() => store.act((s) => { s.settings.autoHunt = false; })}>⏹ STOP</button>
      </div>

      <ActivityLog state={state} />
    </div>
  );
}

/* ------------------------------------------------------------------ home */
function HomePanel({ state, setTab, onEnterCombat }: { state: GameState; setTab: (t: Tab) => void; onEnterCombat: () => void }) {
  const region = REGION_MAP[state.world.currentRegion];
  const mainQuest = Object.values(state.quests)
    .filter((q) => q.status !== "turnedIn" && QUEST_MAP[q.id]?.type === "main")
    .map((q) => ({ st: q, def: QUEST_MAP[q.id] }))[0];
  const anyQuest = mainQuest ?? Object.values(state.quests)
    .filter((q) => q.status !== "turnedIn")
    .map((q) => ({ st: q, def: QUEST_MAP[q.id] }))[0];
  const tutorial = TUTORIAL.find((t) => !t.done(state));

  return (
    <div className="space-y-4">
      <Panel gold theme="gold" title={`${region.name} — ${region.town ?? "Wilds"}`} right={<Chip tone="gold">Lv {region.minLevel}–{region.maxLevel}</Chip>}>
        <p className="text-[0.88rem] leading-relaxed text-[var(--ink-dim)]">{region.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className="btn btn-gold"
            onClick={() => {
              const loc = region.locations.find((l) => state.world.discoveredLocations.includes(l.id)) ?? region.locations[0];
              const res = store.act((s) => explore(s, loc.id));
              if (res?.kind === "combat") onEnterCombat();
              else setTab("world");
            }}
          >
            ⚔ EXPLORE NEARBY
          </button>
          <button className="btn" onClick={() => setTab("world")}>⛰ WORLD & MAP</button>
          <button className="btn" onClick={() => setTab("npc")}>☖ VISIT TOWN</button>
          <button className="btn" onClick={() => setTab("quests")}>❖ QUEST LOG</button>
        </div>
      </Panel>

      {state.settings.showTutorial && tutorial && (
        <Panel title="Next Step" theme="teal">
          <p className="text-[0.88rem] text-[var(--ink)]">{tutorial.title}</p>
          <p className="mt-1 text-[0.8rem] text-[var(--ink-dim)]">{tutorial.body}</p>
          <button className="btn btn-sm mt-3" onClick={() => setTab(tutorial.tab)}>GO THERE</button>
        </Panel>
      )}

      {state.character.level >= AUTO_HUNT_LEVEL && (
        <Panel
          title="Auto Systems"
          theme={state.settings.autoHunt ? "gold" : "gray"}
          right={
            <div className="flex items-center gap-2">
              {state.settings.autoHunt && <Chip tone="gold">Hunting… {state.stats.autoHuntKillCount} kills</Chip>}
              <button
                className={`btn btn-sm ${state.settings.autoHunt ? "btn-gold" : ""}`}
                onClick={() => store.act((s) => { s.settings.autoHunt = !s.settings.autoHunt; })}
              >
                ⚡ AUTO HUNT {state.settings.autoHunt ? "ON" : "OFF"}
              </button>
            </div>
          }
        >
          <p className="text-[0.82rem] leading-relaxed text-[var(--ink-dim)]">
            Auto-hunt explores your current region and fights automatically. It stops the moment you fall in battle.
            {state.character.level >= AUTO_DESCEND_LEVEL
              ? " Auto-descend is unlocked: while hunting, the Everdark Rift descends fold after fold on its own."
              : ` Auto-descend into the Everdark Rift unlocks at level ${AUTO_DESCEND_LEVEL}.`}
          </p>
        </Panel>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Current Objective" theme={anyQuest?.def?.type === "main" ? "gold" : "blue"}>
          {anyQuest?.def ? (
            <>
              <h3 className="font-display text-[1rem] text-[var(--gold-soft)]">{anyQuest.def.title}</h3>
              <p className="mt-1 text-[0.82rem] italic text-[var(--ink-dim)]">&ldquo;{anyQuest.def.brief}&rdquo;</p>
              <div className="mt-3 space-y-1">
                {anyQuest.def.objectives.map((o, i) => {
                  const p = anyQuest.st.progress[i] ?? 0;
                  const ok = p >= o.count;
                  return (
                    <div key={i} className="flex justify-between text-[0.8rem]">
                      <span className={ok ? "text-[var(--teal)]" : "text-[var(--ink-dim)]"}>{ok ? "☑" : "☐"} {o.label}</span>
                      <span className="mono text-[0.72rem] text-[var(--ink-faint)]">{Math.min(p, o.count)}/{o.count}</span>
                    </div>
                  );
                })}
              </div>
              <button className="btn btn-sm mt-3" onClick={() => setTab("quests")}>OPEN QUEST LOG</button>
            </>
          ) : (
            <Empty>No active quests. Speak to the townsfolk for new contracts.</Empty>
          )}
        </Panel>

        <Panel title="Progression Snapshot">
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Monsters slain", fmt(state.stats.monsterKills)],
              ["Wardens slain", fmt(state.stats.bossKills)],
              ["Quests completed", fmt(state.stats.questsDone)],
              ["Regions unlocked", `${state.world.unlockedRegions.length} / 10`],
              ["Locations found", fmt(state.world.discoveredLocations.length)],
              ["Best Rift fold", fmt(state.world.riftBest)],
              ["Highest enhancement", `+${state.stats.highestEnhance}`],
              ["Legendary finds", fmt(state.stats.legendariesFound)],
            ].map(([label, value]) => (
              <div key={label} className="panel-inset px-3 py-2">
                <div className="text-[0.64rem] uppercase tracking-wider text-[var(--ink-faint)]">{label}</div>
                <div className="mono text-[0.95rem] text-[var(--ink)]">{value}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ activity log */
const CHANNELS: (LogEntry["channel"] | "all")[] = ["all", "combat", "loot", "quest", "system", "equipment", "achievement"];

function ActivityLog({ state }: { state: GameState }) {
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>("all");
  const lines = state.log.filter((l) => channel === "all" || l.channel === channel).slice(0, state.settings.compactLog ? 8 : 26);

  return (
    <Panel
      className="mt-4"
      title="Activity Log"
      right={
        <div className="flex flex-wrap gap-1">
          {CHANNELS.map((c) => (
            <button key={c} className={`btn btn-sm ${channel === c ? "btn-gold" : ""}`} onClick={() => setChannel(c)}>{c.toUpperCase()}</button>
          ))}
        </div>
      }
    >
      <div className="scroll-area max-h-[220px] space-y-0.5">
        {lines.length === 0 && <Empty>Nothing logged yet.</Empty>}
        {lines.map((l, i) => (
          <div key={`${l.t}-${i}`} className={`log-line log-${l.channel}`}>
            <span className="mono mr-2 text-[0.68rem] text-[var(--ink-faint)]">
              {new Date(l.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
            <span className="text-[var(--ink-dim)]">{l.text}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ idle modal */
function IdleModal({ state }: { state: GameState }) {
  const report = store.idle;
  if (!report) return null;
  const hours = Math.floor(report.seconds / 3600);
  const minutes = Math.floor((report.seconds % 3600) / 60);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
      <div className="panel panel-gold w-full max-w-md p-5 text-center">
        <h2 className="font-display text-2xl text-[var(--gold-soft)]">Welcome Back</h2>
        <p className="mt-1 text-[0.8rem] text-[var(--ink-dim)]">
          {state.character.name} kept patrolling for {hours}h {minutes}m at reduced efficiency.
        </p>
        <div className="gold-rule my-4" />
        <div className="space-y-1.5 text-[0.85rem]">
          <div className="flex justify-between"><span className="text-[var(--ink-dim)]">Monsters defeated</span><span className="mono">{fmt(report.kills)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--ink-dim)]">EXP gained</span><span className="mono text-[var(--gold-soft)]">+{fmt(report.exp)}</span></div>
          <div className="flex justify-between"><span className="text-[var(--ink-dim)]">Gold earned</span><span className="mono text-[var(--gold-soft)]">+{fmt(report.gold)}</span></div>
          {report.items.map((i) => (
            <div key={i.id} className="flex justify-between"><span className="text-[var(--ink-dim)]">Materials</span><span className="mono">×{fmt(i.qty)}</span></div>
          ))}
        </div>
        <button
          className="btn btn-gold btn-lg mt-5 w-full"
          onClick={() => {
            store.act((s) => claimIdle(s, report));
            store.clearIdle();
          }}
        >
          CLAIM REWARDS
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ tutorial */
const TUTORIAL: { title: string; body: string; tab: Tab; done: (s: GameState) => boolean }[] = [
  {
    title: "Explore the Reach and fight something.",
    body: "Open World & Map, pick a location and press EXPLORE. Combat is turn-based: attack, use a skill, brace, or run.",
    tab: "world",
    done: (s) => s.stats.monsterKills >= 1,
  },
  {
    title: "Check your character sheet.",
    body: "Your attributes drive every derived statistic. Hover any stat to see exactly where it comes from.",
    tab: "character",
    done: (s) => s.character.level >= 2,
  },
  {
    title: "Equip what you looted.",
    body: "Open Inventory and equip anything better than what you carry. Tooltips compare against your current piece.",
    tab: "inventory",
    done: (s) => Object.values(s.equipped).filter(Boolean).length >= 3,
  },
  {
    title: "Hand in your first quest.",
    body: "Return to Captain Arven in Town & NPCs once your objectives are complete.",
    tab: "npc",
    done: (s) => s.stats.questsDone >= 1,
  },
  {
    title: "Spend a skill point.",
    body: "Every level grants a skill point. Learn a new technique, or pour gold and shards into one you already have.",
    tab: "skills",
    done: (s) => Object.keys(s.skills).length >= 3,
  },
  {
    title: "Enhance a weapon at the forge.",
    body: "Torvald Ashgrim in Eldermere upgrades gear with gold and Gritstone. Early levels never fail.",
    tab: "npc",
    done: (s) => s.stats.enhanceSuccess >= 1,
  },
  {
    title: "Face the region warden.",
    body: "Old Marrowbark guards the western forest. Wardens have phases, enrage timers and unique loot.",
    tab: "world",
    done: (s) => s.stats.bossKills >= 1,
  },
  {
    title: "Take the story onward.",
    body: "Main story quests unlock the next region. Follow the chain to reach the Nullspire.",
    tab: "quests",
    done: (s) => s.world.unlockedRegions.length >= 3,
  },
];
