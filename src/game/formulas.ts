import { CLASS_MAP } from "@/data/classes";
import { EQUIP_MAP } from "@/data/equipment";
import { SKILL_MAP } from "@/data/skills";
import { TITLE_MAP } from "@/data/achievements";
import type { AttrKey, Attributes, GameState, OwnedEquipment, StatBlock } from "./types";

export const MAX_LEVEL = 99;

export const ZERO_STATS: StatBlock = {
  hp: 0, mp: 0, attack: 0, magicAttack: 0, defense: 0, magicDefense: 0,
  accuracy: 0, evasion: 0, critRate: 0, critDamage: 0, attackSpeed: 0, moveSpeed: 0,
  hpRegen: 0, mpRegen: 0, damageReduction: 0, penetration: 0, resistance: 0, statusResist: 0,
};

export const ATTR_LABEL: Record<AttrKey, string> = {
  str: "Strength", dex: "Dexterity", int: "Intelligence", vit: "Vitality", wis: "Wisdom", luk: "Luck",
};

export const STAT_LABEL: Record<keyof StatBlock, string> = {
  hp: "Max HP", mp: "Max MP", attack: "Physical Attack", magicAttack: "Magical Attack",
  defense: "Physical Defense", magicDefense: "Magical Defense", accuracy: "Accuracy", evasion: "Evasion",
  critRate: "Critical Rate", critDamage: "Critical Damage", attackSpeed: "Attack Speed", moveSpeed: "Movement Speed",
  hpRegen: "HP Regeneration", mpRegen: "MP Regeneration", damageReduction: "Damage Reduction",
  penetration: "Penetration", resistance: "Elemental Resistance", statusResist: "Status Resistance",
};

export const PERCENT_STATS = new Set<keyof StatBlock>([
  "critRate", "critDamage", "damageReduction", "penetration", "resistance", "statusResist", "attackSpeed", "moveSpeed",
]);

/* ------------------------------------------------------------------ EXP */
export function expToLevel(level: number): number {
  if (level >= MAX_LEVEL) return Infinity;
  return Math.round(30 * Math.pow(level, 1.95) + 40 * level);
}

export function expPercent(level: number, exp: number): number {
  const need = expToLevel(level);
  if (!isFinite(need)) return 100;
  return Math.max(0, Math.min(100, (exp / need) * 100));
}

/* ------------------------------------------------------------------ enhancement */
export function enhanceMultiplier(level: number): number {
  return 1 + 0.075 * level + 0.0045 * level * level;
}

/** Base odds for the next enhancement level, before any accumulated pity. */
export function enhanceBaseChance(level: number): number {
  if (level < 3) return 1;
  if (level < 5) return 0.9;
  if (level < 8) return 0.78 - (level - 5) * 0.03;
  if (level < 12) return 0.66 - (level - 8) * 0.04;
  if (level < 16) return 0.48 - (level - 12) * 0.04;
  if (level < 20) return 0.3 - (level - 16) * 0.03;
  return Math.max(0.06, 0.18 - (level - 20) * 0.015);
}

/** How much a single failure adds to the next attempt's odds. */
export const PITY_STEP = 0.08;

/**
 * Effective success chance including "momentum": every failure at this level
 * makes the next attempt more likely, and the streak resets on success.
 */
export function enhanceSuccessChance(level: number, pity = 0): number {
  const base = enhanceBaseChance(level);
  if (base >= 1) return 1;
  return Math.min(0.95, base + pity * PITY_STEP);
}

export function enhanceCost(tier: number, level: number): { gold: number; stones: number } {
  return {
    gold: Math.round(120 * Math.pow(tier, 2.1) * Math.pow(1.35, level) + 60),
    stones: 1 + Math.floor(level / 3),
  };
}

/* ------------------------------------------------------------------ equipment stats */
export function equipStats(owned: OwnedEquipment): { stats: Partial<StatBlock>; attrs: Partial<Attributes> } {
  const def = EQUIP_MAP[owned.defId];
  if (!def) return { stats: {}, attrs: {} };
  const mult = enhanceMultiplier(owned.enhance);
  const stats: Partial<StatBlock> = {};
  for (const [k, v] of Object.entries(def.stats) as [keyof StatBlock, number][]) {
    const scalable = !PERCENT_STATS.has(k);
    stats[k] = scalable ? Math.round(v * mult) : Math.round(v * (1 + (mult - 1) * 0.35) * 1000) / 1000;
  }
  if (owned.rolled) {
    for (const [k, v] of Object.entries(owned.rolled) as [keyof StatBlock, number][]) {
      stats[k] = (stats[k] ?? 0) + v;
    }
  }
  const attrs: Partial<Attributes> = {};
  for (const [k, v] of Object.entries(def.attrs) as [AttrKey, number][]) {
    attrs[k] = Math.round(v * (1 + (mult - 1) * 0.55));
  }
  return { stats, attrs };
}

/* ------------------------------------------------------------------ full character stats */
export interface StatBreakdown {
  attrs: Attributes;
  base: StatBlock;
  fromGear: StatBlock;
  fromSkills: StatBlock;
  fromTitle: StatBlock;
  total: StatBlock;
}

function addStats(target: StatBlock, src: Partial<StatBlock>) {
  for (const [k, v] of Object.entries(src) as [keyof StatBlock, number][]) target[k] += v;
}

export function computeStats(state: GameState): StatBreakdown {
  const cls = CLASS_MAP[state.character.classId];
  const level = state.character.level;
  const attrs: Attributes = { str: 0, dex: 0, int: 0, vit: 0, wis: 0, luk: 0 };
  (Object.keys(attrs) as AttrKey[]).forEach((k) => {
    attrs[k] = Math.round(cls.base[k] + cls.growth[k] * (level - 1) + (state.character.allocated[k] ?? 0));
  });

  const fromGear: StatBlock = { ...ZERO_STATS };
  const gearAttrs: Attributes = { str: 0, dex: 0, int: 0, vit: 0, wis: 0, luk: 0 };
  for (const uid of Object.values(state.equipped)) {
    if (!uid) continue;
    const owned = state.bag.find((b) => b.uid === uid);
    if (!owned) continue;
    const { stats, attrs: ga } = equipStats(owned);
    addStats(fromGear, stats);
    for (const [k, v] of Object.entries(ga) as [AttrKey, number][]) gearAttrs[k] += v;
  }
  (Object.keys(attrs) as AttrKey[]).forEach((k) => (attrs[k] += gearAttrs[k]));

  const fromSkills: StatBlock = { ...ZERO_STATS };
  for (const [sid, lvl] of Object.entries(state.skills)) {
    const skill = SKILL_MAP[sid];
    if (!skill || skill.type !== "passive" || !skill.passive || lvl <= 0) continue;
    for (const [k, v] of Object.entries(skill.passive.mods) as [keyof StatBlock, number][]) fromSkills[k] += v;
    for (const [k, v] of Object.entries(skill.passive.modsPerLevel) as [keyof StatBlock, number][]) fromSkills[k] += v * (lvl - 1);
  }

  const fromTitle: StatBlock = { ...ZERO_STATS };
  if (state.character.titleId && TITLE_MAP[state.character.titleId]) {
    const t = TITLE_MAP[state.character.titleId];
    addStats(fromTitle, t.mods);
    if (t.attrs) for (const [k, v] of Object.entries(t.attrs) as [AttrKey, number][]) attrs[k] += v;
  }

  const cb = cls.baseStats;
  const cg = cls.statGrowth;
  const g = (k: keyof StatBlock) => (cb[k] ?? 0) + (cg[k] ?? 0) * (level - 1);

  const base: StatBlock = {
    hp: Math.round(g("hp") + attrs.vit * 14 + attrs.str * 2),
    mp: Math.round(g("mp") + attrs.wis * 9 + attrs.int * 5),
    attack: Math.round(6 + attrs.str * 2.35 + attrs.dex * 1.15 + level * 1.4 + g("attack")),
    magicAttack: Math.round(5 + attrs.int * 2.5 + attrs.wis * 1.25 + level * 1.3 + g("magicAttack")),
    defense: Math.round(4 + attrs.vit * 1.3 + attrs.str * 0.65 + g("defense")),
    magicDefense: Math.round(3 + attrs.wis * 1.5 + attrs.int * 0.75 + g("magicDefense")),
    accuracy: Math.round(15 + attrs.dex * 1.85 + attrs.luk * 0.65 + g("accuracy")),
    evasion: Math.round(8 + attrs.dex * 1.5 + attrs.luk * 0.85 + g("evasion")),
    critRate: (cb.critRate ?? 0.05) + attrs.luk * 0.0026 + attrs.dex * 0.0009,
    critDamage: (cb.critDamage ?? 1.5) + attrs.luk * 0.0038,
    attackSpeed: cb.attackSpeed ?? 1,
    moveSpeed: cb.moveSpeed ?? 1,
    hpRegen: Math.round(2 + attrs.vit * 0.45 + level * 0.6 + (cb.hpRegen ?? 0)),
    mpRegen: Math.round(1 + attrs.wis * 0.4 + (cb.mpRegen ?? 0)),
    damageReduction: cb.damageReduction ?? 0,
    penetration: cb.penetration ?? 0,
    resistance: cb.resistance ?? 0,
    statusResist: cb.statusResist ?? 0,
  };

  // class passive
  const passiveMods = cls.passive.mods;

  const total: StatBlock = { ...ZERO_STATS };
  (Object.keys(total) as (keyof StatBlock)[]).forEach((k) => {
    total[k] = base[k] + fromGear[k] + fromSkills[k] + fromTitle[k] + (passiveMods[k] ?? 0);
  });

  total.critRate = Math.min(0.85, total.critRate);
  total.critDamage = Math.max(1.2, total.critDamage);
  total.damageReduction = Math.min(0.68, total.damageReduction);
  total.penetration = Math.min(0.75, total.penetration);
  total.resistance = Math.min(0.65, total.resistance);
  total.statusResist = Math.min(0.85, total.statusResist);
  total.hp = Math.max(1, Math.round(total.hp));
  total.mp = Math.max(0, Math.round(total.mp));

  return { attrs, base, fromGear, fromSkills, fromTitle, total };
}

/* ------------------------------------------------------------------ combat power */
export function combatPower(state: GameState, stats?: StatBlock): number {
  const s = stats ?? computeStats(state).total;
  const skillPoints = Object.values(state.skills).reduce((n, v) => n + v, 0);
  const enhanceSum = state.bag
    .filter((b) => Object.values(state.equipped).includes(b.uid))
    .reduce((n, b) => n + b.enhance, 0);
  const cp =
    s.attack * 1.7 +
    s.magicAttack * 1.7 +
    s.defense * 1.5 +
    s.magicDefense * 1.1 +
    s.hp * 0.32 +
    s.mp * 0.12 +
    s.accuracy * 0.55 +
    s.evasion * 0.55 +
    s.critRate * 5200 +
    (s.critDamage - 1) * 2400 +
    s.penetration * 4200 +
    s.damageReduction * 5200 +
    s.resistance * 2600 +
    s.statusResist * 1400 +
    state.character.level * 95 +
    skillPoints * 65 +
    enhanceSum * 140;
  return Math.max(1, Math.round(cp));
}

/* ------------------------------------------------------------------ combat maths */
export function hitChance(accuracy: number, evasion: number): number {
  const ratio = accuracy / Math.max(1, accuracy + evasion);
  return Math.max(0.4, Math.min(0.97, 0.34 + ratio * 0.96));
}

/**
 * Armour softens damage on a curve that keeps pace with the attacker's tier, so
 * stacking defense never becomes a hard wall (and never becomes worthless).
 */
export function mitigation(defense: number, penetration: number, attackerLevel: number): number {
  const effective = Math.max(0, defense * (1 - penetration));
  const scale = 60 + 9 * Math.pow(Math.max(1, attackerLevel), 1.35);
  return Math.min(0.82, effective / (effective + scale));
}

export function rollDamage(
  rawAttack: number,
  multiplier: number,
  targetDefense: number,
  penetration: number,
  attackerLevel: number,
  targetDR: number,
  variance = 0.09,
): number {
  const raw = rawAttack * multiplier;
  const mit = mitigation(targetDefense, penetration, attackerLevel);
  const v = 1 + (Math.random() * 2 - 1) * variance;
  return Math.max(1, Math.round(raw * (1 - mit) * (1 - Math.min(0.7, targetDR)) * v));
}

export function fmt(n: number): string {
  if (!isFinite(n)) return "—";
  if (Math.abs(n) >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 10_000) return `${(n / 1000).toFixed(1)}K`;
  return Math.round(n).toLocaleString();
}

export function fmtStat(key: keyof StatBlock, value: number): string {
  if (key === "critDamage") return `${Math.round(value * 100)}%`;
  if (PERCENT_STATS.has(key)) return `${(value * 100).toFixed(1)}%`;
  return fmt(value);
}
