"use client";

import { useState } from "react";
import { skillsForClass } from "@/data/skills";
import { CLASS_MAP } from "@/data/classes";
import { fmt, fmtStat, STAT_LABEL } from "@/game/formulas";
import { learnSkill, upgradeSkill } from "@/game/engine";
import { store } from "@/game/store";
import type { GameState, StatBlock } from "@/game/types";
import { Chip, Panel } from "../ui";

export default function SkillsPanel({ state }: { state: GameState }) {
  const [msg, setMsg] = useState("");
  const cls = CLASS_MAP[state.character.classId];
  const skills = skillsForClass(state.character.classId);

  return (
    <div className="space-y-4">
      <Panel
        title={`${cls.name} Discipline`}
        gold
        right={
          <div className="flex gap-2">
            <Chip tone="gold">{state.character.skillPoints} skill points</Chip>
            <Chip>{state.currencies.shards} shards</Chip>
          </div>
        }
      >
        <p className="text-[0.85rem] text-[var(--ink-dim)]">
          Learning a skill costs one skill point (earned every level and from major quests). Raising a skill costs gold and
          training shards, which drop from salvaging equipment and completing contracts.
        </p>
        {msg && <p className="panel-inset mt-3 px-3 py-2 text-[0.8rem] text-[var(--gold-soft)]">{msg}</p>}
      </Panel>

      <div className="grid gap-3 lg:grid-cols-2">
        {skills.map((skill) => {
          const lvl = state.skills[skill.id] ?? 0;
          const learned = lvl > 0;
          const locked = state.character.level < skill.levelReq;
          const upGold = Math.round(skill.upgradeGold * Math.pow(1.5, Math.max(0, lvl - 1)));
          const upShards = skill.upgradeShards + Math.floor(lvl / 2);
          const power = skill.effect ? skill.effect.power + skill.effect.powerPerLevel * Math.max(0, lvl - 1) : 0;
          const nextPower = skill.effect ? skill.effect.power + skill.effect.powerPerLevel * lvl : 0;
          const mp = skill.mpCost + skill.mpPerLevel * Math.max(0, lvl - 1);

          return (
            <div key={skill.id} className={`panel p-3.5 ${learned ? "" : "opacity-90"}`} style={locked ? { opacity: 0.55 } : undefined}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-[1rem] text-[var(--ink)]">
                    {skill.name} {learned && <span className="text-[var(--gold)]">Lv {lvl}/{skill.maxLevel}</span>}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap gap-1.5">
                    <Chip tone={skill.type === "active" ? "gold" : "good"}>{skill.type}</Chip>
                    <Chip>Requires Lv {skill.levelReq}</Chip>
                    {skill.type === "active" && <Chip>{mp} MP</Chip>}
                    {skill.type === "active" && <Chip>CD {skill.cooldown}</Chip>}
                  </div>
                </div>
              </div>

              <p className="mt-2 text-[0.8rem] leading-snug text-[var(--ink-dim)]">{skill.description}</p>

              {skill.effect && (
                <div className="mono mt-2 text-[0.74rem] text-[var(--teal)]">
                  Damage {Math.round(power * 100)}%{skill.effect.hits && skill.effect.hits > 1 ? ` × ${skill.effect.hits} hits` : ""}
                  {learned && lvl < skill.maxLevel && <span className="text-[var(--ink-faint)]"> → {Math.round(nextPower * 100)}%</span>}
                  {skill.effect.healPct ? ` · Heals ${Math.round((skill.effect.healPct + (skill.effect.healPerLevel ?? 0) * Math.max(0, lvl - 1)) * 100)}% HP` : ""}
                  {skill.effect.shieldPct ? ` · Shield ${Math.round(skill.effect.shieldPct * 100)}%` : ""}
                  {skill.effect.ignoreDefense ? ` · Ignores ${Math.round(skill.effect.ignoreDefense * 100)}% defense` : ""}
                  {skill.effect.lifestealPct ? ` · Lifesteal ${Math.round(skill.effect.lifestealPct * 100)}%` : ""}
                  {skill.effect.status ? ` · Applies ${skill.effect.status.name}` : ""}
                </div>
              )}

              {skill.passive && (
                <div className="mono mt-2 text-[0.74rem] text-[var(--teal)]">
                  {Object.entries(skill.passive.mods).map(([k, v]) => {
                    const total = (v as number) + (skill.passive!.modsPerLevel[k as keyof StatBlock] ?? 0) * Math.max(0, lvl - 1);
                    return `+${fmtStat(k as keyof StatBlock, learned ? total : (v as number))} ${STAT_LABEL[k as keyof StatBlock]}`;
                  }).join(" · ")}
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                {!learned ? (
                  <button
                    className="btn btn-gold btn-sm"
                    disabled={locked || state.character.skillPoints < 1}
                    onClick={() => { const r = store.act((s) => learnSkill(s, skill.id)); setMsg(r?.message ?? ""); }}
                  >
                    LEARN (1 point)
                  </button>
                ) : lvl < skill.maxLevel ? (
                  <button
                    className="btn btn-sm"
                    disabled={state.currencies.gold < upGold || state.currencies.shards < upShards}
                    onClick={() => { const r = store.act((s) => upgradeSkill(s, skill.id)); setMsg(r?.message ?? ""); }}
                  >
                    UPGRADE — {fmt(upGold)}g + {upShards} shards
                  </button>
                ) : (
                  <Chip tone="gold">Mastered</Chip>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
