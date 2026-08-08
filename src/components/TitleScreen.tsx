"use client";

import { useState } from "react";
import { CLASSES } from "@/data/classes";
import { SKILL_MAP } from "@/data/skills";
import { EQUIP_MAP } from "@/data/equipment";
import { ATTR_LABEL } from "@/game/formulas";
import { store } from "@/game/store";
import type { AttrKey, ClassId } from "@/game/types";
import { Chip, Panel } from "./ui";

export default function TitleScreen({ hasSave, onLoad }: { hasSave: boolean; onLoad: () => void }) {
  const [screen, setScreen] = useState<"title" | "create">("title");
  const [name, setName] = useState("");
  const [classId, setClassId] = useState<ClassId>("ironsworn");
  const selected = CLASSES.find((c) => c.id === classId)!;

  if (screen === "title") {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl text-center">
          <div className="gold-rule mb-8" />
          <p className="mono text-[0.7rem] uppercase tracking-[0.5em] text-[var(--ink-faint)]">The Verge Chronicles</p>
          <h1 className="font-display title-glow mt-3 text-5xl font-bold text-[var(--gold-soft)] sm:text-7xl">Texting Now</h1>
          <p className="mono mt-4 text-[0.72rem] uppercase tracking-[0.35em] text-[var(--ink-dim)]">A Text-Based MMORPG</p>
          <p className="font-display mx-auto mt-6 max-w-md text-[0.95rem] italic leading-relaxed text-[var(--ink-dim)]">
            &ldquo;The map ends in a margin, not a coastline. Something is eating the paper.&rdquo;
          </p>
          <div className="gold-rule mt-8" />

          <div className="mx-auto mt-10 flex w-full max-w-xs flex-col gap-3">
            <button className="btn btn-gold btn-lg pulse-gold" onClick={() => setScreen("create")}>NEW ADVENTURE</button>
            <button className="btn btn-lg" disabled={!hasSave} onClick={onLoad}>
              {hasSave ? "LOAD ADVENTURE" : "NO SAVED ADVENTURE"}
            </button>
          </div>

          <div className="mx-auto mt-12 grid max-w-lg grid-cols-2 gap-3 text-left sm:grid-cols-4">
            {[
              ["10", "Regions"],
              ["8", "Disciplines"],
              ["80+", "Monsters"],
              ["11", "Wardens"],
              ["600+", "Equipment"],
              ["56", "Skills"],
              ["70+", "Quests"],
              ["43", "Achievements"],
            ].map(([n, l]) => (
              <div key={l} className="panel-inset px-3 py-2">
                <div className="font-display text-lg text-[var(--gold-soft)]">{n}</div>
                <div className="text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">{l}</div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[0.7rem] text-[var(--ink-faint)]">
            Progress saves to this browser and syncs to the world server. Original setting, characters and lore.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8">
      <header className="mb-6 text-center">
        <h1 className="font-display text-3xl text-[var(--gold-soft)]">Create Your Character</h1>
        <p className="mt-1 text-sm text-[var(--ink-dim)]">Eight disciplines walk the Verge. They do not play alike.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Panel title="Choose a Discipline">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {CLASSES.map((c) => {
              const active = c.id === classId;
              return (
                <button
                  key={c.id}
                  onClick={() => setClassId(c.id)}
                  className={`slot-card p-3 text-left ${active ? "panel-gold" : ""}`}
                  style={active ? { borderColor: "var(--edge-strong)" } : undefined}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[0.98rem] text-[var(--ink)]">{c.name}</span>
                    <span className="text-[0.62rem] uppercase tracking-wider text-[var(--ink-faint)]">{c.role}</span>
                  </div>
                  <p className="mt-1 text-[0.75rem] italic text-[var(--gold-soft)]">{c.tagline}</p>
                  <p className="mt-1.5 text-[0.75rem] leading-snug text-[var(--ink-dim)]">{c.playstyle}</p>
                </button>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title={selected.name} gold>
            <p className="text-[0.8rem] italic leading-relaxed text-[var(--ink-dim)]">{selected.lore}</p>
            <div className="gold-rule my-3" />
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(selected.base) as AttrKey[]).map((k) => (
                <div key={k} className="panel-inset px-2 py-1.5 text-center">
                  <div className="text-[0.6rem] uppercase tracking-wider text-[var(--ink-faint)]">{ATTR_LABEL[k].slice(0, 3)}</div>
                  <div className="mono text-sm text-[var(--ink)]">{selected.base[k]}</div>
                  <div className="text-[0.6rem] text-[var(--teal)]">+{selected.growth[k].toFixed(1)}/lv</div>
                </div>
              ))}
            </div>
            <div className="gold-rule my-3" />
            <div className="text-[0.78rem]">
              <div className="text-[var(--gold-soft)]">Passive — {selected.passive.name}</div>
              <p className="mt-1 text-[var(--ink-dim)]">{selected.passive.description}</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {selected.startingSkills.map((s) => (
                <Chip key={s} tone="gold">{SKILL_MAP[s]?.name ?? s}</Chip>
              ))}
              {Object.values(selected.startingGear).map((g) => (
                <Chip key={g}>{EQUIP_MAP[g]?.name ?? g}</Chip>
              ))}
            </div>
          </Panel>

          <Panel title="Name Your Adventurer">
            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 18))}
              placeholder="Enter a name…"
              aria-label="Character name"
              className="panel-inset w-full px-3 py-2.5 text-[0.95rem] text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
            />
            <div className="mt-3 flex gap-2">
              <button className="btn flex-1" onClick={() => setScreen("title")}>Back</button>
              <button
                className="btn btn-gold flex-[2]"
                disabled={name.trim().length < 2}
                onClick={() => store.newGame(name, classId)}
              >
                CREATE CHARACTER
              </button>
            </div>
            {name.trim().length < 2 && <p className="mt-2 text-[0.7rem] text-[var(--ink-faint)]">Names need at least two characters.</p>}
          </Panel>
        </div>
      </div>
    </main>
  );
}
