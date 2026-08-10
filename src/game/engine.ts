import { ALL_LOCATIONS, DIFFICULTY_MOD, DUNGEON_MAP, REGION_MAP, REGIONS } from "@/data/regions";
import { MONSTER_MAP } from "@/data/monsters";
import { ITEM_MAP, stoneForLevel } from "@/data/items";
import { EQUIP_MAP, RARITY_META, equipmentByTier } from "@/data/equipment";
import { RECIPE_MAP } from "@/data/achievements";
import { SKILL_MAP, skillsForClass } from "@/data/skills";
import { REGION_TIER } from "@/data/loot";
import { QUESTS_ALL } from "@/data/quests";
import { computeStats, enhanceCost, enhanceMultiplier, enhanceSuccessChance } from "./formulas";
import { rollLootTable, announceLoot } from "./loot";
import { startCombat, continueDungeon, playerAct, endCombat } from "./combat";
import {
  addItem, clampVitals, countItem, evaluateAchievements, findOwned, fullHeal, gainExp, gainGold, isEquipped,
  notify, progressQuests, pushLog, removeItem, spendGold, syncCollectObjectives,
} from "./state";
import type { DungeonDifficulty, GameState, WorldEventState } from "./types";

/* ------------------------------------------------------------------ travel */
export function canTravel(state: GameState, regionId: string): { ok: boolean; reason: string } {
  const region = REGION_MAP[regionId];
  if (!region) return { ok: false, reason: "Unknown region." };
  if (state.world.currentRegion === regionId) return { ok: false, reason: "You are already here." };
  if (!state.world.unlockedRegions.includes(regionId)) {
    return { ok: false, reason: `Locked — complete the story in ${REGION_MAP[region.connections[0]]?.name ?? "the previous region"} first.` };
  }
  if (state.character.level < region.unlock.level) return { ok: false, reason: `Requires level ${region.unlock.level}.` };
  if (state.currencies.gold < region.travelCost) return { ok: false, reason: `Requires ${region.travelCost.toLocaleString()} gold for passage.` };
  return { ok: true, reason: "" };
}

export function travel(state: GameState, regionId: string): { ok: boolean; message: string } {
  const check = canTravel(state, regionId);
  if (!check.ok) return { ok: false, message: check.reason };
  const region = REGION_MAP[regionId];
  spendGold(state, region.travelCost);
  state.world.currentRegion = regionId;
  state.world.currentLocation = null;
  if (!state.world.discoveredLocations.includes(region.locations[0].id)) {
    state.world.discoveredLocations.push(region.locations[0].id);
  }
  state.stats.regionsVisited = state.world.unlockedRegions.length;
  pushLog(state, `Travelled to ${region.name}.`, "system");
  notify("Arrived", region.name, "system");
  evaluateAchievements(state);
  return { ok: true, message: `You arrive in ${region.name}.` };
}

/* ------------------------------------------------------------------ exploration */
export type ExploreOutcome =
  | { kind: "combat"; monsterId: string; elite: boolean }
  | { kind: "gather"; itemId: string; qty: number; text: string }
  | { kind: "treasure"; gold: number; text: string }
  | { kind: "event" }
  | { kind: "discovery"; text: string }
  | { kind: "empty"; text: string };

const FLAVOUR_EMPTY = [
  "You sweep the area and find only churned earth and old tracks.",
  "Nothing moves. Somehow that is worse.",
  "You find a cold campfire and three sets of boots. No feet.",
  "The wind changes. Whatever was here has decided against it.",
  "You cover ground quickly and find nothing worth the effort.",
];

const EVENTS: WorldEventState[] = [
  {
    id: "ev_rustle", title: "Something In The Brush",
    text: "Branches shift twenty paces off the path, at roughly shoulder height. Whatever it is, it stopped when you did.",
    choices: [
      { id: "investigate", label: "Investigate the noise", outcome: "ambush" },
      { id: "leave", label: "Walk away quietly", outcome: "leave" },
    ],
  },
  {
    id: "ev_cache", title: "A Buried Cache",
    text: "A corner of oilcloth pokes from the soil. Someone buried this in a hurry and never came back for it.",
    choices: [
      { id: "dig", label: "Dig it up", outcome: "treasure" },
      { id: "leave", label: "Leave it buried", outcome: "leave" },
    ],
  },
  {
    id: "ev_pedlar", title: "A Pedlar On The Road",
    text: "A hooded trader with an overloaded mule. He does not ask your name, which is polite of him.",
    choices: [
      { id: "trade", label: "Trade with him (500g for supplies)", outcome: "merchant" },
      { id: "leave", label: "Nod and keep walking", outcome: "leave" },
    ],
  },
  {
    id: "ev_shrine", title: "A Wayside Shrine",
    text: "A stone bowl, a stub of candle, and a carving worn past recognition. It is still warm.",
    choices: [
      { id: "pray", label: "Leave an offering (200g)", outcome: "blessing" },
      { id: "loot", label: "Take the offerings left by others", outcome: "curse" },
      { id: "leave", label: "Pass by respectfully", outcome: "leave" },
    ],
  },
  {
    id: "ev_survivor", title: "A Survivor",
    text: "Someone is sitting against a rock with a wound they have clearly stopped worrying about.",
    choices: [
      { id: "help", label: "Share a potion and directions", outcome: "reward" },
      { id: "question", label: "Ask what did this", outcome: "lore" },
      { id: "leave", label: "You have your own problems", outcome: "leave" },
    ],
  },
  {
    id: "ev_bones", title: "A Ring Of Bones",
    text: "Arranged deliberately. Some of them are recent. All of them point inward.",
    choices: [
      { id: "enter", label: "Step into the ring", outcome: "rare" },
      { id: "leave", label: "Absolutely not", outcome: "leave" },
    ],
  },
];

/* ------------------------------------------------------- unique quest offers
 * From the 3rd region onward, a random unique quest can surface while
 * exploring. It is added to the offering NPC's dialogue and the Quest log
 * "available" list so the player can choose to accept it (respecting the
 * active-quest cap). Each region's unique quest is offered at most once.
 */
function maybeOfferUniqueQuest(state: GameState): boolean {
  const region = REGION_MAP[state.world.currentRegion];
  if (!region || region.order < 3) return false; // 3rd region = cairnfall
  const candidates = QUESTS_ALL.filter(
    (q) => q.type === "unique" && q.region === region.id && !state.quests[q.id],
  );
  if (!candidates.length) return false;
  // ~18% chance per exploration in eligible regions.
  if (Math.random() > 0.18) return false;
  const q = candidates[Math.floor(Math.random() * candidates.length)];
  state.pendingUniqueQuest = q.id;
  notify("RARE OPPORTUNITY", `${q.title} — a unique quest has surfaced near ${region.name}.`, "quest");
  pushLog(state, `A unique quest surfaces: ${q.title}.`, "quest");
  return true;
}

export function explore(state: GameState, locationId: string): ExploreOutcome {
  const loc = ALL_LOCATIONS[locationId];
  if (!loc) return { kind: "empty", text: "There is nothing here." };
  state.world.currentLocation = locationId;
  if (!state.world.discoveredLocations.includes(locationId)) {
    state.world.discoveredLocations.push(locationId);
    notify("Location Discovered", loc.name, "system");
  }
  progressQuests(state, { kind: "explore", locationId });

  const roll = Math.random();
  if (roll < 0.62) {
    const elite = Math.random() < loc.eliteChance && (loc.elites?.length ?? 0) > 0;
    const pool = elite ? loc.elites! : loc.monsters;
    const monsterId = pool[Math.floor(Math.random() * pool.length)];
    if (monsterId && MONSTER_MAP[monsterId]) {
      startCombat(state, monsterId, { context: "explore" });
      return { kind: "combat", monsterId, elite };
    }
  }
  if (roll < 0.78 && loc.gather?.length) {
    const itemId = loc.gather[Math.floor(Math.random() * loc.gather.length)];
    const qty = 1 + Math.floor(Math.random() * 3);
    if (addItem(state, itemId, qty)) {
      state.stats.itemsLooted += qty;
      progressQuests(state, { kind: "collect", itemId });
      const name = ITEM_MAP[itemId]?.name ?? itemId;
      pushLog(state, `Gathered ${name} ×${qty}.`, "loot");
      return { kind: "gather", itemId, qty, text: `You work the area and recover ${name} ×${qty}.` };
    }
  }
  if (roll < 0.86) {
    const tier = REGION_TIER[loc.region] ?? 1;
    const gold = Math.round((30 + Math.pow(tier, 2.4) * 45) * (0.7 + Math.random()));
    gainGold(state, gold);
    pushLog(state, `Found ${gold.toLocaleString()} gold while exploring.`, "loot");
    return { kind: "treasure", gold, text: `You turn up a purse worth ${gold.toLocaleString()} gold.` };
  }
  if (roll < 0.94) {
    // From the 3rd region (cairnfall) onward, exploring can randomly surface a
    // unique quest offer — a one-time opportunity from a local NPC.
    if (maybeOfferUniqueQuest(state)) {
      return { kind: "discovery", text: "A rare opportunity presents itself — check the town NPCs." };
    }
    const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    state.pendingEvent = { ...ev };
    return { kind: "event" };
  }
  if (roll < 0.97 && loc.discovery) {
    state.stats.eventsSeen += 1;
    const text = `You uncover something worth recording: ${loc.discovery.replace("disc_", "").replace(/_/g, " ")}.`;
    pushLog(state, text, "system");
    return { kind: "discovery", text };
  }
  return { kind: "empty", text: FLAVOUR_EMPTY[Math.floor(Math.random() * FLAVOUR_EMPTY.length)] };
}

export function resolveEvent(state: GameState, choiceId: string): string {
  const ev = state.pendingEvent;
  if (!ev) return "";
  const choice = ev.choices.find((c) => c.id === choiceId);
  state.pendingEvent = null;
  state.stats.eventsSeen += 1;
  if (!choice) return "";
  const region = REGION_MAP[state.world.currentRegion];
  const tier = REGION_TIER[region.id] ?? 1;
  const loc = state.world.currentLocation ? ALL_LOCATIONS[state.world.currentLocation] : null;

  switch (choice.outcome) {
    case "ambush": {
      const pool = loc?.elites?.length ? loc.elites : loc?.monsters ?? region.locations[0].monsters;
      const monsterId = pool[Math.floor(Math.random() * pool.length)];
      startCombat(state, monsterId, { context: "event" });
      return "It was waiting for exactly this. Combat!";
    }
    case "treasure": {
      const gold = Math.round((80 + Math.pow(tier, 2.5) * 90) * (0.8 + Math.random()));
      gainGold(state, gold);
      const loot = rollLootTable(state, `lt_${region.id}_elite`, 0.1, 0.7);
      announceLoot(state, loot);
      return `The cache holds ${gold.toLocaleString()} gold and a few things worth carrying.`;
    }
    case "merchant": {
      if (!spendGold(state, 500)) return "He looks at your purse, then at you, and shrugs.";
      const stone = stoneForLevel(Math.min(20, Math.floor(state.character.level / 5)));
      addItem(state, stone, 2);
      addItem(state, tier < 4 ? "potion_lesser_health" : tier < 7 ? "potion_greater_health" : "potion_grand_health", 3);
      return "You trade. His prices are fair, which is the most suspicious thing about him.";
    }
    case "blessing": {
      if (!spendGold(state, 200)) return "You have nothing to leave. The bowl does not seem offended.";
      const exp = Math.round(60 + Math.pow(state.character.level, 2.1) * 4);
      gainExp(state, exp);
      fullHeal(state);
      return `Warmth, briefly. You are fully restored and gain ${exp.toLocaleString()} EXP.`;
    }
    case "curse": {
      const stolen = Math.round(200 + Math.pow(tier, 2.2) * 60);
      gainGold(state, stolen);
      const stats = computeStats(state).total;
      state.character.hp = Math.max(1, Math.round(state.character.hp - stats.hp * 0.25));
      return `You take ${stolen.toLocaleString()} gold in coin and offerings. Something takes a quarter of your blood in exchange.`;
    }
    case "reward": {
      if (countItem(state, "potion_minor_health") > 0) removeItem(state, "potion_minor_health", 1);
      const gold = Math.round(150 + Math.pow(tier, 2.3) * 70);
      gainGold(state, gold);
      state.currencies.shards += 1;
      return `They press ${gold.toLocaleString()} gold and a shard into your hand and walk east. You do not watch them go.`;
    }
    case "lore": {
      const exp = Math.round(100 + Math.pow(state.character.level, 2.2) * 5);
      gainExp(state, exp);
      return `They describe it in detail. You wish they hadn't, but you learn something. +${exp.toLocaleString()} EXP.`;
    }
    case "rare": {
      const pool = region.locations.flatMap((l) => l.elites ?? []);
      if (pool.length) {
        startCombat(state, pool[Math.floor(Math.random() * pool.length)], { context: "event", statMult: 1.2 });
        return "The ring was a summoning circle. It has been waiting for a volunteer.";
      }
      return "Nothing happens. You feel faintly foolish.";
    }
    default:
      return "You leave it alone. Not every thread needs pulling.";
  }
}

/* ------------------------------------------------------------------ dungeons */
export function startDungeon(state: GameState, dungeonId: string, difficulty: DungeonDifficulty): { ok: boolean; message: string } {
  const d = DUNGEON_MAP[dungeonId];
  if (!d) return { ok: false, message: "Unknown dungeon." };
  if (state.character.level < d.levelReq) return { ok: false, message: `Requires level ${d.levelReq}.` };
  if (difficulty === "hard" && (state.world.dungeonClears[dungeonId] ?? 0) < 1) {
    return { ok: false, message: "Clear this dungeon on Normal first." };
  }
  if (difficulty === "nightmare" && (state.world.dungeonClears[dungeonId] ?? 0) < 3) {
    return { ok: false, message: "Clear this dungeon three times before attempting Nightmare." };
  }
  const queue: string[] = [];
  for (const wave of d.waves) {
    const pick = wave.monsters[Math.floor(Math.random() * wave.monsters.length)];
    if (pick) queue.push(pick);
  }
  if (d.miniBoss) queue.push(d.miniBoss);
  queue.push(d.boss);
  const mult = DIFFICULTY_MOD[difficulty].stat;
  startCombat(state, queue[0], {
    context: "dungeon",
    statMult: mult,
    dungeon: { id: dungeonId, difficulty, index: 0, total: queue.length, queue },
  });
  pushLog(state, `Entered ${d.name} (${DIFFICULTY_MOD[difficulty].label}).`, "system");
  return { ok: true, message: `You descend into ${d.name}.` };
}

/* ------------------------------------------------------------------ endless rift */
export function startRift(state: GameState, wave = 1): { ok: boolean; message: string } {
  const pool = REGIONS.filter((r) => state.world.unlockedRegions.includes(r.id)).flatMap((r) =>
    r.locations.flatMap((l) => [...l.monsters, ...(l.elites ?? [])]),
  );
  if (!pool.length) return { ok: false, message: "Nothing to fight yet." };
  const monsterId = pool[Math.floor(Math.random() * pool.length)];
  const mult = 1 + wave * 0.22;
  startCombat(state, monsterId, { context: "rift", statMult: mult, rift: { wave } });
  if (wave > state.world.riftBest) {
    state.world.riftBest = wave;
    evaluateAchievements(state);
  }
  return { ok: true, message: `Everdark Rift — fold ${wave}.` };
}

/* ------------------------------------------------------------------ shops */
export function shopEquipmentStock(regionId: string): string[] {
  const tier = REGION_TIER[regionId] ?? 1;
  const day = Math.floor(Date.now() / 86400000);
  const pool = [...equipmentByTier(tier), ...equipmentByTier(Math.max(1, tier - 1))].filter(
    (e) => e.rarity !== "legendary" && e.rarity !== "mythic",
  );
  const picks: string[] = [];
  for (let i = 0; i < 8 && pool.length; i++) {
    const idx = (day * 31 + i * 7919 + tier * 104729) % pool.length;
    picks.push(pool[idx].id);
  }
  return Array.from(new Set(picks));
}

export function buyItem(state: GameState, itemId: string, qty = 1, discount = 0): { ok: boolean; message: string } {
  const apply = (base: number) => Math.max(1, Math.round(base * (1 - Math.min(0.2, discount))));
  const item = ITEM_MAP[itemId];
  if (item) {
    const cost = apply(item.value * 1.35) * qty;
    if (!spendGold(state, cost)) return { ok: false, message: "Not enough gold." };
    addItem(state, itemId, qty);
    progressQuests(state, { kind: "collect", itemId });
    pushLog(state, `Bought ${item.name} ×${qty} for ${cost.toLocaleString()} gold.`, "system");
    return { ok: true, message: `Purchased ${item.name} ×${qty}.` };
  }
  const eq = EQUIP_MAP[itemId];
  if (eq) {
    const cost = apply(eq.value * 1.5);
    if (!spendGold(state, cost)) return { ok: false, message: "Not enough gold." };
    const owned = { uid: "", defId: eq.id };
    void owned;
    const added = addEquipmentSafe(state, eq.id);
    if (!added) return { ok: false, message: "Inventory full." };
    pushLog(state, `Bought ${eq.name} for ${cost.toLocaleString()} gold.`, "equipment");
    return { ok: true, message: `Purchased ${eq.name}.` };
  }
  return { ok: false, message: "Item unavailable." };
}

function addEquipmentSafe(state: GameState, defId: string): boolean {
  if (state.bag.length + state.inventory.length >= 140) {
    notify("Inventory Full", "Sell or salvage something first.", "danger");
    return false;
  }
  state.bag.push({ uid: `e${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`, defId, enhance: 0, durability: 100 });
  return true;
}

export function sellItem(state: GameState, itemId: string, qty = 1): { ok: boolean; message: string } {
  const item = ITEM_MAP[itemId];
  if (!item) return { ok: false, message: "Cannot sell that." };
  if (item.category === "quest") return { ok: false, message: "Quest items cannot be sold." };
  if (!removeItem(state, itemId, qty)) return { ok: false, message: "You do not have that many." };
  const value = Math.max(1, Math.round(item.value * 0.55)) * qty;
  gainGold(state, value);
  return { ok: true, message: `Sold ${item.name} ×${qty} for ${value.toLocaleString()} gold.` };
}

/** Consume a usable item outside of combat. (Not a React hook — named to avoid the `use*` convention.) */
export function consumeItem(state: GameState, itemId: string): { ok: boolean; message: string } {
  const item = ITEM_MAP[itemId];
  if (!item?.use) return { ok: false, message: "Nothing happens." };
  if (!removeItem(state, itemId, 1)) return { ok: false, message: "You have none left." };
  const stats = computeStats(state).total;
  const parts: string[] = [];
  if (item.use.heal || item.use.healPct) {
    const before = state.character.hp;
    state.character.hp = Math.min(stats.hp, state.character.hp + (item.use.heal ?? 0) + stats.hp * (item.use.healPct ?? 0));
    parts.push(`+${Math.round(state.character.hp - before).toLocaleString()} HP`);
  }
  if (item.use.mana || item.use.manaPct) {
    const before = state.character.mp;
    state.character.mp = Math.min(stats.mp, state.character.mp + (item.use.mana ?? 0) + stats.mp * (item.use.manaPct ?? 0));
    parts.push(`+${Math.round(state.character.mp - before).toLocaleString()} MP`);
  }
  if (item.use.exp) {
    const exp = Math.round(item.use.exp * (1 + state.character.level * 0.35));
    gainExp(state, exp);
    parts.push(`+${exp.toLocaleString()} EXP`);
  }
  state.character.hp = Math.round(state.character.hp);
  state.character.mp = Math.round(state.character.mp);
  pushLog(state, `Used ${item.name}. ${parts.join(", ")}`, "system");
  return { ok: true, message: `${item.name}: ${parts.join(", ") || "used"}.` };
}

/* ------------------------------------------------------------------ enhancement */
export function enhance(state: GameState, uid: string, usePreserve: boolean): { ok: boolean; message: string; success?: boolean } {
  const owned = findOwned(state, uid);
  if (!owned) return { ok: false, message: "Item not found." };
  const def = EQUIP_MAP[owned.defId];
  if (!def) return { ok: false, message: "Unknown item." };
  if (owned.enhance >= 25) return { ok: false, message: "This item has reached the limit of what metal can hold." };
  const { gold, stones } = enhanceCost(def.tier, owned.enhance);
  const stoneId = stoneForLevel(owned.enhance);
  if (state.currencies.gold < gold) return { ok: false, message: `Requires ${gold.toLocaleString()} gold.` };
  if (countItem(state, stoneId) < stones) return { ok: false, message: `Requires ${stones}× ${ITEM_MAP[stoneId].name}.` };
  if (usePreserve && countItem(state, "charm_preserve") < 1) return { ok: false, message: "No Preservation Charm available." };

  spendGold(state, gold);
  removeItem(state, stoneId, stones);
  state.stats.enhanceAttempts += 1;

  const pity = owned.pity ?? 0;
  const chance = enhanceSuccessChance(owned.enhance, pity);
  if (Math.random() < chance) {
    owned.enhance += 1;
    owned.pity = 0; // streak broken by success
    state.stats.enhanceSuccess += 1;
    state.stats.highestEnhance = Math.max(state.stats.highestEnhance, owned.enhance);
    progressQuests(state, { kind: "enhance", level: owned.enhance });
    pushLog(state, `Enhanced ${def.name} to +${owned.enhance}.`, "equipment");
    if (owned.enhance % 5 === 0) notify("ENHANCEMENT", `${def.name} reached +${owned.enhance}!`, "loot");
    evaluateAchievements(state);
    clampVitals(state);
    return { ok: true, success: true, message: `Success — ${def.name} is now +${owned.enhance}.` };
  }

  // Failure. Every failure raises the odds of the next attempt (momentum/pity).
  owned.pity = pity + 1;
  const nextChance = Math.round(enhanceSuccessChance(owned.enhance, owned.pity) * 100);

  if (usePreserve) {
    removeItem(state, "charm_preserve", 1);
    pushLog(state, `Enhancement failed on ${def.name}; the charm held it at +${owned.enhance}. Next attempt: ${nextChance}%.`, "equipment");
    clampVitals(state);
    return { ok: true, success: false, message: `Failed — the Preservation Charm held +${owned.enhance}. Momentum raises the next attempt to ${nextChance}%.` };
  }

  // Punishment: the enhancement level drops by one (never below +0).
  if (owned.enhance > 0) {
    owned.enhance -= 1;
    pushLog(state, `Enhancement failed. ${def.name} slipped to +${owned.enhance}. Next attempt: ${nextChance}%.`, "equipment");
    clampVitals(state);
    return { ok: true, success: false, message: `Failed — ${def.name} slipped to +${owned.enhance}. Momentum raises the next attempt to ${nextChance}%.` };
  }

  pushLog(state, `Enhancement failed on ${def.name}. Next attempt: ${nextChance}%.`, "equipment");
  clampVitals(state);
  return { ok: true, success: false, message: `Failed — the metal refused. Momentum raises the next attempt to ${nextChance}%.` };
}

export function reforge(state: GameState, uid: string): { ok: boolean; message: string } {
  const owned = findOwned(state, uid);
  if (!owned) return { ok: false, message: "Item not found." };
  const def = EQUIP_MAP[owned.defId];
  if (!def) return { ok: false, message: "Unknown item." };
  if (countItem(state, "dust_reforge") < 1) return { ok: false, message: "Requires 1× Reforging Dust." };
  const cost = Math.round(def.value * 0.4);
  if (!spendGold(state, cost)) return { ok: false, message: `Requires ${cost.toLocaleString()} gold.` };
  removeItem(state, "dust_reforge", 1);
  const budget = Math.round(6 * Math.pow(def.tier, 1.9) * RARITY_META[def.rarity].mult);
  const keys = ["attack", "magicAttack", "defense", "magicDefense", "hp", "accuracy", "evasion"] as const;
  const rolled: Record<string, number> = {};
  const picks = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < picks; i++) {
    const key = keys[Math.floor(Math.random() * keys.length)];
    rolled[key] = (rolled[key] ?? 0) + Math.round((budget / picks) * (0.6 + Math.random() * 0.9) * (key === "hp" ? 2.6 : 1));
  }
  owned.rolled = rolled;
  pushLog(state, `Reforged ${def.name}.`, "equipment");
  clampVitals(state);
  return { ok: true, message: `Reforged: ${Object.entries(rolled).map(([k, v]) => `+${v} ${k}`).join(", ")}.` };
}

export function repairAll(state: GameState): { ok: boolean; message: string } {
  const damaged = state.bag.filter((b) => b.durability < 100);
  if (!damaged.length) return { ok: false, message: "Nothing needs repair." };
  const cost = damaged.reduce((n, b) => n + Math.round((100 - b.durability) * (EQUIP_MAP[b.defId]?.tier ?? 1) * 6), 0);
  if (!spendGold(state, cost)) return { ok: false, message: `Repairs cost ${cost.toLocaleString()} gold.` };
  damaged.forEach((b) => (b.durability = 100));
  return { ok: true, message: `Repaired ${damaged.length} items for ${cost.toLocaleString()} gold.` };
}

/* ------------------------------------------------------------------ crafting */
export function craft(state: GameState, recipeId: string): { ok: boolean; message: string } {
  const r = RECIPE_MAP[recipeId];
  if (!r) return { ok: false, message: "Unknown recipe." };
  if (state.character.level < r.levelReq) return { ok: false, message: `Requires level ${r.levelReq}.` };
  for (const m of r.materials) {
    if (countItem(state, m.id) < m.qty) return { ok: false, message: `Missing ${ITEM_MAP[m.id]?.name ?? m.id} ×${m.qty - countItem(state, m.id)}.` };
  }
  if (state.currencies.gold < r.gold) return { ok: false, message: `Requires ${r.gold.toLocaleString()} gold.` };
  spendGold(state, r.gold);
  for (const m of r.materials) removeItem(state, m.id, m.qty);
  if (r.output.kind === "item") addItem(state, r.output.id, r.output.qty);
  else addEquipmentSafe(state, r.output.id);
  state.stats.crafted += r.output.qty;
  progressQuests(state, { kind: "craft", itemId: r.output.id });
  progressQuests(state, { kind: "collect", itemId: r.output.id });
  syncAllCollect(state);
  evaluateAchievements(state);
  const name = ITEM_MAP[r.output.id]?.name ?? EQUIP_MAP[r.output.id]?.name ?? r.output.id;
  pushLog(state, `Crafted ${name} ×${r.output.qty}.`, "system");
  return { ok: true, message: `Crafted ${name} ×${r.output.qty}.` };
}

export function syncAllCollect(state: GameState) {
  for (const id of Object.keys(state.quests)) syncCollectObjectives(state, id);
}

/* ------------------------------------------------------------------ skills */
export function learnSkill(state: GameState, skillId: string): { ok: boolean; message: string } {
  const skill = SKILL_MAP[skillId];
  if (!skill) return { ok: false, message: "Unknown skill." };
  if (skill.classId !== state.character.classId) return { ok: false, message: "Another discipline's technique." };
  if (state.skills[skillId]) return { ok: false, message: "Already learned." };
  if (state.character.level < skill.levelReq) return { ok: false, message: `Requires level ${skill.levelReq}.` };
  if (state.character.skillPoints < 1) return { ok: false, message: "No skill points remaining." };
  state.character.skillPoints -= 1;
  state.skills[skillId] = 1;
  notify("Skill Learned", skill.name, "level");
  pushLog(state, `Learned skill: ${skill.name}.`, "system");
  return { ok: true, message: `${skill.name} learned.` };
}

export function upgradeSkill(state: GameState, skillId: string): { ok: boolean; message: string } {
  const skill = SKILL_MAP[skillId];
  const cur = state.skills[skillId] ?? 0;
  if (!skill || cur <= 0) return { ok: false, message: "Skill not learned." };
  if (cur >= skill.maxLevel) return { ok: false, message: "Already mastered." };
  const gold = Math.round(skill.upgradeGold * Math.pow(1.5, cur - 1));
  const shards = skill.upgradeShards + Math.floor(cur / 2);
  if (state.currencies.gold < gold) return { ok: false, message: `Requires ${gold.toLocaleString()} gold.` };
  if (state.currencies.shards < shards) return { ok: false, message: `Requires ${shards} training shards.` };
  spendGold(state, gold);
  state.currencies.shards -= shards;
  state.skills[skillId] = cur + 1;
  pushLog(state, `${skill.name} upgraded to level ${cur + 1}.`, "system");
  clampVitals(state);
  return { ok: true, message: `${skill.name} is now level ${cur + 1}.` };
}

export function allocateAttribute(state: GameState, attr: keyof GameState["character"]["allocated"]): boolean {
  if (state.character.attributePoints < 1) return false;
  state.character.attributePoints -= 1;
  state.character.allocated[attr] += 1;
  clampVitals(state);
  return true;
}

/** Apply a whole staged allocation at once, after the player confirms. */
export function commitAttributes(
  state: GameState,
  pending: Partial<Record<keyof GameState["character"]["allocated"], number>>,
): { ok: boolean; message: string } {
  const total = Object.values(pending).reduce((n, v) => n + (v ?? 0), 0);
  if (total <= 0) return { ok: false, message: "Nothing to confirm." };
  if (total > state.character.attributePoints) return { ok: false, message: "Not enough attribute points." };
  for (const [k, v] of Object.entries(pending) as [keyof GameState["character"]["allocated"], number][]) {
    if (v > 0) state.character.allocated[k] += v;
  }
  state.character.attributePoints -= total;
  clampVitals(state);
  pushLog(state, `Attributes confirmed (+${total} allocated).`, "system");
  return { ok: true, message: `Confirmed — ${total} attribute point${total > 1 ? "s" : ""} applied.` };
}

export function availableSkills(state: GameState) {
  return skillsForClass(state.character.classId);
}

/* ------------------------------------------------------------------ services */
export function healAtNpc(state: GameState): string {
  fullHeal(state);
  return "You rest. HP and MP fully restored.";
}

/* ------------------------------------------------------------------ idle */
export interface IdleReport {
  seconds: number;
  kills: number;
  exp: number;
  gold: number;
  items: { id: string; qty: number }[];
}

export function computeIdle(state: GameState): IdleReport | null {
  const now = Date.now();
  const elapsed = Math.floor((now - state.lastSeen) / 1000);
  if (elapsed < 120) return null;
  const capped = Math.min(elapsed, 8 * 3600);
  const region = REGION_MAP[state.world.currentRegion];
  const pool = region.locations.flatMap((l) => l.monsters);
  if (!pool.length) return null;
  const sample = pool.map((id) => MONSTER_MAP[id]).filter(Boolean);
  const avgExp = sample.reduce((n, m) => n + m.exp, 0) / sample.length;
  const avgGold = sample.reduce((n, m) => n + m.gold, 0) / sample.length;
  const killsPerHour = 26;
  const kills = Math.floor((capped / 3600) * killsPerHour);
  if (kills <= 0) return null;
  const efficiency = 0.45;
  const exp = Math.round(kills * avgExp * efficiency);
  const gold = Math.round(kills * avgGold * efficiency);
  const items: { id: string; qty: number }[] = [];
  const mat = region.resources[0];
  if (mat) items.push({ id: mat, qty: Math.max(1, Math.floor(kills * 0.35)) });
  return { seconds: capped, kills, exp, gold, items };
}

export function claimIdle(state: GameState, report: IdleReport) {
  gainExp(state, report.exp);
  gainGold(state, report.gold);
  for (const it of report.items) {
    addItem(state, it.id, it.qty);
    progressQuests(state, { kind: "collect", itemId: it.id });
  }
  state.stats.monsterKills += report.kills;
  state.lastSeen = Date.now();
  pushLog(state, `Offline patrol: ${report.kills} kills, ${report.exp.toLocaleString()} EXP, ${report.gold.toLocaleString()} gold.`, "system");
  evaluateAchievements(state);
}

/* ------------------------------------------------------------------ auto-hunt
 * Automatic hunting becomes available at level 20 (toggle in Settings). While
 * active it continuously explores the current region and fights with a simple
 * AI rotation. If the player dies, auto-hunt switches itself OFF.
 *
 * At level 30, "auto-descend" unlocks: when auto-hunt is running and the
 * Everdark Rift combat ends in victory, the next fold is entered automatically.
 */
export const AUTO_HUNT_LEVEL = 20;
export const AUTO_DESCEND_LEVEL = 30;

/** One action of the auto-hunt AI — attack / skill / defend / heal — with visible back-and-forth. */
export function autoHuntCombatTick(state: GameState): "victory" | "defeat" | "continue" | "stall" {
  const c = state.combat;
  if (!c?.active) return "stall";
  if (!c.autoHunted) return "stall";

  const stats = computeStats(state).total;
  const killsBefore = state.stats.monsterKills;

  // Heal when low.
  const potion = state.inventory.find((i) => ITEM_MAP[i.id]?.use?.heal || ITEM_MAP[i.id]?.use?.healPct);
  if (state.character.hp / stats.hp < 0.38 && potion) {
    consumeItem(state, potion.id);
    return "continue";
  }

  // Use a random usable skill if available.
  const usable = Object.entries(state.skills)
    .map(([id, lvl]) => ({ def: SKILL_MAP[id], lvl }))
    .filter(
      (s) =>
        s.def?.type === "active" &&
        (c.cooldowns[s.def.id] ?? 0) <= 0 &&
        state.character.mp >= s.def.mpCost + s.def.mpPerLevel * (s.lvl - 1),
    )
    .sort((a, b) => (b.def.effect?.power ?? 0) - (a.def.effect?.power ?? 0));

  // 22% chance to brace (defend) when HP is middling — gives the fight a
  // visible rhythm of attack ↔ defend instead of just spamming attack.
  const shouldDefend = state.character.hp / stats.hp < 0.68 && state.character.hp / stats.hp > 0.32 && Math.random() < 0.22;

  if (shouldDefend) {
    playerAct(state, { type: "defend" });
  } else if (usable.length && Math.random() < 0.72) {
    // Prefer skills, but not 100% — keeps some basic attacks visible too.
    playerAct(state, { type: "skill", id: usable[0].def.id });
  } else {
    playerAct(state, { type: "attack" });
  }

  // Combat may have ended inside playerAct (via enemy turn / DoT).
  const ended = state.combat ? state.combat.result : c.result;
  if (ended === "victory") {
    state.stats.autoHuntKillCount += state.stats.monsterKills - killsBefore + 1;
    return "victory";
  }
  if (ended === "defeat") {
    state.settings.autoHunt = false;
    notify("Auto Hunt Stopped", "You fell in battle. Auto-hunt is disabled — toggle it back on when ready.", "danger");
    pushLog(state, "Auto-hunt stopped: you were defeated.", "system");
    return "defeat";
  }
  return "continue";
}

/** Resolve an entire combat instantly (used by offline sims, not live auto-hunt). */
export function resolveCombatAI(state: GameState): "victory" | "defeat" | "stall" {
  const c = state.combat;
  if (!c) return "stall";
  if (!c.autoHunted) return "stall";
  const killsBefore = state.stats.monsterKills;
  let guard = 0;
  while (state.combat?.active && guard++ < 150) {
    const r = autoHuntCombatTick(state);
    if (r === "victory" || r === "defeat") break;
  }
  const result = (state.combat?.result ?? c.result) as "victory" | "defeat" | "stall";
  if (result === "victory") {
    const gained = state.stats.monsterKills - killsBefore;
    if (gained <= 0) state.stats.autoHuntKillCount += 1;
  }
  return result ?? "stall";
}

/** One auto-hunt step: if in combat do one action, otherwise explore.
 *  The fight is NOT resolved instantly — the monster stays at full HP on the
 *  first frame and loses health visibly turn by turn.
 */
export function autoHuntStep(state: GameState): { action: string } {
  const cur = state.combat;

  if (cur) {
    if (cur.active) {
      const r = autoHuntCombatTick(state);
      if (r === "victory") return { action: "won" };
      if (r === "defeat") return { action: "died" };
      return { action: r === "continue" ? "fighting" : "stalled" };
    }
    // A rift victory can chain straight into the next fold before we clear it.
    if (autoDescendRift(state)) {
      return { action: `descended to rift fold ${state.combat?.rift?.wave ?? "?"}` };
    }
    // Finished battle still lingering (victory/defeat/fled) — clear it so we
    // can move on. This prevents the new-combat-overwritten-by-old-timeout bug
    // and makes the monster portrait not stick at 0 HP.
    endCombat(state);
    return { action: "cleared finished battle" };
  }

  // With auto-descend on, auto-hunt runs the Everdark Rift instead of the
  // open region — that is what the feature is for.
  if (autoDescendEnabled(state)) {
    const r = startRift(state, 1);
    if (r.ok) {
      if (state.combat) state.combat.autoHunted = true;
      return { action: "entered the Everdark Rift" };
    }
  }

  const region = REGION_MAP[state.world.currentRegion];
  const loc = region.locations[Math.floor(Math.random() * region.locations.length)];
  const outcome = explore(state, loc.id);

  if (outcome.kind === "combat") {
    // Mark as auto-hunted but do NOT fight yet — let the portrait render at
    // full HP first. The next tick will perform the first attack.
    if (state.combat) state.combat.autoHunted = true;
    return { action: `encountered ${MONSTER_MAP[outcome.monsterId]?.name ?? "a monster"}` };
  }
  if (outcome.kind === "gather") return { action: "gathered materials" };
  if (outcome.kind === "event") {
    const ev = state.pendingEvent;
    if (ev) {
      const good = ev.choices.find((ch) => ch.outcome !== "leave") ?? ev.choices[0];
      resolveEvent(state, good.id);
      return { action: `handled "${ev.title}"` };
    }
  }
  if (outcome.kind === "discovery") return { action: "made a discovery" };
  return { action: "explored" };
}

/** Call after a rift victory — auto-descends when unlocked and enabled. */
/** True when the player has unlocked auto-descend and switched it on. */
export function autoDescendEnabled(state: GameState): boolean {
  return Boolean(state.settings.autoDescend) && state.character.level >= AUTO_DESCEND_LEVEL;
}

export function autoDescendRift(state: GameState): boolean {
  if (!autoDescendEnabled(state)) return false;
  const c = state.combat;
  if (!c?.rift || c.active || c.result !== "victory") return false;
  const next = (c.rift?.wave ?? 1) + 1;
  startRift(state, next);
  if (state.combat) state.combat.autoHunted = true;
  pushLog(state, `Auto-descend: entering rift fold ${next}.`, "system");
  return true;
}

/* ------------------------------------------------------------------ misc */
export function regionProgress(state: GameState, regionId: string): number {
  const region = REGION_MAP[regionId];
  if (!region) return 0;
  const found = region.locations.filter((l) => state.world.discoveredLocations.includes(l.id)).length;
  const bossDone = region.bosses.filter((b) => (state.world.bossDefeats[b] ?? 0) > 0).length;
  return Math.round(((found / region.locations.length) * 0.6 + (bossDone / Math.max(1, region.bosses.length)) * 0.4) * 100);
}

export function equippedList(state: GameState) {
  return Object.entries(state.equipped)
    .map(([slot, uid]) => ({ slot, owned: uid ? findOwned(state, uid) : undefined }))
    .filter((x) => x.owned && !isEquipped(state, ""));
}

export function enhancePreview(state: GameState, uid: string) {
  const owned = findOwned(state, uid);
  if (!owned) return null;
  const def = EQUIP_MAP[owned.defId];
  if (!def) return null;
  return {
    current: enhanceMultiplier(owned.enhance),
    next: enhanceMultiplier(owned.enhance + 1),
    chance: enhanceSuccessChance(owned.enhance, owned.pity ?? 0),
    baseChance: enhanceSuccessChance(owned.enhance, 0),
    pity: owned.pity ?? 0,
    cost: enhanceCost(def.tier, owned.enhance),
    stone: stoneForLevel(owned.enhance),
  };
}
