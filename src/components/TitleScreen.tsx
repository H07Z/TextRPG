"use client";

import { useState } from "react";
import { CLASSES } from "@/data/classes";
import { SKILL_MAP } from "@/data/skills";
import { EQUIP_MAP } from "@/data/equipment";
import {
  AVATARS, CLASS_DEFAULT_APPEARANCE, avatarArt, describeAppearance, randomAppearance,
} from "@/data/appearance";
import { ATTR_LABEL } from "@/game/formulas";
import { STARTING_ATTRIBUTE_POINTS } from "@/game/state";
import { store } from "@/game/store";
import type { Appearance, AttrKey, Attributes, ClassId } from "@/game/types";
import { AvatarFrame } from "./Ascii";
import { Chip, Panel, ThemeCard } from "./ui";

type Step = "class" | "name" | "attributes" | "confirm";

const STEPS: { id: Step; label: string }[] = [
  { id: "class", label: "Class & Avatar" },
  { id: "name", label: "Name" },
  { id: "attributes", label: "Attributes" },
  { id: "confirm", label: "Confirm" },
];

const EMPTY_ALLOC: Attributes = { str: 0, dex: 0, int: 0, vit: 0, wis: 0, luk: 0 };

export default function TitleScreen({ hasSave, onLoad }: { hasSave: boolean; onLoad: () => void }) {
  const [screen, setScreen] = useState<"title" | "create">("title");
  const [step, setStep] = useState<Step>("class");
  const [name, setName] = useState("");
  const [classId, setClassId] = useState<ClassId>("ironsworn");
  const [appearance, setAppearance] = useState<Appearance>(CLASS_DEFAULT_APPEARANCE.ironsworn);
  const [alloc, setAlloc] = useState<Attributes>({ ...EMPTY_ALLOC });

  const selected = CLASSES.find((c) => c.id === classId)!;
  const spent = (Object.values(alloc) as number[]).reduce((a, b) => a + b, 0);
  const remaining = STARTING_ATTRIBUTE_POINTS - spent;
  const stepIndex = STEPS.findIndex((s) => s.id === step);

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
            {[["10", "Regions"], ["8", "Disciplines"], ["90", "Monsters"], ["11", "Wardens"],
              ["90+", "Equipment"], ["56", "Skills"], ["94", "Quests"], ["43", "Achievements"]].map(([n, l]) => (
              <div key={l} className="panel-inset px-3 py-2">
                <div className="font-display text-lg text-[var(--gold-soft)]">{n}</div>
                <div className="text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  const canAdvance = step === "name" ? name.trim().length >= 2 : true;
  const goNext = () => { const n = STEPS[stepIndex + 1]; if (n) setStep(n.id); };
  const goBack = () => { if (stepIndex === 0) { setScreen("title"); return; } setStep(STEPS[stepIndex - 1].id); };

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8">
      <header className="mb-5 text-center">
        <div className="gold-rule mb-4" />
        <h1 className="font-display title-glow text-3xl text-[var(--gold-soft)]">Create Your Character</h1>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => i <= stepIndex && setStep(s.id)}
              disabled={i > stepIndex}
              className="chip"
              style={{
                borderColor: i === stepIndex ? "var(--gold)" : i < stepIndex ? "rgba(74,222,128,.45)" : undefined,
                color: i === stepIndex ? "var(--gold-soft)" : i < stepIndex ? "#86efac" : undefined,
                cursor: i <= stepIndex ? "pointer" : "not-allowed",
              }}
            >
              {i + 1}. {s.label}{i < stepIndex ? " ✓" : ""}
            </button>
          ))}
        </div>
        <div className="gold-rule mt-4" />
      </header>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        {/* Live preview — identical AvatarFrame used in-game on the Character sheet */}
        <Panel className="h-fit lg:sticky lg:top-4" theme="gold">
          <AvatarFrame appearance={appearance} />

          <div className="gold-rule my-3" />

          <div className="space-y-1 text-center">
            <div className="font-display text-xl text-[var(--ink)]">{name.trim() || "Unnamed"}</div>
            <div className="text-[0.78rem] italic text-[var(--gold-soft)]">{selected.name} • {selected.archetype}</div>
            <div className="text-[0.66rem] text-[var(--ink-faint)]">Avatar: {describeAppearance(appearance)}</div>
          </div>
        </Panel>

        <div className="space-y-4">
          {step === "class" && (
            <Panel
              title="Choose Discipline & Character Avatar"
              theme="gold"
              right={<button className="btn btn-sm" onClick={() => { setAppearance(randomAppearance()); }}>🎲 RANDOMIZE AVATAR</button>}
            >
              <p className="mb-3 text-[0.8rem] text-[var(--ink-dim)]">
                Select your class discipline. Each class comes with a matched character avatar, or you can pick any other clean full-body avatar below.
              </p>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {CLASSES.map((c) => {
                  const active = c.id === classId;
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setClassId(c.id);
                        setAppearance(CLASS_DEFAULT_APPEARANCE[c.id]);
                      }}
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

              <div className="panel-inset mt-4 p-3">
                <div className="font-display mb-2 text-[0.85rem] text-[var(--gold-soft)]">Available Character Avatars (40×20 clean NPCs style)</div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {AVATARS.map((av) => {
                    const active = appearance.avatarId === av.id;
                    const art = avatarArt(av.id);
                    return (
                      <button
                        key={av.id}
                        onClick={() => setAppearance({ avatarId: av.id })}
                        className={`slot-card p-2 text-center ${active ? "panel-gold" : ""}`}
                        style={active ? { borderColor: "var(--edge-strong)" } : undefined}
                        aria-pressed={active}
                      >
                        <span className="flex h-[7rem] items-center justify-center overflow-hidden">
                          <pre
                            className="mono inline-block text-left leading-none"
                            style={{
                              fontFamily: "'Courier New', Courier, monospace",
                              fontSize: "0.26rem",
                              color: active ? "var(--gold-soft)" : "var(--ink-dim)",
                              textShadow: active ? "0 0 6px rgba(217,164,65,0.3)" : undefined,
                            }}
                          >
                            {art.join("\n")}
                          </pre>
                        </span>
                        <div className={`mt-1 text-[0.68rem] font-semibold ${active ? "text-[var(--gold-soft)]" : "text-[var(--ink-dim)]"}`}>
                          {av.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="panel-inset mt-3 p-3">
                <div className="text-[0.8rem] text-[var(--gold-soft)]">Passive — {selected.passive.name}</div>
                <p className="mt-1 text-[0.78rem] text-[var(--ink-dim)]">{selected.passive.description}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.startingSkills.map((s) => <Chip key={s} tone="gold">{SKILL_MAP[s]?.name ?? s}</Chip>)}
                  {Object.values(selected.startingGear).map((g) => <Chip key={g}>{EQUIP_MAP[g]?.name ?? g}</Chip>)}
                </div>
              </div>
            </Panel>
          )}

          {step === "name" && (
            <Panel title="Name Your Adventurer" theme="blue">
              <input
                value={name}
                autoFocus
                onChange={(e) => setName(e.target.value.slice(0, 18))}
                onKeyDown={(e) => { if (e.key === "Enter" && name.trim().length >= 2) goNext(); }}
                placeholder="Enter a name…"
                aria-label="Character name"
                className="panel-inset w-full px-3 py-3 text-center font-display text-lg text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
              />
              <p className="mt-2 text-center text-[0.72rem] text-[var(--ink-faint)]">
                {name.trim().length < 2 ? "Names need at least two characters." : "The Verge will remember this name. Press Enter to continue."}
              </p>
            </Panel>
          )}

          {step === "attributes" && (
            <Panel title="Starting Attributes" theme="teal" right={<Chip tone={remaining > 0 ? "gold" : "good"}>{remaining} / {STARTING_ATTRIBUTE_POINTS} points</Chip>}>
              <p className="mb-3 text-[0.8rem] text-[var(--ink-dim)]">
                Spend {STARTING_ATTRIBUTE_POINTS} bonus points now, or save them. {selected.name} favours{" "}
                <span className="text-[var(--gold-soft)]">{selected.primary.map((p) => ATTR_LABEL[p]).join(" and ")}</span>.
              </p>
              <div className="space-y-1.5">
                {(Object.keys(alloc) as AttrKey[]).map((k) => {
                  const base = Math.round(selected.base[k]);
                  const isPrimary = selected.primary.includes(k);
                  return (
                    <div key={k} className="flex items-center gap-2">
                      <span className={`w-24 text-[0.8rem] ${isPrimary ? "text-[var(--gold-soft)]" : "text-[var(--ink-dim)]"}`}>{ATTR_LABEL[k]}{isPrimary && " ★"}</span>
                      <span className="mono flex-1 text-[0.85rem] text-[var(--ink)]">{base + alloc[k]}{alloc[k] > 0 && <span className="text-[var(--teal)]"> (+{alloc[k]})</span>}</span>
                      <button className="btn btn-sm" disabled={alloc[k] < 1} onClick={() => setAlloc((a) => ({ ...a, [k]: a[k] - 1 }))} aria-label={`Decrease ${ATTR_LABEL[k]}`}>−</button>
                      <button className="btn btn-sm" disabled={remaining < 1} onClick={() => setAlloc((a) => ({ ...a, [k]: a[k] + 1 }))} aria-label={`Increase ${ATTR_LABEL[k]}`}>+</button>
                    </div>
                  );
                })}
              </div>
              {spent > 0 && <button className="btn btn-sm mt-3" onClick={() => setAlloc({ ...EMPTY_ALLOC })}>RESET POINTS</button>}
            </Panel>
          )}

          {step === "confirm" && (
            <Panel title="Confirm Your Adventurer" theme="gold">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="panel-inset p-3">
                  <div className="text-[0.66rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">Identity</div>
                  <div className="font-display mt-1 text-lg text-[var(--ink)]">{name.trim() || "Unnamed"}</div>
                  <div className="text-[0.78rem] text-[var(--gold-soft)]">{selected.name} — {selected.archetype}</div>
                  <div className="mt-1 text-[0.72rem] text-[var(--ink-faint)]">Avatar: {describeAppearance(appearance)}</div>
                </div>
                <div className="panel-inset p-3">
                  <div className="text-[0.66rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">Attributes</div>
                  <div className="mt-1 grid grid-cols-2 gap-x-3">
                    {(Object.keys(alloc) as AttrKey[]).map((k) => (
                      <div key={k} className="flex justify-between text-[0.75rem]">
                        <span className="text-[var(--ink-dim)]">{ATTR_LABEL[k].slice(0, 3).toUpperCase()}</span>
                        <span className="mono">{Math.round(selected.base[k]) + alloc[k]}{alloc[k] > 0 && <span className="text-[var(--teal)]">+{alloc[k]}</span>}</span>
                      </div>
                    ))}
                  </div>
                  {remaining > 0 && <p className="mt-2 text-[0.7rem] text-[var(--gold-soft)]">{remaining} point(s) saved for later.</p>}
                </div>
              </div>
              <p className="mt-3 text-[0.8rem] italic leading-relaxed text-[var(--ink-dim)]">
                Your journey begins in Eldermere. A strange darkness has appeared beyond the western forest.
              </p>
              <button className="btn btn-gold btn-lg mt-4 w-full pulse-gold" onClick={() => store.newGame(name, classId, appearance, alloc)}>
                BEGIN THE ADVENTURE
              </button>
            </Panel>
          )}

          <div className="flex gap-2">
            <button className="btn flex-1" onClick={goBack}>{stepIndex === 0 ? "← BACK TO TITLE" : `← ${STEPS[stepIndex - 1].label.toUpperCase()}`}</button>
            {step !== "confirm" && <button className="btn btn-gold flex-[2]" disabled={!canAdvance} onClick={goNext}>CONTINUE → {STEPS[stepIndex + 1].label.toUpperCase()}</button>}
          </div>
        </div>
      </div>
    </main>
  );
}
