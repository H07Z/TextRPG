"use client";

import { useEffect, useRef, useState } from "react";
import { MONSTER_MAP } from "@/data/monsters";
import { SKILL_MAP } from "@/data/skills";
import { ITEM_MAP } from "@/data/items";
import { DIFFICULTY_MOD, DUNGEON_MAP } from "@/data/regions";
import { computeStats, fmt } from "@/game/formulas";
import { playerAct, endCombat, continueDungeon } from "@/game/combat";
import { startRift } from "@/game/engine";
import { store } from "@/game/store";
import type { GameState } from "@/game/types";
import { Bar, Chip, Empty, Panel, RarityText } from "../ui";

export default function CombatPanel({ state }: { state: GameState }) {
  const c = state.combat;
  const logRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"actions" | "skills" | "items">("actions");

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [c?.log.length]);

  if (!c) {
    return (
      <Panel title="Combat">
        <Empty>You are not fighting anything. Head to the World tab and explore, or enter a dungeon.</Empty>
      </Panel>
    );
  }

  const stats = computeStats(state).total;
  const monster = MONSTER_MAP[c.monsterId];
  const hpPct = Math.round((c.enemyHp / c.enemyMaxHp) * 100);
  const isBoss = c.rank === "boss" || c.rank === "world";
  const finished = !c.active;
  const skills = Object.entries(state.skills)
    .map(([id, lvl]) => ({ skill: SKILL_MAP[id], lvl }))
    .filter((s) => s.skill?.type === "active");
  const consumables = state.inventory.filter((i) => ITEM_MAP[i.id]?.use);

  const act = (fn: (s: GameState) => void) => store.act(fn);

  return (
    <div className="space-y-4">
      <Panel gold={isBoss} className={isBoss ? "pulse-gold" : ""}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl text-[var(--ink)]">{c.monsterName}</h2>
              {c.rank !== "normal" && <Chip tone={isBoss ? "gold" : "danger"}>{c.rank}</Chip>}
              <Chip>{c.enemyElement}</Chip>
            </div>
            <p className="mt-0.5 text-[0.72rem] text-[var(--ink-faint)]">
              Level {c.enemyLevel} · {monster?.family} · Turn {c.turn}
              {c.dungeon && ` · ${DUNGEON_MAP[c.dungeon.id]?.name} ${DIFFICULTY_MOD[c.dungeon.difficulty].label} — encounter ${c.dungeon.index + 1}/${c.dungeon.total}`}
              {c.rift && ` · Everdark Rift fold ${c.rift.wave}`}
            </p>
          </div>
          <div className="text-right">
            <div className="mono text-lg text-[var(--ink)]">{fmt(c.enemyHp)} <span className="text-[var(--ink-faint)]">/ {fmt(c.enemyMaxHp)}</span></div>
            <div className="text-[0.7rem] text-[var(--ink-faint)]">{hpPct}% remaining</div>
          </div>
        </div>
        <Bar value={c.enemyHp} max={c.enemyMaxHp} kind="enemy" className="mt-2" height={14} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {c.enemyShield > 0 && <Chip tone="gold">Shield {fmt(c.enemyShield)}</Chip>}
          {c.phaseIndex > 0 && <Chip tone="gold">Phase {c.phaseIndex + 1}</Chip>}
          {c.enemyStatuses.map((s) => (
            <Chip key={s.id} tone={s.kind === "buff" ? "danger" : "good"}>{s.name} {s.turns}</Chip>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Panel title="Combat Log" className="order-2 lg:order-1">
          <div ref={logRef} className="scroll-area mono max-h-[320px] space-y-1 pr-1 text-[0.78rem] leading-relaxed">
            {c.log.map((line, i) => (
              <div key={i} className={`combat-line-${line.kind}`}>{line.text}</div>
            ))}
          </div>
        </Panel>

        <div className="order-1 space-y-4 lg:order-2">
          <Panel title="You">
            <div className="space-y-2">
              <div className="flex justify-between text-[0.75rem]"><span className="text-[var(--ink-dim)]">HP</span><span className="mono">{fmt(state.character.hp)} / {fmt(stats.hp)}</span></div>
              <Bar value={state.character.hp} max={stats.hp} kind="hp" />
              <div className="flex justify-between text-[0.75rem]"><span className="text-[var(--ink-dim)]">MP</span><span className="mono">{fmt(state.character.mp)} / {fmt(stats.mp)}</span></div>
              <Bar value={state.character.mp} max={stats.mp} kind="mp" />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {c.playerShield > 0 && <Chip tone="gold">Shield {fmt(c.playerShield)}</Chip>}
                {c.playerStatuses.map((s) => (
                  <Chip key={s.id} tone={s.kind === "buff" ? "good" : "danger"}>{s.name} {s.turns}</Chip>
                ))}
                {state.character.classId === "stormbinder" && (c.cooldowns._static ?? 0) > 0 && (
                  <Chip tone="gold">Static {c.cooldowns._static}/3</Chip>
                )}
              </div>
            </div>
          </Panel>

          {finished ? (
            <Panel title={c.result === "victory" ? "Victory" : c.result === "fled" ? "Escaped" : "Defeat"} gold={c.result === "victory"}>
              {c.result === "victory" && c.rewards && (
                <div className="space-y-1.5 text-[0.8rem]">
                  <div className="flex justify-between"><span className="text-[var(--ink-dim)]">Experience</span><span className="mono text-[var(--gold-soft)]">+{fmt(c.rewards.exp)}</span></div>
                  <div className="flex justify-between"><span className="text-[var(--ink-dim)]">Gold</span><span className="mono text-[var(--gold-soft)]">+{fmt(c.rewards.gold)}</span></div>
                  {c.rewards.tokens > 0 && <div className="flex justify-between"><span className="text-[var(--ink-dim)]">Boss Seals</span><span className="mono">+{c.rewards.tokens}</span></div>}
                  {c.rewards.levelUps.length > 0 && <div className="text-[var(--gold)]">Level up → {c.rewards.levelUps.join(", ")}</div>}
                  {(c.rewards.items.length > 0 || c.rewards.equipment.length > 0) && <div className="gold-rule my-2" />}
                  {c.rewards.items.map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <RarityText rarity={i.rarity}>{i.name}</RarityText><span className="mono">×{i.qty}</span>
                    </div>
                  ))}
                  {c.rewards.equipment.map((e) => (
                    <div key={e.uid}><RarityText rarity={e.rarity}>{e.name}</RarityText></div>
                  ))}
                  {c.rewards.items.length === 0 && c.rewards.equipment.length === 0 && (
                    <p className="text-[var(--ink-faint)]">No loot dropped.</p>
                  )}
                </div>
              )}
              {c.result === "defeat" && (
                <p className="text-[0.85rem] text-[var(--ink-dim)]">
                  You wake at the nearest camp, lighter of purse and heavier of lesson. Rest, re-equip and try again.
                </p>
              )}
              {c.result === "fled" && <p className="text-[0.85rem] text-[var(--ink-dim)]">You disengage cleanly. No rewards, no wounds worth mentioning.</p>}

              <div className="mt-3 flex flex-col gap-2">
                {c.dungeon && c.result === "victory" && c.dungeon.index + 1 < c.dungeon.queue.length && (
                  <button className="btn btn-gold" onClick={() => act((s) => { continueDungeon(s); })}>
                    NEXT ENCOUNTER ({c.dungeon.index + 2}/{c.dungeon.total})
                  </button>
                )}
                {c.rift && c.result === "victory" && (
                  <button className="btn btn-gold" onClick={() => act((s) => { startRift(s, (c.rift?.wave ?? 1) + 1); })}>
                    DESCEND TO FOLD {(c.rift.wave ?? 1) + 1}
                  </button>
                )}
                <button className="btn" onClick={() => act((s) => endCombat(s))}>RETURN</button>
              </div>
            </Panel>
          ) : (
            <Panel title="Actions">
              <div className="mb-2 flex gap-1">
                {(["actions", "skills", "items"] as const).map((t) => (
                  <button key={t} className={`btn btn-sm flex-1 ${tab === t ? "btn-gold" : ""}`} onClick={() => setTab(t)}>
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>

              {tab === "actions" && (
                <div className="grid grid-cols-2 gap-2">
                  <button className="btn btn-gold col-span-2" onClick={() => act((s) => playerAct(s, { type: "attack" }))}>⚔ ATTACK</button>
                  <button className="btn" onClick={() => act((s) => playerAct(s, { type: "defend" }))}>🛡 DEFEND</button>
                  <button className="btn" onClick={() => act((s) => playerAct(s, { type: "flee" }))}>💨 ESCAPE</button>
                </div>
              )}

              {tab === "skills" && (
                <div className="scroll-area max-h-[240px] space-y-1.5 pr-1">
                  {skills.length === 0 && <Empty>No active skills learned.</Empty>}
                  {skills.map(({ skill, lvl }) => {
                    const cd = c.cooldowns[skill.id] ?? 0;
                    const cost = skill.mpCost + skill.mpPerLevel * (lvl - 1);
                    const disabled = cd > 0 || state.character.mp < cost;
                    return (
                      <button
                        key={skill.id}
                        disabled={disabled}
                        onClick={() => act((s) => playerAct(s, { type: "skill", id: skill.id }))}
                        className="slot-card w-full px-2.5 py-2 text-left disabled:opacity-40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[0.82rem] font-semibold text-[var(--ink)]">{skill.name} <span className="text-[var(--ink-faint)]">Lv{lvl}</span></span>
                          <span className="mono text-[0.7rem] text-[var(--ink-dim)]">{cd > 0 ? `CD ${cd}` : `${cost} MP`}</span>
                        </div>
                        <p className="text-[0.7rem] text-[var(--ink-faint)]">{skill.description}</p>
                      </button>
                    );
                  })}
                </div>
              )}

              {tab === "items" && (
                <div className="scroll-area max-h-[240px] space-y-1.5 pr-1">
                  {consumables.length === 0 && <Empty>No usable items.</Empty>}
                  {consumables.map((i) => (
                    <button
                      key={i.id}
                      onClick={() => act((s) => playerAct(s, { type: "item", id: i.id }))}
                      className="slot-card flex w-full items-center justify-between px-2.5 py-2 text-left"
                    >
                      <span className="text-[0.8rem]">{ITEM_MAP[i.id].name}</span>
                      <span className="mono text-[0.72rem] text-[var(--ink-faint)]">×{i.qty}</span>
                    </button>
                  ))}
                </div>
              )}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
