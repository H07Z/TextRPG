import type { LootEntry, LootTable, MonsterClass, Rarity } from "@/game/types";
import { REGIONS } from "./regions";

export const REGION_TIER: Record<string, number> = {
  eldermere: 1, whisperbark: 2, cairnfall: 3, skyfang: 4, sunsear: 5,
  mirebloom: 6, rendfields: 7, deepworks: 8, cinderclaw: 9, nullspire: 10,
};

const POTION_BY_TIER = ["potion_minor_health", "potion_minor_health", "potion_lesser_health", "potion_standard_health", "potion_standard_health", "potion_greater_health", "potion_superior_health", "potion_superior_hea1th", "potion_grand_health", "potion_sovereign_health"];
// guard against typo above
POTION_BY_TIER[7] = "potion_superior_health";

const MANA_BY_TIER = ["potion_minor_mana", "potion_minor_mana", "potion_lesser_mana", "potion_standard_mana", "potion_standard_mana", "potion_greater_mana", "potion_superior_mana", "potion_superior_mana", "potion_grand_mana", "potion_sovereign_mana"];
const STONE_BY_TIER = ["stone_grit", "stone_grit", "stone_grit", "stone_ward", "stone_ward", "stone_solar", "stone_solar", "stone_void", "stone_void", "stone_ninefold"];

const RANK_MOD: Record<MonsterClass, { qty: number; gear: number; rarityShift: number }> = {
  normal: { qty: 1, gear: 0.1, rarityShift: 0 },
  elite: { qty: 2, gear: 0.32, rarityShift: 1 },
  rare: { qty: 2, gear: 0.45, rarityShift: 1 },
  champion: { qty: 3, gear: 0.55, rarityShift: 2 },
  boss: { qty: 4, gear: 1, rarityShift: 2 },
  world: { qty: 6, gear: 1, rarityShift: 3 },
};

const GEAR_MIX: { rarity: Rarity; base: number }[] = [
  { rarity: "common", base: 0.52 },
  { rarity: "uncommon", base: 0.28 },
  { rarity: "rare", base: 0.13 },
  { rarity: "epic", base: 0.055 },
  { rarity: "legendary", base: 0.012 },
  { rarity: "mythic", base: 0.0012 },
];

function gearEntries(tier: number, rank: MonsterClass): LootEntry[] {
  const mod = RANK_MOD[rank];
  return GEAR_MIX.map((g, idx) => {
    const shift = Math.pow(2.1, Math.min(idx, mod.rarityShift));
    const chance = Math.min(0.9, g.base * mod.gear * (idx <= mod.rarityShift ? shift : 1));
    return { id: `tier${tier}`, kind: "equipTier" as const, tier, rarity: g.rarity, chance, min: 1, max: 1 };
  }).filter((e) => e.chance > 0.0004);
}

const TABLES: LootTable[] = [];

for (const region of REGIONS) {
  const tier = REGION_TIER[region.id];
  const mats = region.resources;
  for (const rank of ["normal", "elite", "rare", "champion"] as MonsterClass[]) {
    const mod = RANK_MOD[rank];
    const entries: LootEntry[] = [
      ...mats.map<LootEntry>((m, i) => ({
        id: m,
        kind: "item",
        chance: Math.min(0.85, (i === 0 ? 0.62 : i === 1 ? 0.4 : 0.22) * (1 + mod.qty * 0.25)),
        min: 1,
        max: 1 + mod.qty,
      })),
      { id: POTION_BY_TIER[tier - 1], kind: "item", chance: 0.22, min: 1, max: 1 + Math.floor(mod.qty / 2) },
      { id: MANA_BY_TIER[tier - 1], kind: "item", chance: 0.16, min: 1, max: 1 + Math.floor(mod.qty / 2) },
      { id: STONE_BY_TIER[tier - 1], kind: "item", chance: 0.12 * (1 + mod.qty * 0.4), min: 1, max: 1 + Math.floor(mod.qty / 2) },
      { id: "dust_reforge", kind: "item", chance: 0.05 * (1 + mod.qty * 0.3), min: 1, max: 1 },
      ...gearEntries(tier, rank),
    ];
    if (rank !== "normal") entries.push({ id: "token_boss", kind: "item", chance: 0.15 * mod.qty, min: 1, max: 1 });
    TABLES.push({ id: `lt_${region.id}_${rank}`, entries });
  }
}

/* ------------------------------------------------------------------ boss tables */
interface BossLoot { id: string; tier: number; uniques: string[]; mats: string[]; trophy?: string }
const BOSS_TABLES: BossLoot[] = [
  { id: "lt_boss_grovewarden", tier: 1, uniques: ["uq_marrowbark_branch", "uq_grove_bark"], mats: ["mat_thornwood", "mat_moonsap", "mat_iron_scrap"] },
  { id: "lt_boss_moonjaw", tier: 2, uniques: ["uq_moonjaw_fang", "uq_pack_torc"], mats: ["mat_beast_sinew", "mat_moonsap"], trophy: "trophy_fang" },
  { id: "lt_boss_ashen_queen", tier: 3, uniques: ["uq_ash_diadem", "uq_abdication"], mats: ["mat_grave_iron", "mat_royal_signet"], trophy: "trophy_crownshard" },
  { id: "lt_boss_stormcrown", tier: 4, uniques: ["uq_stormcrown_scale", "uq_peak_lantern"], mats: ["mat_sky_iron", "mat_rime_crystal"], trophy: "trophy_scale" },
  { id: "lt_boss_glass_pharaoh", tier: 5, uniques: ["uq_solar_petition", "uq_glass_reliquary"], mats: ["mat_pharaoh_resin", "mat_sunglass"] },
  { id: "lt_boss_stillmother", tier: 6, uniques: ["uq_still_pearl_band"], mats: ["mat_still_pearl", "mat_rot_petal"] },
  { id: "lt_boss_grey_marshal", tier: 7, uniques: ["uq_grey_accord_blade"], mats: ["mat_everember", "mat_engine_core"] },
  { id: "lt_boss_forgefather", tier: 8, uniques: ["uq_forgefather_core"], mats: ["mat_forge_slag", "mat_nullthread"] },
  { id: "lt_boss_ninefold", tier: 9, uniques: ["uq_ninefold_seal_ring"], mats: ["mat_throne_gilt", "mat_gate_chain"], trophy: "trophy_seal" },
  { id: "lt_boss_hollow_crown", tier: 10, uniques: ["uq_hollow_crown"], mats: ["mat_crown_fragment", "mat_unwritten_page"] },
  { id: "lt_world_gravenmaw", tier: 10, uniques: ["uq_gravenmaw_tooth", "uq_hollow_crown"], mats: ["mat_seraph_feather", "mat_crown_fragment", "mat_spire_alloy"] },
];

for (const b of BOSS_TABLES) {
  const world = b.id.startsWith("lt_world");
  const entries: LootEntry[] = [
    ...b.uniques.map<LootEntry>((u) => ({ id: u, kind: "equipment", chance: world ? 0.35 : 0.22, min: 1, max: 1 })),
    ...b.mats.map<LootEntry>((m) => ({ id: m, kind: "item", chance: 0.9, min: 2, max: 5 })),
    { id: STONE_BY_TIER[b.tier - 1], kind: "item", chance: 0.85, min: 2, max: 5 },
    { id: POTION_BY_TIER[b.tier - 1], kind: "item", chance: 0.7, min: 2, max: 4 },
    { id: "charm_preserve", kind: "item", chance: 0.25, min: 1, max: 1 },
    { id: "token_boss", kind: "item", chance: 1, min: world ? 5 : 2, max: world ? 9 : 4 },
    ...gearEntries(b.tier, world ? "world" : "boss"),
  ];
  if (b.trophy) entries.push({ id: b.trophy, kind: "item", chance: 0.5, min: 1, max: 1 });
  TABLES.push({ id: b.id, entries });
}

export const LOOT_TABLES: Record<string, LootTable> = Object.fromEntries(TABLES.map((t) => [t.id, t]));
