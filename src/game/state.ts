import { CLASS_MAP } from "@/data/classes";
import { EQUIP_MAP, RARITY_META } from "@/data/equipment";
import { ITEM_MAP } from "@/data/items";
import { QUEST_MAP, QUESTS_ALL } from "@/data/quests";
import { ACHIEVEMENTS } from "@/data/achievements";
import { REGION_MAP } from "@/data/regions";
import { MONSTER_MAP } from "@/data/monsters";
import { NPC_MAP } from "@/data/npcs";
import { combatPower, computeStats, expToLevel, MAX_LEVEL } from "./formulas";
import { CLASS_DEFAULT_APPEARANCE } from "@/data/appearance";
import type {
  Appearance, Attributes, ClassId, GameState, InventoryStack, LogEntry, MonsterDef, NotificationItem,
  OwnedEquipment, QuestDef, SlotId,
} from "./types";

export const SAVE_VERSION = 4;
export const INVENTORY_CAP = 140;
/** Points the player distributes during character creation. */
export const STARTING_ATTRIBUTE_POINTS = 5;
/** How much each prior boss kill buffs its next encounter (HP, ATK, gold). */
export const BOSS_SCALE_PER_KILL = 0.022;

/* ------------------------------------------------------------------ notifications */
let notifSeq = 1;
export const notificationQueue: NotificationItem[] = [];
export function notify(title: string, body: string, tone: NotificationItem["tone"] = "system") {
  notificationQueue.push({ id: notifSeq++, title, body, tone });
  if (notificationQueue.length > 30) notificationQueue.shift();
}

/* ------------------------------------------------------------------ logging */
export function pushLog(state: GameState, text: string, channel: LogEntry["channel"] = "system") {
  state.log.unshift({ t: Date.now(), text, channel });
  if (state.log.length > 400) state.log.length = 400;
}

/* ------------------------------------------------------------------ creation */
let uidSeq = 1;
export function newUid(): string {
  uidSeq += 1;
  return `e${Date.now().toString(36)}${uidSeq.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

export function createGame(
  name: string,
  classId: ClassId,
  appearance?: Appearance,
  startingAllocation?: Partial<Attributes>,
): GameState {
  const cls = CLASS_MAP[classId];
  const alloc: Attributes = { str: 0, dex: 0, int: 0, vit: 0, wis: 0, luk: 0 };
  let spent = 0;
  if (startingAllocation) {
    for (const [k, v] of Object.entries(startingAllocation) as [keyof Attributes, number][]) {
      const amount = Math.max(0, Math.floor(v || 0));
      alloc[k] += amount;
      spent += amount;
    }
  }
  const state: GameState = {
    version: SAVE_VERSION,
    slotKey: `${name.toLowerCase().replace(/[^a-z0-9]/g, "")}-${classId}`,
    character: {
      name,
      classId,
      level: 1,
      exp: 0,
      hp: 1,
      mp: 1,
      attributePoints: Math.max(0, STARTING_ATTRIBUTE_POINTS - spent),
      skillPoints: 1,
      allocated: alloc,
      titleId: "title_novice",
      appearance: appearance ?? CLASS_DEFAULT_APPEARANCE[classId],
      createdAt: Date.now(),
    },
    currencies: { gold: 250, shards: 3, tokens: 0, embers: 0 },
    inventory: [],
    bag: [],
    equipped: {},
    bank: [],
    skills: Object.fromEntries(cls.startingSkills.map((s) => [s, 1])),
    quests: {},
    achievements: {},
    titles: ["title_novice"],
    world: {
      currentRegion: "eldermere",
      currentLocation: null,
      unlockedRegions: ["eldermere"],
      discoveredLocations: ["eld_granary"],
      bossDefeats: {},
      dungeonClears: {},
      riftBest: 0,
      travelTime: 0,
      lastDaily: 0,
      lastWeekly: 0,
    },
    combat: null,
    lastCombat: null,
    stats: {
      monsterKills: 0, eliteKills: 0, bossKills: 0, deaths: 0, goldEarned: 0, goldSpent: 0,
      itemsLooted: 0, questsDone: 0, enhanceSuccess: 0, enhanceAttempts: 0, highestEnhance: 0,
      crafted: 0, legendariesFound: 0, mythicsFound: 0, criticalHits: 0, damageDealt: 0,
      regionsVisited: 1, eventsSeen: 0, killsByFamily: {}, killsByMonster: {}, playTime: 0, autoHuntKillCount: 0,
    },
    log: [],
    settings: {
      reduceMotion: false, sound: true, combatSpeed: "normal", compactLog: false, autoSell: false, showTutorial: true, autoHunt: false,
    },
    tutorialStep: 0,
    lastSeen: Date.now(),
    pendingEvent: null,
    amity: {},
    amityVisits: {},
    pendingUniqueQuest: null,
    bossDefeatScale: {},
    createdAt: Date.now(),
  };

  for (const it of cls.startingItems) addItem(state, it.id, it.qty);
  for (const [slot, defId] of Object.entries(cls.startingGear) as [SlotId, string][]) {
    if (!EQUIP_MAP[defId]) continue;
    const owned = addEquipment(state, defId);
    state.equipped[slot] = owned.uid;
  }
  const stats = computeStats(state);
  state.character.hp = stats.total.hp;
  state.character.mp = stats.total.mp;

  // First quest is always offered.
  acceptQuest(state, "q_main_01", true);
  pushLog(state, `${name} the ${cls.name} arrives in Eldermere Reach.`, "system");
  return state;
}

/* ------------------------------------------------------------------ inventory */
export function inventoryUsed(state: GameState): number {
  return state.inventory.length + state.bag.length;
}

export function countItem(state: GameState, id: string): number {
  return state.inventory.find((i) => i.id === id)?.qty ?? 0;
}

export function addItem(state: GameState, id: string, qty = 1): boolean {
  const def = ITEM_MAP[id];
  if (!def || qty <= 0) return false;
  const existing = state.inventory.find((i) => i.id === id);
  if (existing) {
    existing.qty += qty;
    return true;
  }
  if (inventoryUsed(state) >= INVENTORY_CAP) {
    notify("Inventory Full", `Could not pick up ${def.name}.`, "danger");
    return false;
  }
  state.inventory.push({ id, qty });
  return true;
}

export function removeItem(state: GameState, id: string, qty = 1): boolean {
  const idx = state.inventory.findIndex((i) => i.id === id);
  if (idx < 0) return false;
  const stack = state.inventory[idx];
  if (stack.qty < qty) return false;
  stack.qty -= qty;
  if (stack.qty <= 0) state.inventory.splice(idx, 1);
  return true;
}

export function addEquipment(state: GameState, defId: string, enhance = 0): OwnedEquipment {
  const owned: OwnedEquipment = { uid: newUid(), defId, enhance, durability: 100 };
  state.bag.push(owned);
  const def = EQUIP_MAP[defId];
  if (def) {
    if (def.rarity === "legendary") state.stats.legendariesFound += 1;
    if (def.rarity === "mythic") state.stats.mythicsFound += 1;
  }
  return owned;
}

export function findOwned(state: GameState, uid: string): OwnedEquipment | undefined {
  return state.bag.find((b) => b.uid === uid);
}

export function isEquipped(state: GameState, uid: string): boolean {
  return Object.values(state.equipped).includes(uid);
}

export function equipItem(state: GameState, uid: string): { ok: boolean; message: string } {
  const owned = findOwned(state, uid);
  if (!owned) return { ok: false, message: "Item not found." };
  const def = EQUIP_MAP[owned.defId];
  if (!def) return { ok: false, message: "Unknown item." };
  if (def.levelReq > state.character.level) return { ok: false, message: `Requires level ${def.levelReq}.` };
  if (def.classReq && !def.classReq.includes(state.character.classId)) return { ok: false, message: "Your discipline cannot wield this." };
  state.equipped[def.slot] = uid;
  pushLog(state, `Equipped ${def.name}${owned.enhance ? ` +${owned.enhance}` : ""}.`, "equipment");
  clampVitals(state);
  return { ok: true, message: `${def.name} equipped.` };
}

export function unequipItem(state: GameState, slot: SlotId): boolean {
  if (!state.equipped[slot]) return false;
  delete state.equipped[slot];
  clampVitals(state);
  return true;
}

export function sellEquipment(state: GameState, uid: string): number {
  const owned = findOwned(state, uid);
  if (!owned || isEquipped(state, uid)) return 0;
  const def = EQUIP_MAP[owned.defId];
  if (!def) return 0;
  const value = Math.round(def.value * (1 + owned.enhance * 0.35));
  state.bag = state.bag.filter((b) => b.uid !== uid);
  gainGold(state, value);
  pushLog(state, `Sold ${def.name} for ${value.toLocaleString()} gold.`, "equipment");
  return value;
}

export function salvageEquipment(state: GameState, uid: string): { shards: number; stones: number } {
  const owned = findOwned(state, uid);
  if (!owned || isEquipped(state, uid)) return { shards: 0, stones: 0 };
  const def = EQUIP_MAP[owned.defId];
  if (!def) return { shards: 0, stones: 0 };
  const rarityIdx = ["common", "uncommon", "rare", "epic", "legendary", "mythic"].indexOf(def.rarity);
  const shards = Math.max(1, Math.round(def.tier * (1 + rarityIdx) * 0.6 + owned.enhance));
  const stones = Math.max(0, Math.floor((rarityIdx + owned.enhance) / 3));
  state.bag = state.bag.filter((b) => b.uid !== uid);
  state.currencies.shards += shards;
  if (stones > 0) {
    const stone = def.tier <= 2 ? "stone_grit" : def.tier <= 4 ? "stone_ward" : def.tier <= 6 ? "stone_solar" : def.tier <= 8 ? "stone_void" : "stone_ninefold";
    addItem(state, stone, stones);
  }
  pushLog(state, `Salvaged ${def.name} → ${shards} shards.`, "equipment");
  return { shards, stones };
}

/* ------------------------------------------------------------------ amity
 * Relationship with each NPC. Grows a little on every interaction (visiting,
 * chatting) and a lot when you complete quests for them. Drives discounts and
 * small services — the deeper the bond, the cheaper the price.
 */
export const AMITY_MAX = 100;
export const AMITY_INTERACTION = 2;   // per dialogue/visit
export const AMITY_QUEST = 8;         // per quest handed in to that NPC

export function gainAmity(state: GameState, npcId: string, amount: number): number {
  const prev = state.amity[npcId] ?? 0;
  state.amity[npcId] = Math.max(0, Math.min(AMITY_MAX, prev + amount));
  return state.amity[npcId];
}

/** Throttled interaction amity — at most once per NPC per 60 seconds. */
export function interactWithNpc(state: GameState, npcId: string): boolean {
  const now = Date.now();
  const last = state.amityVisits[npcId] ?? 0;
  if (now - last < 60_000) return false;
  state.amityVisits[npcId] = now;
  gainAmity(state, npcId, AMITY_INTERACTION);
  return true;
}

export function amityOf(state: GameState, npcId: string): number {
  return state.amity[npcId] ?? 0;
}

export function amityLevel(score: number): { label: string; tier: number } {
  if (score >= 90) return { label: "Confidant", tier: 5 };
  if (score >= 70) return { label: "Friend", tier: 4 };
  if (score >= 45) return { label: "Acquaintance", tier: 3 };
  if (score >= 20) return { label: "Familiar", tier: 2 };
  return { label: "Stranger", tier: 1 };
}

/** Percentage discount a merchant grants based on amity (up to 20%). */
export function amityDiscount(state: GameState, npcId: string): number {
  const score = amityOf(state, npcId);
  const level = amityLevel(score).tier;
  return Math.min(0.2, (level - 1) * 0.05);
}

/* ------------------------------------------------------------------ vitals */
export function clampVitals(state: GameState) {
  const stats = computeStats(state).total;
  state.character.hp = Math.max(0, Math.min(state.character.hp, stats.hp));
  state.character.mp = Math.max(0, Math.min(state.character.mp, stats.mp));
  if (state.character.hp <= 0) state.character.hp = Math.max(1, Math.round(stats.hp * 0.15));
}

export function fullHeal(state: GameState) {
  const stats = computeStats(state).total;
  state.character.hp = stats.hp;
  state.character.mp = stats.mp;
}

/* ------------------------------------------------------------------ currency & exp */
export function gainGold(state: GameState, amount: number) {
  if (amount <= 0) return;
  state.currencies.gold += amount;
  state.stats.goldEarned += amount;
}

export function spendGold(state: GameState, amount: number): boolean {
  if (state.currencies.gold < amount) return false;
  state.currencies.gold -= amount;
  state.stats.goldSpent += amount;
  return true;
}

export function gainExp(state: GameState, amount: number): number[] {
  const levels: number[] = [];
  if (amount <= 0 || state.character.level >= MAX_LEVEL) return levels;
  state.character.exp += Math.round(amount);
  while (state.character.level < MAX_LEVEL && state.character.exp >= expToLevel(state.character.level)) {
    state.character.exp -= expToLevel(state.character.level);
    state.character.level += 1;
    state.character.attributePoints += 3;
    state.character.skillPoints += 1;
    levels.push(state.character.level);
  }
  if (levels.length) {
    const stats = computeStats(state).total;
    state.character.hp = stats.hp;
    state.character.mp = stats.mp;
    const last = levels[levels.length - 1];
    notify("LEVEL UP", `You are now level ${last}. +3 attribute points, +1 skill point.`, "level");
    pushLog(state, `Level up! You reached level ${last}.`, "system");
  }
  return levels;
}

/* ------------------------------------------------------------------ quests */
export function questAvailable(state: GameState, q: QuestDef): boolean {
  if (state.quests[q.id] && !q.repeat) return false;
  // Unique quests only surface when the random world trigger fires.
  if (q.type === "unique" && state.pendingUniqueQuest !== q.id) return false;
  if (q.levelReq > state.character.level) return false;
  if (q.requires?.some((r) => state.quests[r]?.status !== "turnedIn")) return false;
  if (q.repeat) {
    const st = state.quests[q.id];
    if (st && st.status !== "turnedIn") return false;
    const period = q.repeat === "daily" ? 86400000 : 604800000;
    if (st?.turnedInAt && Date.now() - st.turnedInAt < period) return false;
  }
  return true;
}

/** Maximum quests you may be juggling (active + ready-to-hand-in) at once. */
export const MAX_ACTIVE_QUESTS = 10;

export function activeQuestCount(state: GameState): number {
  return Object.values(state.quests).filter((q) => q.status === "active" || q.status === "complete").length;
}

export function acceptQuest(state: GameState, id: string, silent = false): boolean {
  const q = QUEST_MAP[id];
  if (!q) return false;
  const already = state.quests[id] && state.quests[id].status !== "turnedIn";
  if (!silent && !already && activeQuestCount(state) >= MAX_ACTIVE_QUESTS) {
    notify("Quest Log Full", `You can only carry ${MAX_ACTIVE_QUESTS} quests at once — complete or abandon one first.`, "danger");
    return false;
  }
  state.quests[id] = { id, progress: q.objectives.map(() => 0), status: "active", acceptedAt: Date.now() };
  syncCollectObjectives(state, id);
  if (!silent) {
    notify("Quest Accepted", q.title, "quest");
    pushLog(state, `Accepted quest: ${q.title}.`, "quest");
  }
  return true;
}

/** Drop a quest. It returns to the available list (unless it is a timed repeatable on cooldown). */
export function abandonQuest(state: GameState, id: string): boolean {
  const q = QUEST_MAP[id];
  const qs = state.quests[id];
  if (!q || !qs || qs.status === "turnedIn") return false;
  delete state.quests[id];
  notify("Quest Abandoned", q.title, "system");
  pushLog(state, `Abandoned quest: ${q.title}.`, "quest");
  return true;
}

/** Collect objectives read directly from the inventory so materials already held count. */
export function syncCollectObjectives(state: GameState, questId: string) {
  const q = QUEST_MAP[questId];
  const qs = state.quests[questId];
  if (!q || !qs || qs.status === "turnedIn") return;
  q.objectives.forEach((o, i) => {
    if (o.kind === "collect") {
      if (o.target === "anymat") return;
      qs.progress[i] = Math.min(o.count, countItem(state, o.target));
    }
  });
  checkQuestComplete(state, questId);
}

export function checkQuestComplete(state: GameState, questId: string) {
  const q = QUEST_MAP[questId];
  const qs = state.quests[questId];
  if (!q || !qs || qs.status !== "active") return;

  // Story evidence: once the hunting/searching objectives are done, the quest item is recovered.
  const othersDone = q.objectives.every((o, i) => o.kind === "collect" || qs.progress[i] >= o.count);
  if (othersDone) {
    q.objectives.forEach((o, i) => {
      if (o.kind !== "collect" || ITEM_MAP[o.target]?.category !== "quest") return;
      const missing = o.count - qs.progress[i];
      if (missing <= 0) return;
      addItem(state, o.target, missing);
      qs.progress[i] = o.count;
      const name = ITEM_MAP[o.target]?.name ?? o.target;
      notify("Evidence Recovered", name, "quest");
      pushLog(state, `Recovered ${name} while searching.`, "quest");
    });
  }

  const done = q.objectives.every((o, i) => qs.progress[i] >= o.count);
  if (done) {
    qs.status = "complete";
    notify("Objective Complete", `${q.title} — return to ${q.npc.replace("npc_", "").replace(/^\w/, (c) => c.toUpperCase())}.`, "quest");
    pushLog(state, `Quest ready to hand in: ${q.title}.`, "quest");
  }
}

export type QuestEvent =
  | { kind: "kill"; monster: MonsterDef }
  | { kind: "collect"; itemId: string }
  | { kind: "explore"; locationId: string }
  | { kind: "dungeon"; dungeonId: string }
  | { kind: "enhance"; level: number }
  | { kind: "craft"; itemId: string };

export function progressQuests(state: GameState, ev: QuestEvent) {
  for (const qs of Object.values(state.quests)) {
    if (qs.status !== "active") continue;
    const q = QUEST_MAP[qs.id];
    if (!q) continue;
    q.objectives.forEach((o, i) => {
      if (qs.progress[i] >= o.count) return;
      let hit = false;
      switch (o.kind) {
        case "kill":
          hit = ev.kind === "kill" && (o.target === "any" ? ev.monster.rank === "normal" || ev.monster.rank === "elite" : ev.monster.id === o.target);
          break;
        case "killFamily":
          hit = ev.kind === "kill" && ev.monster.family === o.target;
          break;
        case "boss":
          hit = ev.kind === "kill" && (ev.monster.rank === "boss" || ev.monster.rank === "world") && (o.target === "any" || ev.monster.id === o.target);
          break;
        case "explore":
          hit = ev.kind === "explore" && ev.locationId === o.target;
          break;
        case "dungeon":
          hit = ev.kind === "dungeon" && (o.target === "any" || ev.dungeonId === o.target);
          break;
        case "enhance":
          hit = ev.kind === "enhance" && (o.target === "any" || ev.level >= Number(o.target));
          break;
        case "craft":
          hit = ev.kind === "craft" && (o.target === "any" || ev.itemId === o.target);
          break;
        case "collect":
          if (ev.kind === "collect") {
            if (o.target === "anymat") hit = ITEM_MAP[ev.itemId]?.category === "material";
            else if (ev.itemId === o.target) {
              qs.progress[i] = Math.min(o.count, countItem(state, o.target));
              return;
            }
          }
          break;
        default:
          break;
      }
      if (hit) qs.progress[i] = Math.min(o.count, qs.progress[i] + 1);
    });
    checkQuestComplete(state, qs.id);
  }
}

export function turnInQuest(state: GameState, id: string): { ok: boolean; message: string } {
  const q = QUEST_MAP[id];
  const qs = state.quests[id];
  if (!q || !qs) return { ok: false, message: "Unknown quest." };
  if (qs.status !== "complete") return { ok: false, message: "Objectives are not complete." };

  // consume collect items
  for (const o of q.objectives) {
    if (o.kind === "collect" && o.target !== "anymat") removeItem(state, o.target, o.count);
  }

  const scale = q.repeat ? Math.max(1, state.character.level) : 1;
  const exp = q.rewards.exp || Math.round((60 + scale * scale * 3.4 + scale * 46) * (q.repeat === "weekly" ? 6 : 2.5));
  const gold = q.rewards.gold || Math.round((50 + scale * scale * 1.3 + scale * 30) * (q.repeat === "weekly" ? 6 : 2.5));
  gainExp(state, exp);
  gainGold(state, gold);
  if (q.rewards.shards) state.currencies.shards += q.rewards.shards;
  if (q.rewards.tokens) state.currencies.tokens += q.rewards.tokens;
  if (q.rewards.skillPoint) state.character.skillPoints += q.rewards.skillPoint;
  for (const it of q.rewards.items ?? []) addItem(state, it.id, it.qty);
  if (q.rewards.title) grantTitle(state, q.rewards.title);
  if (q.rewards.unlockRegion && !state.world.unlockedRegions.includes(q.rewards.unlockRegion)) {
    state.world.unlockedRegions.push(q.rewards.unlockRegion);
    const rn = REGION_MAP[q.rewards.unlockRegion]?.name ?? q.rewards.unlockRegion;
    notify("Region Unlocked", `${rn} is now reachable from the world map.`, "system");
    pushLog(state, `New region unlocked: ${rn}.`, "system");
  }

  qs.status = "turnedIn";
  qs.turnedInAt = Date.now();
  state.stats.questsDone += 1;

  // Amity grows significantly for completing a quest for this NPC.
  if (q.npc) {
    const gained = AMITY_QUEST + (q.type === "unique" ? 6 : 0);
    gainAmity(state, q.npc, gained);
    const score = amityOf(state, q.npc);
    const lvl = amityLevel(score);
    if (lvl.tier >= 2 && score - gained < 20) {
      notify("Amity Up", `${NPC_MAP[q.npc]?.name ?? q.npc} now regards you as ${lvl.label}.`, "system");
    }
  }

  notify("Quest Complete", `${q.title} — ${exp.toLocaleString()} EXP, ${gold.toLocaleString()} gold.`, "quest");
  pushLog(state, `Completed quest: ${q.title} (+${exp.toLocaleString()} EXP, +${gold.toLocaleString()} gold).`, "quest");
  evaluateAchievements(state);
  return { ok: true, message: q.completion };
}

export function grantTitle(state: GameState, titleId: string) {
  if (state.titles.includes(titleId)) return;
  state.titles.push(titleId);
  notify("Title Earned", titleId.replace("title_", "").replace(/_/g, " ").toUpperCase(), "achievement");
  pushLog(state, `Earned a new title.`, "achievement");
}

/* ------------------------------------------------------------------ achievements */
export function metricValue(state: GameState, metric: string): number {
  const s = state.stats;
  switch (metric) {
    case "monsterKills": return s.monsterKills;
    case "eliteKills": return s.eliteKills;
    case "bossKills": return s.bossKills;
    case "questsDone": return s.questsDone;
    case "level": return state.character.level;
    case "goldEarned": return s.goldEarned;
    case "itemsLooted": return s.itemsLooted;
    case "enhanceSuccess": return s.enhanceSuccess;
    case "highestEnhance": return s.highestEnhance;
    case "crafted": return s.crafted;
    case "legendariesFound": return s.legendariesFound;
    case "mythicsFound": return s.mythicsFound;
    case "criticalHits": return s.criticalHits;
    case "damageDealt": return s.damageDealt;
    case "regionsVisited": return state.world.unlockedRegions.length;
    case "locationsFound": return state.world.discoveredLocations.length;
    case "eventsSeen": return s.eventsSeen;
    case "dungeonClears": return Object.values(state.world.dungeonClears).reduce((a, b) => a + b, 0);
    case "riftBest": return state.world.riftBest;
    case "combatPower": return combatPower(state);
    case "mainDone": return Object.values(state.quests).filter((q) => q.status === "turnedIn" && QUEST_MAP[q.id]?.type === "main").length;
    case "flawlessBoss": return s.deaths === 0 ? s.bossKills : 0;
    case "untouched30": return s.deaths === 0 && state.character.level >= 30 ? 1 : 0;
    default: return 0;
  }
}

export function evaluateAchievements(state: GameState): string[] {
  const unlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    const rec = state.achievements[ach.id];
    if (rec?.unlocked) continue;
    if (metricValue(state, ach.metric) >= ach.target) {
      state.achievements[ach.id] = { unlocked: true, claimed: false };
      unlocked.push(ach.id);
      notify("Achievement Unlocked", `${ach.name} — ${ach.description}`, "achievement");
      pushLog(state, `Achievement unlocked: ${ach.name}.`, "achievement");
    }
  }
  return unlocked;
}

export function claimAchievement(state: GameState, id: string): boolean {
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  const rec = state.achievements[id];
  if (!ach || !rec?.unlocked || rec.claimed) return false;
  rec.claimed = true;
  if (ach.reward.gold) gainGold(state, ach.reward.gold);
  if (ach.reward.exp) gainExp(state, ach.reward.exp);
  if (ach.reward.shards) state.currencies.shards += ach.reward.shards;
  if (ach.reward.title) grantTitle(state, ach.reward.title);
  pushLog(state, `Claimed achievement reward: ${ach.name}.`, "achievement");
  return true;
}

/** Permanent achievement stat bonuses (claimed only). */
export function achievementStatBonus(state: GameState) {
  const out: Record<string, number> = {};
  for (const ach of ACHIEVEMENTS) {
    const rec = state.achievements[ach.id];
    if (rec?.claimed && ach.reward.stat) {
      out[ach.reward.stat.key] = (out[ach.reward.stat.key] ?? 0) + ach.reward.stat.amount;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ kill bookkeeping */
export function recordKill(state: GameState, monster: MonsterDef) {
  state.stats.monsterKills += 1;
  state.stats.killsByFamily[monster.family] = (state.stats.killsByFamily[monster.family] ?? 0) + 1;
  state.stats.killsByMonster[monster.id] = (state.stats.killsByMonster[monster.id] ?? 0) + 1;
  if (monster.rank === "elite" || monster.rank === "rare" || monster.rank === "champion") state.stats.eliteKills += 1;
  if (monster.rank === "boss" || monster.rank === "world") {
    state.stats.bossKills += 1;
    state.world.bossDefeats[monster.id] = (state.world.bossDefeats[monster.id] ?? 0) + 1;
    // Each boss kill slightly hardens the next encounter — very visible on
    // Old Marrowbark who the player fights repeatedly.  Gold reward grows in
    // step so farming stays worthwhile.
    const prev = state.bossDefeatScale[monster.id] ?? 0;
    state.bossDefeatScale[monster.id] = prev + BOSS_SCALE_PER_KILL;
  }
  progressQuests(state, { kind: "kill", monster });
}

/* ------------------------------------------------------------------ misc helpers */
export function availableQuests(state: GameState, npcId?: string): QuestDef[] {
  return QUESTS_ALL.filter((q) => (!npcId || q.npc === npcId) && questAvailable(state, q));
}

export function activeQuests(state: GameState): QuestDef[] {
  return Object.values(state.quests)
    .filter((q) => q.status === "active" || q.status === "complete")
    .map((q) => QUEST_MAP[q.id])
    .filter(Boolean);
}

export function itemDisplay(id: string): { name: string; rarity: string } {
  const item = ITEM_MAP[id];
  if (item) return { name: item.name, rarity: item.rarity };
  const eq = EQUIP_MAP[id];
  if (eq) return { name: eq.name, rarity: eq.rarity };
  return { name: id, rarity: "common" };
}

export function rarityColor(rarity: string): string {
  return RARITY_META[rarity as keyof typeof RARITY_META]?.color ?? "#9aa4b2";
}

export function monsterName(id: string): string {
  return MONSTER_MAP[id]?.name ?? id;
}

export function stackList(state: GameState): InventoryStack[] {
  return state.inventory;
}
