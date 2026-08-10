"use client";

import { useState } from "react";
import { CLASS_MAP } from "@/data/classes";
import { TITLE_MAP } from "@/data/achievements";
import { ATTR_LABEL, combatPower, computeStats, expPercent, expToLevel, fmt, fmtStat, STAT_LABEL } from "@/game/formulas";
import { commitAttributes } from "@/game/engine";
import { store } from "@/game/store";
import type { AttrKey, Attributes, GameState, StatBlock } from "@/game/types";
import { Bar, Chip, Hint, Panel, StatLine } from "../ui";
import { AvatarFrame } from "../Ascii";
import { describeAppearance } from "@/data/appearance";

const EMPTY_ALLOC: Attributes = { str: 0, dex: 0, int: 0, vit: 0, wis: 0, luk: 0 };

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
        <Panel gold theme="gold">
          <div className="text-center">
            <div className="mono mb-2 text-[0.6rem] uppercase tracking-[0.3em] text-[var(--ink-faint)]">
              {cls.name} — {describeAppearance(state.character.appearance)}
            </div>
            <AvatarFrame appearance={state.character.appearance} className="mb-2" />
            <div className="mono mt-2 text-[0.66rem] uppercase tracking-[0.3em] text-[var(--ink-faint)]">{title?.name ?? "Untitled"}</div>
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

        <AttributesPanel state={state} b={b} />
        <AttributeHelp />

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
        <Panel title="Combat Statistics" theme="blue" right={<Chip tone="gold">{cls.role}</Chip>}>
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

        <Panel title={`Class Passive — ${cls.passive.name}`} theme="violet">
          <p className="text-[0.85rem] leading-relaxed text-[var(--ink-dim)]">{cls.passive.description}</p>
          <p className="mt-2 text-[0.8rem] italic text-[var(--ink-faint)]">{cls.playstyle}</p>
        </Panel>

        <Panel title="Chronicle" theme="gray">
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

function AttributesPanel({ state, b }: { state: GameState; b: { attrs: Attributes } }) {
  const [pending, setPending] = useState<Attributes>({ ...EMPTY_ALLOC });
  const [confirming, setConfirming] = useState(false);
  const cls = CLASS_MAP[state.character.classId];

  const spent = (Object.values(pending) as number[]).reduce((n, v) => n + v, 0);
  const remaining = state.character.attributePoints - spent;

  const adjust = (k: AttrKey, delta: number) => {
    setConfirming(false);
    setPending((p) => {
      const next = Math.max(0, p[k] + delta);
      if (delta > 0 && remaining < 1) return p;
      return { ...p, [k]: next };
    });
  };

  const reset = () => { setPending({ ...EMPTY_ALLOC }); setConfirming(false); };
  const apply = () => {
    store.act((s) => commitAttributes(s, pending));
    reset();
  };

  return (
    <Panel
      title="Attributes"
      right={<Chip tone={remaining > 0 ? "gold" : "default"}>{remaining} point{remaining === 1 ? "" : "s"}</Chip>}
    >
      <div className="space-y-1.5">
        {(Object.keys(b.attrs) as AttrKey[]).map((k) => {
          const committedBonus = state.character.allocated[k];
          const pend = pending[k];
          return (
            <div key={k} className="flex items-center gap-2">
              <span className="w-24 text-[0.8rem] text-[var(--ink-dim)]">{ATTR_LABEL[k]}</span>
              <span className="mono flex-1 text-[0.85rem] text-[var(--ink)]">
                {b.attrs[k] + pend}
                {pend > 0 && <span className="text-[var(--teal)]"> (+{pend})</span>}
              </span>
              <span className="text-[0.66rem] text-[var(--ink-faint)]">
                base {Math.round(cls.base[k] + cls.growth[k] * (state.character.level - 1))}
                {committedBonus > 0 && ` +${committedBonus}`}
              </span>
              <button
                className="btn btn-sm"
                disabled={pend < 1}
                onClick={() => adjust(k, -1)}
                aria-label={`Decrease pending ${ATTR_LABEL[k]}`}
              >
                −
              </button>
              <button
                className="btn btn-sm"
                disabled={remaining < 1}
                onClick={() => adjust(k, 1)}
                aria-label={`Increase pending ${ATTR_LABEL[k]}`}
              >
                +
              </button>
            </div>
          );
        })}
      </div>

      {spent > 0 && (
        <div className="mt-3">
          {!confirming ? (
            <div className="flex gap-2">
              <button className="btn btn-gold flex-1" onClick={() => setConfirming(true)}>
                CONFIRM {spent} POINT{spent === 1 ? "" : "S"}
              </button>
              <button className="btn" onClick={reset}>RESET</button>
            </div>
          ) : (
            <div className="panel-inset p-3">
              <p className="text-[0.8rem] text-[var(--ink)]">
                Apply {spent} attribute point{spent === 1 ? "" : "s"}? This cannot be undone.
              </p>
              <div className="mt-2 flex gap-2">
                <button className="btn btn-gold flex-1" onClick={apply}>YES, APPLY</button>
                <button className="btn" onClick={() => setConfirming(false)}>CANCEL</button>
              </div>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

function AttributeHelp() {
  return (
    <Panel title="What Attributes Do">
      <p className="text-[0.72rem] leading-snug text-[var(--ink-faint)]">
        STR raises physical attack · DEX raises accuracy, evasion and attack · INT raises magical attack ·
        VIT raises HP and defense · WIS raises MP, magic defense and regeneration · LUK raises critical rate,
        critical damage and loot quality. Stage points with + / −, then confirm to apply them.
      </p>
    </Panel>
  );
}
