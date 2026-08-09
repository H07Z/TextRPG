import { MONSTER_MAP, ABILITIES } from "@/data/monsters";
import { SKILL_MAP } from "@/data/skills";
import { ITEM_MAP } from "@/data/items";
import { EQUIP_MAP } from "@/data/equipment";
import { DUNGEON_MAP, DIFFICULTY_MOD } from "@/data/regions";
import { computeStats, hitChance, rollDamage } from "./formulas";
import { rollLootTable, announceLoot, emptyRewards } from "./loot";
import {
  addItem, clampVitals, evaluateAchievements, gainExp, gainGold, notify, progressQuests, pushLog, recordKill, removeItem,
} from "./state";
import type {
  CombatLogLine, CombatState, DungeonDifficulty, GameState, MonsterDef, StatBlock, StatusInstance, StatusSeed,
} from "./types";

/* ------------------------------------------------------------------ helpers */
function log(c: CombatState, text: string, kind: CombatLogLine["kind"] = "system") {
  c.log.push({ t: Date.now(), text, kind });
  if (c.log.length > 160) c.log.shift();
}

function applyStatus(list: StatusInstance[], seed: StatusSeed, sourceAttack: number, resist = 0): boolean {
  if (Math.random() < resist) return false;
  const existing = list.find((s) => s.id === seed.id);
  if (existing) {
    existing.turns = Math.max(existing.turns, seed.turns);
    existing.potency = Math.max(existing.potency, seed.potency);
    existing.sourceAttack = Math.max(existing.sourceAttack, sourceAttack);
    return true;
  }
  list.push({
    id: seed.id, name: seed.name, kind: seed.kind, turns: seed.turns, potency: seed.potency,
    stat: seed.stat, sourceAttack, element: seed.element,
  });
  return true;
}

function statWith(base: number, key: keyof StatBlock, statuses: StatusInstance[]): number {
  let v = base;
  for (const s of statuses) {
    if (s.stat !== key) continue;
    if (s.kind === "buff") v *= 1 + s.potency;
    else if (s.kind === "debuff") v *= 1 - s.potency;
  }
  return v;
}

function hasStun(statuses: StatusInstance[]): boolean {
  return statuses.some((s) => s.kind === "stun" && s.turns > 0);
}

function tickStatuses(list: StatusInstance[]): { damage: number; expired: string[] } {
  let damage = 0;
  const expired: string[] = [];
  for (const s of list) {
    if (s.kind === "dot") damage += Math.max(1, Math.round(s.sourceAttack * s.potency));
    s.turns -= 1;
    if (s.turns <= 0) expired.push(s.id);
  }
  for (const id of expired) {
    const idx = list.findIndex((s) => s.id === id);
    if (idx >= 0) list.splice(idx, 1);
  }
  return { damage, expired };
}

export function monsterScaled(def: MonsterDef, mult: number): MonsterDef {
  if (mult === 1) return def;
  return {
    ...def,
    hp: Math.round(def.hp * mult),
    attack: Math.round(def.attack * (1 + (mult - 1) * 0.6)),
    defense: Math.round(def.defense * (1 + (mult - 1) * 0.55)),
    exp: Math.round(def.exp * (1 + (mult - 1) * 0.9)),
    gold: Math.round(def.gold * (1 + (mult - 1) * 0.8)),
  };
}

/* ------------------------------------------------------------------ start */
export interface StartOptions {
  context?: CombatState["context"];
  statMult?: number;
  dungeon?: { id: string; difficulty: DungeonDifficulty; index: number; total: number; queue: string[] };
  rift?: { wave: number };
}

export function startCombat(state: GameState, monsterId: string, opts: StartOptions = {}): boolean {
  const base = MONSTER_MAP[monsterId];
  if (!base) return false;

  // Old Marrowbark (and all wardens to a lesser extent) remember every defeat.
  // Each clear makes the next encounter slightly harder and more lucrative — a
  // gentle, permanent difficulty ramp rather than a one-off stat-mult.
  const defeats = state.world.bossDefeats[monsterId] ?? 0;
  let bossScale = 1;
  let goldBonus = 1;
  if (defeats > 0 && (base.rank === "boss" || base.rank === "world")) {
    const isMarrowbark = base.id === "m_eldermere_boss_grovewarden";
    const hpFactor = isMarrowbark ? 0.045 : 0.028;
    const goldFactor = isMarrowbark ? 0.065 : 0.04;
    bossScale = 1 + defeats * hpFactor;
    goldBonus = 1 + defeats * goldFactor;
  }

  const combinedMult = (opts.statMult ?? 1) * bossScale;
  const m = monsterScaled(base, combinedMult);
  if (goldBonus > 1) {
    m.gold = Math.round(m.gold * goldBonus);
  }
  const c: CombatState = {
    active: true,
    monsterId,
    monsterName: m.name,
    rank: m.rank,
    enemyHp: m.hp,
    enemyMaxHp: m.hp,
    enemyLevel: m.level,
    enemyElement: m.element,
    enemyStatuses: [],
    enemyShield: 0,
    enemyAtkMod: 1,
    enemyDefMod: 1,
    phaseIndex: 0,
    turn: 1,
    playerStatuses: [],
    playerShield: 0,
    defending: false,
    cooldowns: {},
    abilityCooldowns: {},
    log: [],
    context: opts.context ?? "explore",
    dungeon: opts.dungeon,
    rift: opts.rift,
  };
  state.combat = c;
  const rankLabel = m.rank === "normal" ? "" : ` [${m.rank.toUpperCase()}]`;
  log(c, `You encounter ${m.name}${rankLabel} — level ${m.level}.`, "system");
  log(c, m.description, "system");
  if (defeats > 0 && (m.rank === "boss" || m.rank === "world")) {
    const pct = Math.round((bossScale - 1) * 100);
    const extraGold = Math.round((goldBonus - 1) * 100);
    log(c, `${m.name} returns, hardened by ${defeats} prior defeat${defeats > 1 ? "s" : ""} — +${pct}% harder, +${extraGold}% bounty.`, "phase");
    if (base.id === "m_eldermere_boss_grovewarden") {
      pushLog(state, `Old Marrowbark has grown — ${defeats} prior felling(s), now +${pct}% stronger.`, "system");
    }
  }
  if (m.rank === "boss" || m.rank === "world") {
    notify("BOSS ENCOUNTER", m.name, "boss");
    log(c, `${m.name} regards you without hurry.`, "phase");
  }
  pushLog(state, `Engaged ${m.name} (Lv ${m.level}).`, "combat");
  return true;
}

/* ------------------------------------------------------------------ combat context */
interface Ctx {
  state: GameState;
  c: CombatState;
  monster: MonsterDef;
  player: StatBlock;
}

function ctx(state: GameState): Ctx | null {
  const c = state.combat;
  if (!c || !c.active) return null;
  const base = MONSTER_MAP[c.monsterId];
  if (!base) return null;
  const mult = c.enemyMaxHp / base.hp;
  return { state, c, monster: monsterScaled(base, mult), player: computeStats(state).total };
}

function playerAttackValue(k: Ctx, scaling: "physical" | "magical"): number {
  const raw = scaling === "magical" ? k.player.magicAttack : k.player.attack;
  let v = statWith(raw, scaling === "magical" ? "magicAttack" : "attack", k.c.playerStatuses);
  const cls = k.state.character.classId;
  if (cls === "bloodhowl") {
    const missing = 1 - k.state.character.hp / Math.max(1, k.player.hp);
    v *= 1 + missing * 0.35;
  }
  if (cls === "ironsworn" && scaling === "physical") v *= 1.05;
  if (cls === "stormbinder") {
    const stat = k.c.cooldowns._static ?? 0;
    if (scaling === "magical" && stat > 0) {
      v *= 1 + Math.min(3, stat) * 0.1;
    }
  }
  return v;
}

function enemyDefense(k: Ctx, magic: boolean): number {
  const base = k.monster.defense * k.c.enemyDefMod * (magic ? 0.92 : 1);
  return statWith(base, "defense", k.c.enemyStatuses);
}

function familyBonus(k: Ctx): number {
  let mult = 1;
  for (const uid of Object.values(k.state.equipped)) {
    if (!uid) continue;
    const owned = k.state.bag.find((b) => b.uid === uid);
    const def = owned ? EQUIP_MAP[owned.defId] : undefined;
    const eff = def?.effect;
    if (!eff) continue;
    if (eff.kind === "vsFamily" && eff.family === k.monster.family) mult += eff.value;
    if (eff.kind === "executioner" && k.c.enemyHp / k.c.enemyMaxHp < 0.25) mult += eff.value;
  }
  return mult;
}

function gearEffectSum(state: GameState, kind: string): number {
  let total = 0;
  for (const uid of Object.values(state.equipped)) {
    if (!uid) continue;
    const owned = state.bag.find((b) => b.uid === uid);
    const eff = owned ? EQUIP_MAP[owned.defId]?.effect : undefined;
    if (eff?.kind === kind) total += eff.value;
  }
  return total;
}

function dealDamageToEnemy(k: Ctx, amount: number, label: string, crit: boolean) {
  let dmg = amount;
  if (k.c.enemyShield > 0) {
    const absorbed = Math.min(k.c.enemyShield, dmg);
    k.c.enemyShield -= absorbed;
    dmg -= absorbed;
  }
  k.c.enemyHp = Math.max(0, k.c.enemyHp - dmg);
  k.state.stats.damageDealt += amount;
  log(
    k.c,
    `${crit ? "CRITICAL — " : ""}${label} strikes ${k.monster.name} for ${amount.toLocaleString()} damage. (${k.c.enemyHp.toLocaleString()} / ${k.c.enemyMaxHp.toLocaleString()} HP)`,
    crit ? "crit" : "player",
  );
}

function playerHeal(k: Ctx, amount: number, reason: string) {
  const before = k.state.character.hp;
  k.state.character.hp = Math.min(k.player.hp, k.state.character.hp + amount);
  const healed = k.state.character.hp - before;
  if (healed > 0) log(k.c, `${reason} restores ${healed.toLocaleString()} HP.`, "status");
}

/* ------------------------------------------------------------------ player actions */
export type PlayerAction =
  | { type: "attack" }
  | { type: "skill"; id: string }
  | { type: "defend" }
  | { type: "item"; id: string }
  | { type: "flee" };

export function playerAct(state: GameState, action: PlayerAction): void {
  const k = ctx(state);
  if (!k) return;
  const { c } = k;
  c.defending = false;

  if (hasStun(c.playerStatuses)) {
    log(c, "You are staggered and lose your action!", "status");
    endPlayerTurn(state);
    return;
  }

  switch (action.type) {
    case "attack": doBasicAttack(k); break;
    case "skill": doSkill(k, action.id); break;
    case "defend": doDefend(k); break;
    case "item": doItem(k, action.id); break;
    case "flee": doFlee(k); return;
  }

  if (c.enemyHp <= 0) {
    resolveVictory(state);
    return;
  }
  endPlayerTurn(state);
}

function doBasicAttack(k: Ctx) {
  const magicClass = k.state.character.classId === "runeweaver" || k.state.character.classId === "dawnkeeper";
  const scaling = magicClass ? "magical" : "physical";
  swing(k, scaling, 1, "Your strike", false);
  if (k.state.character.classId === "stormbinder") {
    k.c.cooldowns._static = Math.min(3, (k.c.cooldowns._static ?? 0) + 1);
    log(k.c, `Static builds (${k.c.cooldowns._static}/3).`, "status");
  }
  if (k.state.character.classId === "duskrunner") {
    k.c.cooldowns._actions = (k.c.cooldowns._actions ?? 0) + 1;
    if (k.c.cooldowns._actions % 3 === 0) {
      log(k.c, "Windread — a free tracking shot follows.", "status");
      swing(k, "physical", 0.55, "Tracking shot", true);
    }
  }
}

function swing(k: Ctx, scaling: "physical" | "magical", mult: number, label: string, silentMiss: boolean): number {
  const acc = statWith(k.player.accuracy, "accuracy", k.c.playerStatuses);
  const eva = statWith(k.monster.evasion, "evasion", k.c.enemyStatuses);
  if (Math.random() > hitChance(acc, eva)) {
    if (!silentMiss) log(k.c, `${label} misses — ${k.monster.name} slips aside.`, "player");
    return 0;
  }
  const critRate = Math.min(0.9, statWith(k.player.critRate, "critRate", k.c.playerStatuses));
  const crit = Math.random() < critRate;
  const atk = playerAttackValue(k, scaling);
  let dmg = rollDamage(
    atk, mult * familyBonus(k), enemyDefense(k, scaling === "magical"),
    k.player.penetration, k.state.character.level, k.monster.damageReduction,
  );
  if (crit) {
    dmg = Math.round(dmg * k.player.critDamage);
    k.state.stats.criticalHits += 1;
  }
  dealDamageToEnemy(k, dmg, label, crit);
  afterHit(k, dmg, crit, scaling);
  return dmg;
}

function afterHit(k: Ctx, dmg: number, crit: boolean, scaling: "physical" | "magical") {
  const cls = k.state.character.classId;
  const lifesteal = gearEffectSum(k.state, "lifesteal");
  if (lifesteal > 0) playerHeal(k, Math.round(dmg * lifesteal), "Lifesteal");
  if (crit) {
    const leech = gearEffectSum(k.state, "manaLeech");
    if (leech > 0) {
      k.state.character.mp = Math.min(k.player.mp, k.state.character.mp + leech);
    }
    if (cls === "bloodhowl") playerHeal(k, Math.round(k.player.hp * 0.04), "Crimson Tempo");
    if (cls === "nightveil") {
      applyStatus(k.c.enemyStatuses, { id: "bleed", name: "Hemorrhage", kind: "dot", turns: 3, potency: 0.2 }, k.player.attack * 0.5);
      log(k.c, "Umbral Ledger — Hemorrhage applied.", "status");
    }
    if (cls === "runeweaver" && scaling === "magical") {
      const refund = Math.round(k.player.mp * 0.03);
      k.state.character.mp = Math.min(k.player.mp, k.state.character.mp + refund);
      applyStatus(k.c.enemyStatuses, { id: "burn", name: "Scorch", kind: "dot", turns: 3, potency: 0.18 }, k.player.magicAttack * 0.5);
      log(k.c, `Cascading Glyph — ${refund} MP refunded and Scorch applied.`, "status");
    }
  }
}

function doSkill(k: Ctx, skillId: string) {
  const skill = SKILL_MAP[skillId];
  const level = k.state.skills[skillId] ?? 0;
  if (!skill || level <= 0 || skill.type !== "active" || !skill.effect) return;
  const cd = k.c.cooldowns[skillId] ?? 0;
  if (cd > 0) {
    log(k.c, `${skill.name} is still recovering (${cd}).`, "system");
    return;
  }
  const cost = skill.mpCost + skill.mpPerLevel * (level - 1);
  if (k.state.character.mp < cost) {
    log(k.c, `Not enough MP for ${skill.name}.`, "system");
    return;
  }
  k.state.character.mp -= cost;
  k.c.cooldowns[skillId] = skill.cooldown;
  const e = skill.effect;
  const power = e.power + e.powerPerLevel * (level - 1);
  log(k.c, `You use ${skill.name}${level > 1 ? ` (Lv ${level})` : ""}.`, "player");

  const stormCharge = k.state.character.classId === "stormbinder" ? Math.min(3, k.c.cooldowns._static ?? 0) : 0;
  const chargeMult = e.scaling === "magical" && stormCharge > 0 ? 1 + stormCharge * 0.1 : 1;
  if (stormCharge > 0 && e.scaling === "magical") {
    k.c.cooldowns._static = 0;
    log(k.c, `Conduction — ${stormCharge} Static discharged (+${stormCharge * 10}% damage).`, "status");
  }

  const hits = e.hits ?? 1;
  let total = 0;
  for (let i = 0; i < hits; i++) {
    if (k.c.enemyHp <= 0) break;
    const acc = statWith(k.player.accuracy, "accuracy", k.c.playerStatuses);
    const eva = statWith(k.monster.evasion, "evasion", k.c.enemyStatuses);
    if (power > 0 && Math.random() > hitChance(acc * 1.05, eva)) {
      log(k.c, `Hit ${i + 1} misses.`, "player");
      continue;
    }
    if (power <= 0) break;
    const crit = Math.random() < Math.min(0.9, statWith(k.player.critRate, "critRate", k.c.playerStatuses));
    const rankBonus = e.bonusVsRank && e.bonusVsRank.rank === k.monster.rank ? e.bonusVsRank.mult : 1;
    const pen = Math.min(0.85, k.player.penetration + (e.ignoreDefense ?? 0));
    let dmg = rollDamage(
      playerAttackValue(k, e.scaling), power * familyBonus(k) * rankBonus * chargeMult,
      enemyDefense(k, e.scaling === "magical"), pen, k.state.character.level, k.monster.damageReduction,
    );
    if (crit) {
      dmg = Math.round(dmg * k.player.critDamage);
      k.state.stats.criticalHits += 1;
    }
    dealDamageToEnemy(k, dmg, hits > 1 ? `${skill.name} (hit ${i + 1})` : skill.name, crit);
    afterHit(k, dmg, crit, e.scaling);
    total += dmg;
  }

  if (e.status && k.c.enemyHp > 0) {
    const resist = k.monster.rank === "boss" || k.monster.rank === "world" ? 0.35 : 0.1;
    if (applyStatus(k.c.enemyStatuses, e.status, playerAttackValue(k, e.scaling) * 0.55, resist)) {
      log(k.c, `${k.monster.name} suffers ${e.status.name}.`, "status");
    } else log(k.c, `${k.monster.name} resists ${e.status.name}.`, "status");
  }
  if (e.selfBuff) {
    applyStatus(k.c.playerStatuses, e.selfBuff, 0);
    log(k.c, `You gain ${e.selfBuff.name}.`, "status");
  }
  if (e.healPct) {
    let heal = k.player.hp * (e.healPct + (e.healPerLevel ?? 0) * (level - 1));
    if (k.state.character.classId === "dawnkeeper") {
      heal *= 1.2;
      const debuff = k.c.playerStatuses.find((s) => s.kind === "debuff" || s.kind === "dot");
      if (debuff) {
        k.c.playerStatuses.splice(k.c.playerStatuses.indexOf(debuff), 1);
        log(k.c, `Lanternward cleanses ${debuff.name}.`, "status");
      }
    }
    playerHeal(k, Math.round(heal), skill.name);
  }
  if (e.shieldPct) {
    const shield = Math.round(k.player.hp * e.shieldPct);
    k.c.playerShield += shield;
    log(k.c, `A shield of ${shield.toLocaleString()} forms around you.`, "status");
  }
  if (e.lifestealPct && total > 0) playerHeal(k, Math.round(total * e.lifestealPct), skill.name);
  if (k.state.character.classId === "stormbinder" && e.scaling === "physical") {
    k.c.cooldowns._static = Math.min(3, (k.c.cooldowns._static ?? 0) + 1);
  }
}

function doDefend(k: Ctx) {
  k.c.defending = true;
  const cls = k.state.character.classId;
  const pct = cls === "bulwark" ? 0.22 : 0.1;
  const shield = Math.round(k.player.hp * pct);
  k.c.playerShield += shield;
  const mpBack = Math.round(k.player.mp * 0.08 + k.player.mpRegen);
  k.state.character.mp = Math.min(k.player.mp, k.state.character.mp + mpBack);
  log(k.c, `You brace. Shield ${shield.toLocaleString()} gained, ${mpBack} MP recovered.`, "player");
  if (cls === "bulwark") log(k.c, "Aegis Doctrine — blocked damage will be reflected.", "status");
}

function doItem(k: Ctx, itemId: string) {
  const def = ITEM_MAP[itemId];
  if (!def?.use) return;
  if (!removeItem(k.state, itemId, 1)) return;
  log(k.c, `You use ${def.name}.`, "player");
  const u = def.use;
  if (u.heal || u.healPct) playerHeal(k, Math.round((u.heal ?? 0) + k.player.hp * (u.healPct ?? 0)), def.name);
  if (u.mana || u.manaPct) {
    const gain = Math.round((u.mana ?? 0) + k.player.mp * (u.manaPct ?? 0));
    k.state.character.mp = Math.min(k.player.mp, k.state.character.mp + gain);
    log(k.c, `${gain} MP restored.`, "status");
  }
  if (u.cureStatus) {
    const removed = k.c.playerStatuses.filter((s) => s.kind === "dot" || s.kind === "debuff").length;
    k.c.playerStatuses = k.c.playerStatuses.filter((s) => s.kind !== "dot" && s.kind !== "debuff");
    if (removed) log(k.c, `${removed} affliction(s) cleansed.`, "status");
  }
  if (u.buff) {
    applyStatus(k.c.playerStatuses, {
      id: `item_${u.buff.stat}`, name: u.buff.label, kind: "buff", turns: u.buff.turns,
      potency: u.buff.pct ? u.buff.amount : u.buff.amount, stat: u.buff.stat,
    }, 0);
    log(k.c, `${u.buff.label} active for ${u.buff.turns} turns.`, "status");
  }
}

function doFlee(k: Ctx) {
  const boss = k.monster.rank === "boss" || k.monster.rank === "world";
  const base = boss ? 0.18 : 0.62;
  const chance = Math.min(0.94, base + (k.player.evasion - k.monster.evasion) / Math.max(60, k.player.evasion + k.monster.evasion) * 0.3);
  if (Math.random() < chance) {
    log(k.c, "You break contact and slip away.", "system");
    k.c.active = false;
    k.c.result = "fled";
    k.c.fled = true;
    pushLog(k.state, `Fled from ${k.monster.name}.`, "combat");
  } else {
    log(k.c, "You fail to disengage!", "system");
    endPlayerTurn(k.state);
  }
}

/* ------------------------------------------------------------------ turn cycle */
function endPlayerTurn(state: GameState) {
  const k = ctx(state);
  if (!k) return;
  const { c } = k;

  // enemy DOTs
  const enemyTick = tickStatuses(c.enemyStatuses);
  if (enemyTick.damage > 0) {
    c.enemyHp = Math.max(0, c.enemyHp - enemyTick.damage);
    log(c, `Afflictions deal ${enemyTick.damage.toLocaleString()} damage to ${k.monster.name}.`, "status");
    if (c.enemyHp <= 0) {
      resolveVictory(state);
      return;
    }
  }

  checkPhase(k);
  enemyTurn(k);
  if (!c.active) return; // reflected damage may have already ended the fight
  if (state.character.hp <= 0) {
    resolveDefeat(state);
    return;
  }

  // player DOTs & regen
  const playerTick = tickStatuses(c.playerStatuses);
  if (playerTick.damage > 0) {
    state.character.hp = Math.max(0, state.character.hp - playerTick.damage);
    log(c, `Afflictions deal ${playerTick.damage.toLocaleString()} damage to you.`, "status");
    if (state.character.hp <= 0) {
      resolveDefeat(state);
      return;
    }
  }
  const regenHp = Math.round(k.player.hpRegen * 0.5);
  const regenMp = Math.round(k.player.mpRegen);
  state.character.hp = Math.min(k.player.hp, state.character.hp + regenHp);
  state.character.mp = Math.min(k.player.mp, state.character.mp + regenMp);

  for (const key of Object.keys(c.cooldowns)) {
    if (key.startsWith("_")) continue;
    c.cooldowns[key] = Math.max(0, c.cooldowns[key] - 1);
  }
  for (const key of Object.keys(c.abilityCooldowns)) {
    c.abilityCooldowns[key] = Math.max(0, c.abilityCooldowns[key] - 1);
  }
  c.turn += 1;
}

function checkPhase(k: Ctx) {
  const phases = k.monster.phases;
  if (!phases) return;
  const pct = k.c.enemyHp / k.c.enemyMaxHp;
  while (k.c.phaseIndex < phases.length && pct <= phases[k.c.phaseIndex].atHpPct) {
    const p = phases[k.c.phaseIndex];
    k.c.enemyAtkMod = p.attackMod;
    k.c.enemyDefMod = p.defenseMod;
    k.c.phaseIndex += 1;
    log(k.c, `— PHASE ${k.c.phaseIndex + 1}: ${p.name} —`, "phase");
    log(k.c, p.announce, "phase");
    notify("PHASE CHANGE", `${k.monster.name}: ${p.name}`, "boss");
  }
}

function enemyTurn(k: Ctx) {
  const { c, state } = k;
  if (hasStun(c.enemyStatuses)) {
    log(c, `${k.monster.name} is staggered and cannot act.`, "status");
    return;
  }
  const enrage = k.monster.enrageTurn && c.turn > k.monster.enrageTurn;
  if (enrage && c.turn === (k.monster.enrageTurn ?? 0) + 1) {
    log(c, `${k.monster.name} ENRAGES — its strikes grow wild and lethal.`, "phase");
    notify("ENRAGE", `${k.monster.name} has enraged!`, "danger");
  }
  const enrageMult = enrage ? 1 + (c.turn - (k.monster.enrageTurn ?? 0)) * 0.06 : 1;

  const phaseExtra = k.monster.phases?.slice(0, c.phaseIndex).map((p) => p.extraAbility).filter(Boolean) as string[] | undefined;
  const pool = [...k.monster.abilities, ...(phaseExtra ?? []).map((id) => ABILITIES[id]).filter(Boolean)];
  const usable = pool.filter((ab) => (c.abilityCooldowns[ab.id] ?? 0) <= 0 && Math.random() < ab.chance);
  const ability = usable.length ? usable[Math.floor(Math.random() * usable.length)] : null;

  const atkBase = statWith(k.monster.attack * c.enemyAtkMod * enrageMult, "attack", c.enemyStatuses);
  const magic = !!k.monster.magic;
  const playerDef = magic
    ? statWith(k.player.magicDefense, "magicDefense", c.playerStatuses)
    : statWith(k.player.defense, "defense", c.playerStatuses);

  if (ability) {
    c.abilityCooldowns[ability.id] = ability.cooldown;
    log(c, ability.text.replace("{m}", k.monster.name), "enemy");
    if (ability.kind === "heal") {
      const heal = Math.round(c.enemyMaxHp * ability.power);
      c.enemyHp = Math.min(c.enemyMaxHp, c.enemyHp + heal);
      log(c, `${k.monster.name} recovers ${heal.toLocaleString()} HP.`, "enemy");
      return;
    }
    if (ability.kind === "buff") {
      if (ability.status) applyStatus(c.enemyStatuses, ability.status, atkBase);
      log(c, `${k.monster.name} is empowered.`, "enemy");
      return;
    }
    hitPlayer(k, atkBase, ability.power, playerDef, magic, ability.name);
    if (ability.status && state.character.hp > 0) {
      const resisted = !applyStatus(c.playerStatuses, ability.status, atkBase, k.player.statusResist);
      log(c, resisted ? `You resist ${ability.status.name}.` : `You suffer ${ability.status.name}.`, "status");
    }
    if (ability.kind === "drain") {
      const heal = Math.round(atkBase * ability.power * 0.6);
      c.enemyHp = Math.min(c.enemyMaxHp, c.enemyHp + heal);
      log(c, `${k.monster.name} drains ${heal.toLocaleString()} HP from you.`, "enemy");
    }
    return;
  }

  hitPlayer(k, atkBase, 1, playerDef, magic, "attack");
}

function hitPlayer(k: Ctx, atk: number, power: number, playerDef: number, magic: boolean, label: string) {
  const { c, state } = k;
  const acc = k.monster.accuracy;
  const eva = statWith(k.player.evasion, "evasion", c.playerStatuses);
  if (Math.random() > hitChance(acc, eva)) {
    log(c, `${k.monster.name}'s ${label} misses — you read it early.`, "enemy");
    return;
  }
  const crit = Math.random() < k.monster.critRate;
  let dmg = rollDamage(atk, power, playerDef, 0, k.monster.level, k.player.damageReduction + (magic ? k.player.resistance * 0.5 : 0));
  if (crit) dmg = Math.round(dmg * 1.6);
  if (c.defending) dmg = Math.round(dmg * (state.character.classId === "bulwark" ? 0.45 : 0.6));
  if (state.character.classId === "ironsworn" && state.character.hp / k.player.hp < 0.3) dmg = Math.round(dmg * 0.9);

  let remaining = dmg;
  if (c.playerShield > 0) {
    const absorbed = Math.min(c.playerShield, remaining);
    c.playerShield -= absorbed;
    remaining -= absorbed;
    log(c, `Your shield absorbs ${absorbed.toLocaleString()} damage.`, "status");
  }
  state.character.hp = Math.max(0, state.character.hp - remaining);
  log(
    c,
    `${crit ? "CRITICAL — " : ""}${k.monster.name}'s ${label} hits you for ${remaining.toLocaleString()} damage. (${state.character.hp.toLocaleString()} HP left)`,
    "enemy",
  );

  const thorns = gearEffectSum(state, "thorns") + (c.defending && state.character.classId === "bulwark" ? 0.3 : 0);
  if (thorns > 0 && dmg > 0) {
    const reflect = Math.round(dmg * thorns);
    c.enemyHp = Math.max(0, c.enemyHp - reflect);
    log(c, `Reflected ${reflect.toLocaleString()} damage back.`, "status");
    if (c.enemyHp <= 0) resolveVictory(state);
  }
}

/* ------------------------------------------------------------------ resolution */
export function resolveVictory(state: GameState) {
  const k = ctx(state);
  if (!k) return;
  const { c } = k;
  c.active = false;
  c.result = "victory";

  const luck = computeStats(state).attrs.luk * 0.004;
  const isBoss = k.monster.rank === "boss" || k.monster.rank === "world";
  const diffMult = c.dungeon ? DIFFICULTY_MOD[c.dungeon.difficulty].reward : 1;
  const levelGap = state.character.level - k.monster.level;
  const expPenalty = levelGap > 12 ? Math.max(0.15, 1 - (levelGap - 12) * 0.07) : 1;

  const exp = Math.round(k.monster.exp * diffMult * expPenalty);
  const gold = Math.round(k.monster.gold * diffMult * (1 + luck));
  const rewards = emptyRewards();
  rewards.exp = exp;
  rewards.gold = gold;

  const loot = rollLootTable(state, k.monster.lootTable, luck, c.dungeon ? DIFFICULTY_MOD[c.dungeon.difficulty].reward * 0.6 : 1);
  rewards.items = loot.items;
  rewards.equipment = loot.equipment;
  announceLoot(state, loot);

  gainGold(state, gold);
  rewards.levelUps = gainExp(state, exp);

  const firstKill = k.monster.firstKillReward && !state.world.bossDefeats[k.monster.id];
  recordKill(state, MONSTER_MAP[c.monsterId]);
  for (const it of loot.items) progressQuests(state, { kind: "collect", itemId: it.id });

  if (firstKill && k.monster.firstKillReward) {
    const fk = k.monster.firstKillReward;
    gainExp(state, fk.exp);
    gainGold(state, fk.gold);
    for (const it of fk.items ?? []) addItem(state, it.id, it.qty);
    if (fk.title) {
      if (!state.titles.includes(fk.title)) state.titles.push(fk.title);
      notify("TITLE EARNED", fk.title.replace("title_", "").replace(/_/g, " ").toUpperCase(), "achievement");
    }
    notify("FIRST KILL", `${k.monster.name} defeated for the first time — bonus rewards granted.`, "boss");
    log(c, `First kill bonus: ${fk.exp.toLocaleString()} EXP and ${fk.gold.toLocaleString()} gold.`, "loot");
  }

  if (isBoss) {
    state.currencies.tokens += k.monster.rank === "world" ? 8 : 3;
    rewards.tokens = k.monster.rank === "world" ? 8 : 3;
  }

  log(c, `${k.monster.name} is defeated. +${exp.toLocaleString()} EXP, +${gold.toLocaleString()} gold.`, "loot");
  pushLog(state, `Defeated ${k.monster.name}. +${exp.toLocaleString()} EXP, +${gold.toLocaleString()} gold.`, "combat");
  c.rewards = rewards;
  evaluateAchievements(state);
  clampVitals(state);
}

export function resolveDefeat(state: GameState) {
  const k = ctx(state);
  if (!k) return;
  const { c } = k;
  c.active = false;
  c.result = "defeat";
  state.stats.deaths += 1;
  const lost = Math.min(state.currencies.gold, Math.round(state.currencies.gold * 0.08));
  state.currencies.gold -= lost;
  const stats = computeStats(state).total;
  state.character.hp = Math.round(stats.hp * 0.35);
  state.character.mp = Math.round(stats.mp * 0.35);
  log(c, `You fall. ${lost.toLocaleString()} gold is lost in the retreat.`, "system");
  pushLog(state, `Defeated by ${k.monster.name}. Lost ${lost.toLocaleString()} gold.`, "combat");
  notify("DEFEATED", `${k.monster.name} has bested you. You wake at the nearest camp.`, "danger");
}

/* ------------------------------------------------------------------ continuation */
export function continueDungeon(state: GameState): boolean {
  const c = state.combat;
  if (!c?.dungeon) return false;
  const d = c.dungeon;
  if (d.index + 1 >= d.queue.length) {
    finishDungeon(state);
    return false;
  }
  const nextIndex = d.index + 1;
  const nextId = d.queue[nextIndex];
  startCombat(state, nextId, {
    context: "dungeon",
    statMult: DIFFICULTY_MOD[d.difficulty].stat,
    dungeon: { ...d, index: nextIndex },
  });
  return true;
}

function finishDungeon(state: GameState) {
  const c = state.combat;
  if (!c?.dungeon) return;
  const def = DUNGEON_MAP[c.dungeon.id];
  const diff = DIFFICULTY_MOD[c.dungeon.difficulty];
  if (!def) return;
  const exp = Math.round(def.clearReward.exp * diff.reward);
  const gold = Math.round(def.clearReward.gold * diff.reward);
  gainExp(state, exp);
  gainGold(state, gold);
  state.currencies.tokens += Math.round(def.clearReward.tokens * diff.reward);
  for (const it of def.clearReward.items ?? []) addItem(state, it.id, it.qty);
  state.world.dungeonClears[def.id] = (state.world.dungeonClears[def.id] ?? 0) + 1;
  progressQuests(state, { kind: "dungeon", dungeonId: def.id });
  notify("DUNGEON CLEARED", `${def.name} (${diff.label}) — ${exp.toLocaleString()} EXP, ${gold.toLocaleString()} gold.`, "boss");
  pushLog(state, `Cleared ${def.name} on ${diff.label}.`, "system");
  evaluateAchievements(state);
  state.lastCombat = state.combat; // keep the log viewable on the Combat tab
  state.combat = null;
}

export function endCombat(state: GameState) {
  const c = state.combat;
  if (c?.dungeon && c.result === "victory") {
    const hasNext = c.dungeon.index + 1 < c.dungeon.queue.length;
    if (!hasNext) {
      finishDungeon(state);
      return;
    }
  }
  state.lastCombat = state.combat; // preserve the finished battle for review
  state.combat = null;
}

/** True when a finished fight has a follow-up the player must choose (dungeon wave / rift descent). */
export function hasContinuation(c: CombatState): boolean {
  if (c.active || c.result !== "victory") return false;
  if (c.dungeon && c.dungeon.index + 1 < c.dungeon.queue.length) return true;
  if (c.rift) return true;
  return false;
}
