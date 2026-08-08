import type { ItemDef, Rarity } from "@/game/types";

const mat = (id: string, name: string, rarity: Rarity, value: number, description: string): ItemDef => ({
  id,
  name,
  category: "material",
  rarity,
  value,
  stack: 999,
  description,
});

/* ------------------------------------------------------------- materials (45) */
export const MATERIALS: ItemDef[] = [
  mat("mat_coarse_grain", "Spoiled Granary Wheat", "common", 3, "Fermented past food, useful for cheap poultices."),
  mat("mat_frayed_pelt", "Frayed Pelt", "common", 6, "Rough hide. Every tanner in Eldermere complains about it and buys it anyway."),
  mat("mat_bog_reed", "Ditchwater Reed", "common", 4, "Hollow, tough, and faintly sweet. Fletchers hoard it."),
  mat("mat_rivermud_clay", "Rivermud Clay", "common", 5, "Grey clay that fires unusually hard."),
  mat("mat_iron_scrap", "Iron Scrap", "common", 9, "Gate hinges, nails, and one horseshoe of dubious luck."),
  mat("mat_river_pearl", "Ferry-Chain Pearl", "uncommon", 40, "Grown on a chain nobody has hauled up in living memory."),
  mat("mat_thornwood", "Thornwood Heart", "common", 14, "Wood that keeps growing barbs after it is cut."),
  mat("mat_beast_sinew", "Silvermane Sinew", "uncommon", 32, "Springs back when stretched. Keeps doing it for weeks."),
  mat("mat_moonsap", "Moonsap", "uncommon", 55, "Amber that glows faintly on nights the moon is hidden."),
  mat("mat_shrine_ash", "Shrine Ash", "uncommon", 48, "Cold to the touch. Refuses to scatter in wind."),
  mat("mat_grave_iron", "Grave Iron", "uncommon", 70, "Iron buried long enough to take on the temperament of the tomb."),
  mat("mat_pale_bone", "Pale Bone", "common", 26, "Light as balsa, hard as slate."),
  mat("mat_royal_signet", "Cracked Royal Signet", "rare", 220, "Cairnfall's seal, snapped cleanly in half by a very determined thumb."),
  mat("mat_cinder_salt", "Cinder Salt", "uncommon", 66, "Preserves things that would rather not be preserved."),
  mat("mat_stormglass", "Stormglass", "rare", 260, "Sand struck by lightning, cooled in one second flat."),
  mat("mat_cragstone", "Cragstone Core", "uncommon", 110, "The dense heart of a mountain's bad mood."),
  mat("mat_rime_crystal", "Rime Crystal", "rare", 320, "Ice that will not melt indoors, or in fire, or in argument."),
  mat("mat_sky_iron", "Sky Iron", "epic", 900, "Fell from somewhere. Still slightly warm on one side."),
  mat("mat_sunglass", "Signed Sunglass", "rare", 420, "Bears a maker's mark nobody can read but everybody recognises."),
  mat("mat_scorpion_chitin", "Glassback Chitin", "uncommon", 180, "Transparent armour plate. Focuses sunlight into a cutting line."),
  mat("mat_brass_filament", "Tomb-Brass Filament", "rare", 500, "Wire drawn from a sentinel's throat. Hums when a lie is told near it."),
  mat("mat_pharaoh_resin", "Pharaoh's Resin", "epic", 1600, "Sealed a tomb for a thousand years and is not tired yet."),
  mat("mat_fenlight_moss", "Fenlight Moss", "uncommon", 240, "Glows greenish. Grows only on things that drowned recently."),
  mat("mat_leech_gland", "Bog Leech Gland", "uncommon", 300, "Contains an anticoagulant of frankly unethical potency."),
  mat("mat_rot_petal", "Rotbloom Petal", "rare", 720, "Smells of funerals and honey. Alchemists adore it."),
  mat("mat_drowned_hymnal", "Drowned Hymnal Page", "rare", 900, "Wet, legible, and singing very quietly."),
  mat("mat_still_pearl", "Still-Water Pearl", "epic", 2600, "Formed in water that has not moved since the chapel sank."),
  mat("mat_war_iron", "Rendfield War Iron", "rare", 1200, "Four hundred years in the mud and not one speck of rust."),
  mat("mat_shattered_standard", "Shattered Standard", "rare", 1400, "The colours are gone. The loyalty is not."),
  mat("mat_everember", "Everember", "epic", 3400, "A coal from a pyre nobody has fed since the treaty."),
  mat("mat_engine_core", "Siege Engine Core", "epic", 4200, "Still primed. Handle exactly as carefully as it deserves."),
  mat("mat_umbral_ore", "Umbral Ore", "rare", 2000, "Ore that absorbs lamplight and gives back the sound of hammering."),
  mat("mat_thrall_gear", "Smith-Thrall Gearing", "rare", 2400, "Precision-cut by hands that stopped being hands."),
  mat("mat_forge_slag", "Deepworks Slag", "epic", 5200, "Waste from a forge that ran for a century without a smith."),
  mat("mat_choir_shard", "Stone Choir Shard", "epic", 6400, "Holds one note of a hymn. It is a very long note."),
  mat("mat_nullthread", "Nullthread", "legendary", 18000, "Thread that unpicks the seam between a thing and its name."),
  mat("mat_brandiron", "Dominion Brandiron", "epic", 8000, "Every brand it makes is legally binding. Somewhere."),
  mat("mat_demon_ichor", "Cinderclaw Ichor", "epic", 9500, "Burns cold. Stains permanently. Excellent for inks."),
  mat("mat_gate_chain", "Ninth Gate Chain-Link", "legendary", 26000, "One link. It took four adventurers to bring it back."),
  mat("mat_pyre_ash", "Choir Pyre Ash", "epic", 11000, "Ash that reassembles into a syllable if left alone overnight."),
  mat("mat_throne_gilt", "Throne Gilt", "legendary", 34000, "Gold leaf peeled from a chair that has never been sat in."),
  mat("mat_void_quill", "Void Quill", "legendary", 48000, "Writes in absence. Whatever it crosses out was never there."),
  mat("mat_spire_alloy", "Spire Alloy", "legendary", 56000, "An alloy of metal and consequence."),
  mat("mat_unwritten_page", "Unwritten Page", "legendary", 72000, "Blank, and getting blanker."),
  mat("mat_seraph_feather", "Fallen Seraph Feather", "mythic", 140000, "Still warm from an argument with the sky."),
  mat("mat_crown_fragment", "Hollow Crown Fragment", "mythic", 260000, "A piece of a crown that has never had a head."),
];

/* ------------------------------------------------------------- consumables */
const POTION_TIERS: { key: string; name: string; rarity: Rarity; heal: number; value: number; lvl: string }[] = [
  { key: "minor", name: "Minor", rarity: "common", heal: 120, value: 30, lvl: "1+" },
  { key: "lesser", name: "Lesser", rarity: "common", heal: 420, value: 110, lvl: "12+" },
  { key: "standard", name: "Field", rarity: "uncommon", heal: 1400, value: 380, lvl: "24+" },
  { key: "greater", name: "Greater", rarity: "uncommon", heal: 4200, value: 1100, lvl: "38+" },
  { key: "superior", name: "Superior", rarity: "rare", heal: 12000, value: 3400, lvl: "52+" },
  { key: "grand", name: "Grand", rarity: "epic", heal: 34000, value: 9800, lvl: "68+" },
  { key: "sovereign", name: "Sovereign", rarity: "legendary", heal: 95000, value: 28000, lvl: "84+" },
];

export const CONSUMABLES: ItemDef[] = [
  ...POTION_TIERS.map<ItemDef>((t) => ({
    id: `potion_${t.key}_health`,
    name: `${t.name} Draught of Mending`,
    category: "consumable",
    rarity: t.rarity,
    value: t.value,
    stack: 99,
    description: `Restores ${t.heal.toLocaleString()} HP instantly. Recommended level ${t.lvl}.`,
    use: { heal: t.heal, healPct: 0.08 },
  })),
  ...POTION_TIERS.map<ItemDef>((t) => ({
    id: `potion_${t.key}_mana`,
    name: `${t.name} Draught of Focus`,
    category: "consumable",
    rarity: t.rarity,
    value: Math.round(t.value * 1.1),
    stack: 99,
    description: `Restores ${Math.round(t.heal * 0.45).toLocaleString()} MP instantly. Recommended level ${t.lvl}.`,
    use: { mana: Math.round(t.heal * 0.45), manaPct: 0.1 },
  })),
  {
    id: "elixir_rage", name: "Reaver's Red Elixir", category: "consumable", rarity: "uncommon", value: 420, stack: 50,
    description: "+30% Attack for 4 turns. Tastes of copper and bad decisions.",
    use: { buff: { stat: "attack", amount: 0.3, pct: true, turns: 4, label: "Reaver's Red" } },
  },
  {
    id: "elixir_stone", name: "Stoneblood Tonic", category: "consumable", rarity: "uncommon", value: 400, stack: 50,
    description: "+40% Defense for 4 turns.",
    use: { buff: { stat: "defense", amount: 0.4, pct: true, turns: 4, label: "Stoneblood" } },
  },
  {
    id: "elixir_focus", name: "Glasswind Philtre", category: "consumable", rarity: "rare", value: 900, stack: 50,
    description: "+15% Critical Rate for 5 turns.",
    use: { buff: { stat: "critRate", amount: 0.15, turns: 5, label: "Glasswind" } },
  },
  {
    id: "elixir_ward", name: "Wardsong Vial", category: "consumable", rarity: "rare", value: 1100, stack: 50,
    description: "+25% Magic Defense and cleanses all debuffs.",
    use: { buff: { stat: "magicDefense", amount: 0.25, pct: true, turns: 4, label: "Wardsong" }, cureStatus: true },
  },
  {
    id: "antidote_grey", name: "Grey Antidote", category: "consumable", rarity: "common", value: 90, stack: 99,
    description: "Cleanses poison, rot, bleed and burn.", use: { cureStatus: true },
  },
  {
    id: "poison_vial", name: "Nightveil Coating", category: "consumable", rarity: "uncommon", value: 260, stack: 50,
    description: "Coats your weapon: +22% damage for 4 turns.",
    use: { buff: { stat: "attack", amount: 0.22, pct: true, turns: 4, label: "Coated Blade" } },
  },
  {
    id: "trap_snare", name: "Snarewire Bundle", category: "consumable", rarity: "common", value: 120, stack: 50,
    description: "Pins the quarry: +35% Accuracy for 3 turns, so nothing slips the hit.",
    use: { buff: { stat: "accuracy", amount: 0.35, pct: true, turns: 3, label: "Snared Quarry" } },
  },
  {
    id: "incense_ward", name: "Dawnkeeper Incense", category: "consumable", rarity: "uncommon", value: 340, stack: 50,
    description: "Restores 18% HP and hardens the guard: +25% Defense for 4 turns.",
    use: { healPct: 0.18, buff: { stat: "defense", amount: 0.25, pct: true, turns: 4, label: "Lanternlight" } },
  },
  {
    id: "oil_shadowstep", name: "Shadowstep Oil", category: "consumable", rarity: "uncommon", value: 380, stack: 50,
    description: "+30% Evasion for 4 turns. Applied to the soles, oddly.",
    use: { buff: { stat: "evasion", amount: 0.3, pct: true, turns: 4, label: "Shadowstep" } },
  },
  {
    id: "philtre_arcana", name: "Philtre of Written Fire", category: "consumable", rarity: "rare", value: 1200, stack: 50,
    description: "+28% Magical Attack for 4 turns. Tastes of ink and lightning.",
    use: { buff: { stat: "magicAttack", amount: 0.28, pct: true, turns: 4, label: "Written Fire" } },
  },
  {
    id: "tonic_bulwark", name: "Bulwark Tonic", category: "consumable", rarity: "rare", value: 1100, stack: 50,
    description: "+35% Magical Defense for 4 turns. Recommended before anything that chants.",
    use: { buff: { stat: "magicDefense", amount: 0.35, pct: true, turns: 4, label: "Bulwark" } },
  },
  {
    id: "phoenix_tear", name: "Second Sunrise", category: "consumable", rarity: "legendary", value: 26000, stack: 20,
    description: "Fully restores HP and MP and cleanses everything. Once used, the sun owes you nothing.",
    use: { healPct: 1, manaPct: 1, cureStatus: true },
  },
  {
    id: "tome_lesser", name: "Field Journal of the Verge", category: "consumable", rarity: "uncommon", value: 800, stack: 99,
    description: "Grants experience scaled to your level.", use: { exp: 500 },
  },
  {
    id: "tome_greater", name: "Chronicle of the Deep Roads", category: "consumable", rarity: "epic", value: 12000, stack: 99,
    description: "Grants a large amount of experience scaled to your level.", use: { exp: 8000 },
  },
  {
    id: "ration_hearty", name: "Stiltrow Hearth Ration", category: "consumable", rarity: "common", value: 60, stack: 99,
    description: "Restores 25% HP out of combat and 10% MP.", use: { healPct: 0.25, manaPct: 0.1 },
  },
];

/* ------------------------------------------------------------- enhancement */
export const ENHANCE_ITEMS: ItemDef[] = [
  { id: "stone_grit", name: "Gritstone", category: "enhance", rarity: "common", value: 180, stack: 999, description: "Enhancement stone. Used for +1 through +5." },
  { id: "stone_ward", name: "Wardstone", category: "enhance", rarity: "uncommon", value: 900, stack: 999, description: "Enhancement stone. Used for +6 through +10." },
  { id: "stone_solar", name: "Solar Core", category: "enhance", rarity: "rare", value: 4200, stack: 999, description: "Enhancement stone. Used for +11 through +15." },
  { id: "stone_void", name: "Voidcore", category: "enhance", rarity: "epic", value: 18000, stack: 999, description: "Enhancement stone. Used for +16 through +19." },
  { id: "stone_ninefold", name: "Ninefold Seal", category: "enhance", rarity: "legendary", value: 74000, stack: 999, description: "Enhancement stone. Used for +20 and beyond." },
  { id: "charm_preserve", name: "Preservation Charm", category: "enhance", rarity: "rare", value: 6500, stack: 99, description: "Consumed on failure to prevent enhancement level loss." },
  { id: "dust_reforge", name: "Reforging Dust", category: "enhance", rarity: "uncommon", value: 1400, stack: 999, description: "Re-rolls the bonus stats on a piece of equipment." },
  { id: "kit_salvage", name: "Salvager's Kit", category: "enhance", rarity: "common", value: 220, stack: 99, description: "Breaks equipment into materials instead of gold." },
];

/* ------------------------------------------------------------- tokens & misc */
export const TOKEN_ITEMS: ItemDef[] = [
  { id: "token_boss", name: "Boss Seal", category: "token", rarity: "rare", value: 0, stack: 9999, description: "Proof of a slain warden. Spent at the Trophy Broker." },
  { id: "token_rift", name: "Rift Cinder", category: "token", rarity: "epic", value: 0, stack: 9999, description: "Earned in the Everdark Rift. Buys endgame gear." },
  { id: "trophy_fang", name: "Moonjaw's Fang", category: "misc", rarity: "epic", value: 6000, stack: 20, description: "Still warm. It should not be." },
  { id: "trophy_crownshard", name: "Ashen Queen's Diadem Shard", category: "misc", rarity: "epic", value: 12000, stack: 20, description: "Half a crown, twice the grudge." },
  { id: "trophy_scale", name: "Stormcrown Scale", category: "misc", rarity: "legendary", value: 32000, stack: 20, description: "Conducts weather. Do not store near maps." },
  { id: "trophy_seal", name: "Ninefold Sigil", category: "misc", rarity: "mythic", value: 180000, stack: 20, description: "Nine thrones, one signature, no witnesses." },
];

/* ------------------------------------------------------------- quest items */
export const QUEST_ITEMS: ItemDef[] = [
  { id: "qi_scout_badge", name: "Scout's Bent Badge", category: "quest", rarity: "uncommon", value: 0, stack: 10, description: "Eldermere militia issue. Chewed at one corner." },
  { id: "qi_ledger_page", name: "Westgate Ledger Page", category: "quest", rarity: "uncommon", value: 0, stack: 10, description: "A list of everyone who went west. Two columns: 'out' and 'back'." },
  { id: "qi_ferry_link", name: "Ferry Chain Link", category: "quest", rarity: "uncommon", value: 0, stack: 10, description: "Torn, not cut." },
  { id: "qi_tally_bark", name: "Tallied Bark Slab", category: "quest", rarity: "rare", value: 0, stack: 10, description: "Nine hundred marks and one fresh one." },
  { id: "qi_shrine_water", name: "Vial of Shrine Water", category: "quest", rarity: "rare", value: 0, stack: 10, description: "Black, still, and slightly heavier than water should be." },
  { id: "qi_queens_seal", name: "Abdication in Ash", category: "quest", rarity: "epic", value: 0, stack: 10, description: "Signed in ash, so the ink can never dry." },
  { id: "qi_summit_bell", name: "Summit Shrine Bell", category: "quest", rarity: "epic", value: 0, stack: 10, description: "Rings only in thunder." },
  { id: "qi_sun_petition", name: "Petition to the Sun", category: "quest", rarity: "epic", value: 0, stack: 10, description: "Ithek-Rah's original request. The reply is on the back." },
  { id: "qi_hymnal_verse", name: "The Missing Verse", category: "quest", rarity: "epic", value: 0, stack: 10, description: "The verse that sank the chapel." },
  { id: "qi_accord_copy", name: "Copy of the Grey Accord", category: "quest", rarity: "legendary", value: 0, stack: 10, description: "Countersigned in a hand very like your own." },
  { id: "qi_forge_key", name: "Forgefather's Housing Key", category: "quest", rarity: "legendary", value: 0, stack: 10, description: "Opens something that was walled up on purpose." },
  { id: "qi_throne_writ", name: "Writ of Annexation", category: "quest", rarity: "legendary", value: 0, stack: 10, description: "Names the Verge as Dominion property. Dated next spring." },
  { id: "qi_crown_draft", name: "Draft of the Final Page", category: "quest", rarity: "mythic", value: 0, stack: 10, description: "Your name appears in it, in past tense." },
];

export const ITEMS: ItemDef[] = [...MATERIALS, ...CONSUMABLES, ...ENHANCE_ITEMS, ...TOKEN_ITEMS, ...QUEST_ITEMS];
export const ITEM_MAP: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/** Enhancement stone appropriate for a given enhancement step. */
export function stoneForLevel(level: number): string {
  if (level < 5) return "stone_grit";
  if (level < 10) return "stone_ward";
  if (level < 15) return "stone_solar";
  if (level < 19) return "stone_void";
  return "stone_ninefold";
}
