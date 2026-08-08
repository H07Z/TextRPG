import { LOOT_TABLES } from "@/data/loot";
import { EQUIP_MAP, equipmentByTier } from "@/data/equipment";
import { ITEM_MAP } from "@/data/items";
import { addEquipment, addItem, notify, pushLog } from "./state";
import type { BattleRewards, GameState, Rarity } from "./types";

export interface RolledLoot {
  items: { id: string; qty: number; name: string; rarity: Rarity }[];
  equipment: { uid: string; name: string; rarity: Rarity }[];
}

/** Luck slightly improves rare drops without breaking the curve. */
export function rollLootTable(state: GameState, tableId: string, luckBonus = 0, quantityMult = 1): RolledLoot {
  const table = LOOT_TABLES[tableId];
  const out: RolledLoot = { items: [], equipment: [] };
  if (!table) return out;

  for (const entry of table.entries) {
    const rareish = entry.rarity === "rare" || entry.rarity === "epic" || entry.rarity === "legendary" || entry.rarity === "mythic";
    const chance = entry.chance * (rareish ? 1 + luckBonus : 1) * quantityMult;
    if (Math.random() > Math.min(0.95, chance)) continue;

    if (entry.kind === "item") {
      const qty = Math.max(1, Math.round((entry.min + Math.floor(Math.random() * (entry.max - entry.min + 1))) * quantityMult));
      const def = ITEM_MAP[entry.id];
      if (!def) continue;
      if (addItem(state, entry.id, qty)) {
        state.stats.itemsLooted += qty;
        out.items.push({ id: entry.id, qty, name: def.name, rarity: def.rarity });
      }
    } else if (entry.kind === "equipment") {
      const def = EQUIP_MAP[entry.id];
      if (!def) continue;
      const owned = addEquipment(state, def.id);
      state.stats.itemsLooted += 1;
      out.equipment.push({ uid: owned.uid, name: def.name, rarity: def.rarity });
    } else if (entry.kind === "equipTier" && entry.tier && entry.rarity) {
      const pool = equipmentByTier(entry.tier, entry.rarity);
      if (!pool.length) continue;
      const def = pool[Math.floor(Math.random() * pool.length)];
      const owned = addEquipment(state, def.id);
      state.stats.itemsLooted += 1;
      out.equipment.push({ uid: owned.uid, name: def.name, rarity: def.rarity });
    }
  }
  return out;
}

export function announceLoot(state: GameState, loot: RolledLoot) {
  for (const it of loot.items) {
    pushLog(state, `Obtained ${it.name} ×${it.qty}.`, "loot");
  }
  for (const eq of loot.equipment) {
    pushLog(state, `Obtained ${eq.name} [${eq.rarity}].`, "loot");
    if (eq.rarity === "legendary" || eq.rarity === "mythic" || eq.rarity === "epic") {
      notify(`${eq.rarity.toUpperCase()} DROP`, eq.name, "loot");
    }
  }
}

export function emptyRewards(): BattleRewards {
  return { exp: 0, gold: 0, tokens: 0, items: [], equipment: [], levelUps: [] };
}
