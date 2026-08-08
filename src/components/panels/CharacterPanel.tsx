"use client";

import { CLASS_MAP } from "@/data/classes";
import { TITLE_MAP } from "@/data/achievements";
import { ATTR_LABEL, combatPower, computeStats, expPercent, expToLevel, fmt, fmtStat, STAT_LABEL } from "@/game/formulas";
import { allocateAttribute } from "@/game/engine";
import { store } from "@/game/store";
import type { AttrKey, GameState, StatBlock } from "@/game/types";
import { Bar, Chip, Hint, Panel, StatLine } from "../ui";

const PRIMARY: (keyof StatBlock)[] = ["hp", "mp", "attack", "magicAttack", "defense", "magicDefense", "accuracy", "evasion", "critRate", "critDamage"];
const SECONDARY: (keyof StatBlock)[] = ["attackSpeed", "moveSpeed", "hpRegen", "mpRegen", "damageReduction", "penetration", "resistance", "statusResist"];

export default function CharacterPanel({ state }: { state: GameState }) {
  const cls = CLASS_MAP[state.character.classId];
  const b = computeStats(state);
  const cp = combatPower(state, b.total);
  const title = state.character.titleId ? TITLE_MAP[state.character.titleId] : null;
  const need = expToLevel(state.character.level);

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
      <div className="space-y-4">
        <Panel gold>
          <div className="text-center">
            <div className="mono text-[0.66rem] uppercase tracking-[0.3em] text-[var(--ink-faint)]">{title?.name ?? "Untitled"}</div>
            <h2 className="font-display title-glow mt-1 text-3xl text-[var(--gold-soft)]">{state.character.name}</h2>
            <p className="mt-1 text-[0.82rem] text-[var(--ink-dim)]">Level {state.character.level} {cls.name} · {cls.archetype}</p>
            <div className="gold-rule my-3" />
            <div className="mono text-[0.66rem] uppercase tracking-[0.3em] text-[var(--ink-faint)]">Combat Power</div>
            <div className="font-display text-4xl text-[var(--ink)]">{cp.toLocaleString()}</div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-[0.74rem]"><span className="text-[var(--ink-dim)]">HP</span><span className="mono">{fmt(state.character.hp)} / {fmt(b.total.hp)}</span></div>
            <Bar value={state.character.hp} max={b.total.hp} kind="hp" />
            <div className="flex justify-between text-[0.74rem]"><span className="text-[var(--ink-dim)]">MP</span><span className="mono">{fmt(state.character.mp)} / {fmt(b.total.mp)}</span></div>
            <Bar value={state.character.mp} max={b.total.mp} kind="mp" />
            <div className="flex justify-between text-[0.74rem]">
              <span className="text-[var(--ink-dim)]">EXP</span>
              <span className="mono">{fmt(state.character.exp)} / {isFinite(need) ? fmt(need) : "MAX"} ({expPercent(state.character.level, state.character.exp).toFixed(1)}%)</span>
            </div>
            <Bar value={state.character.exp} max={isFinite(need) ? need : 1} kind="xp" />
          </div>
        </Panel>

        <Panel title="Attributes" right={<Chip tone={state.character.attributePoints > 0 ? "gold" : "default"}>{state.character.attributePoints} points</Chip>}>
          <div className="space-y-1.5">
            {(Object.keys(b.attrs) as AttrKey[]).map((k) => (
              <div key={k} className="flex items-center gap-2">
                <span className="w-24 text-[0.8rem] text-[var(--ink-dim)]">{ATTR_LABEL[k]}</span>
                <span className="mono flex-1 text-[0.85rem] text-[var(--ink)]">{b.attrs[k]}</span>
                <span className="text-[0.68rem] text-[var(--ink-faint)]">
                  base {Math.round(CLASS_MAP[state.character.classId].base[k] + CLASS_MAP[state.character.classId].growth[k] * (state.character.level - 1))}
                  {state.character.allocated[k] > 0 && ` +${state.character.allocated[k]}`}
                </span>
                <button
                  className="btn btn-sm"
                  disabled={state.character.attributePoints < 1}
                  onClick={() => store.act((s) => allocateAttribute(s, k))}
                  aria-label={`Increase ${ATTR_LABEL[k]}`}
                >
                  +
                </button>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[0.7rem] leading-snug text-[var(--ink-faint)]">
            STR raises physical attack · DEX raises accuracy, evasion and attack · INT raises magical attack ·
            VIT raises HP and defense · WIS raises MP, magic defense and regeneration · LUK raises critical rate, critical damage and loot quality.
          </p>
        </Panel>

        <Panel title="Titles" right={<Chip>{state.titles.length} owned</Chip>}>
          <div className="space-y-1.5">
            {state.titles.map((tid) => {
              const t = TITLE_MAP[tid];
              if (!t) return null;
              const active = state.character.titleId === tid;
              return (
                <button
                  key={tid}
                  onClick={() => store.act((s) => { s.character.titleId = active ? null : tid; })}
                  className={`slot-card w-full px-3 py-2 text-left ${active ? "panel-gold" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.85rem] text-[var(--ink)]">{t.name}</span>
                    {active && <Chip tone="gold">Equipped</Chip>}
                  </div>
                  <p className="text-[0.7rem] text-[var(--ink-dim)]">{t.description}</p>
                  <p className="mono text-[0.68rem] text-[var(--teal)]">
                    {Object.entries(t.mods).map(([k, v]) => `+${fmtStat(k as keyof StatBlock, v as number)} ${STAT_LABEL[k as keyof StatBlock]}`).join(" · ")}
                  </p>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="space-y-4">
        <Panel title="Combat Statistics" right={<Chip tone="gold">{cls.role}</Chip>}>
          <div className="grid gap-x-6 sm:grid-cols-2">
            {PRIMARY.map((k) => (
              <Hint
                key={k}
                content={
                  <span className="block space-y-0.5">
                    <span className="block font-display text-[var(--gold-soft)]">{STAT_LABEL[k]}</span>
                    <span className="block">Base: {fmtStat(k, b.base[k])}</span>
                    <span className="block">Equipment: {fmtStat(k, b.fromGear[k])}</span>
                    <span className="block">Passive skills: {fmtStat(k, b.fromSkills[k])}</span>
                    <span className="block">Title: {fmtStat(k, b.fromTitle[k])}</span>
                    <span className="block">Class passive: {fmtStat(k, cls.passive.mods[k] ?? 0)}</span>
                  </span>
                }
              >
                <StatLine label={STAT_LABEL[k]} value={fmtStat(k, b.total[k])} />
              </Hint>
            ))}
          </div>
          <div className="gold-rule my-3" />
          <div className="grid gap-x-6 sm:grid-cols-2">
            {SECONDARY.map((k) => (
              <StatLine key={k} label={STAT_LABEL[k]} value={fmtStat(k, b.total[k])} />
            ))}
          </div>
        </Panel>

        <Panel title={`Class Passive — ${cls.passive.name}`}>
          <p className="text-[0.85rem] leading-relaxed text-[var(--ink-dim)]">{cls.passive.description}</p>
          <p className="mt-2 text-[0.8rem] italic text-[var(--ink-faint)]">{cls.playstyle}</p>
        </Panel>

        <Panel title="Chronicle">
          <div className="grid gap-x-6 sm:grid-cols-2">
            <StatLine label="Monsters defeated" value={fmt(state.stats.monsterKills)} />
            <StatLine label="Elites defeated" value={fmt(state.stats.eliteKills)} />
            <StatLine label="Wardens defeated" value={fmt(state.stats.bossKills)} />
            <StatLine label="Quests completed" value={fmt(state.stats.questsDone)} />
            <StatLine label="Critical hits" value={fmt(state.stats.criticalHits)} />
            <StatLine label="Total damage dealt" value={fmt(state.stats.damageDealt)} />
            <StatLine label="Items looted" value={fmt(state.stats.itemsLooted)} />
            <StatLine label="Gold earned" value={fmt(state.stats.goldEarned)} />
            <StatLine label="Successful enhancements" value={`${fmt(state.stats.enhanceSuccess)} / ${fmt(state.stats.enhanceAttempts)}`} />
            <StatLine label="Highest enhancement" value={`+${state.stats.highestEnhance}`} />
            <StatLine label="Items crafted" value={fmt(state.stats.crafted)} />
            <StatLine label="Times defeated" value={fmt(state.stats.deaths)} />
            <StatLine label="Legendary finds" value={fmt(state.stats.legendariesFound)} />
            <StatLine label="Mythic finds" value={fmt(state.stats.mythicsFound)} />
            <StatLine label="Locations discovered" value={fmt(state.world.discoveredLocations.length)} />
            <StatLine label="Deepest Rift fold" value={fmt(state.world.riftBest)} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
