import type { AttrKey, EquipEffect, EquipmentDef, Rarity, SlotId, StatBlock } from "@/game/types";

export const SLOTS: { id: SlotId; label: string; icon: string }[] = [
  { id: "weapon", label: "Weapon", icon: "⚔" },
  { id: "helmet", label: "Helmet", icon: "🜲" },
  { id: "armor", label: "Armour", icon: "🛡" },
  { id: "gloves", label: "Gauntlets", icon: "✋" },
  { id: "boots", label: "Boots", icon: "👣" },
  { id: "necklace", label: "Necklace", icon: "📿" },
  { id: "ring", label: "Ring", icon: "💍" },
  { id: "earring", label: "Earrings", icon: "✦" },
  { id: "belt", label: "Belt", icon: "➰" },
  { id: "artifact", label: "Artifact", icon: "🜏" },
];

export const RARITY_ORDER: Rarity[] = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];

export const RARITY_META: Record<Rarity, { label: string; color: string; mult: number; sell: number }> = {
  common: { label: "Common", color: "#9aa4b2", mult: 1, sell: 1 },
  uncommon: { label: "Uncommon", color: "#4ade80", mult: 1.26, sell: 2.2 },
  rare: { label: "Rare", color: "#60a5fa", mult: 1.62, sell: 5 },
  epic: { label: "Epic", color: "#c084fc", mult: 2.12, sell: 12 },
  legendary: { label: "Legendary", color: "#fbbf24", mult: 2.85, sell: 32 },
  mythic: { label: "Mythic", color: "#fb7185", mult: 3.7, sell: 90 },
};

export const TIER_LEVELS = [1, 8, 16, 25, 34, 44, 54, 64, 74, 84];

const THEMES = [
  { adj: "Eldermere", noun: "Reach", flavor: "Honest frontier craft — sturdy, unlovely, reliable." },
  { adj: "Whisperbark", noun: "Hollow", flavor: "Bound with thornwood that keeps growing after the cut." },
  { adj: "Cairnfall", noun: "Barrows", flavor: "Grave iron, cold in every season." },
  { adj: "Skyfang", noun: "Ascent", flavor: "Quenched in storm-melt at nine thousand feet." },
  { adj: "Sunsear", noun: "Expanse", flavor: "Fused glass, signed by a maker nobody can name." },
  { adj: "Mirebloom", noun: "Fen", flavor: "It smells faintly of black water and flowering rot." },
  { adj: "Rendfield", noun: "Accord", flavor: "Reforged from four centuries of unburied war." },
  { adj: "Umbral", noun: "Deepworks", flavor: "Struck on an anvil that has not cooled since the shift ended." },
  { adj: "Cinderclaw", noun: "Dominion", flavor: "Branded with a seal that is legally binding somewhere." },
  { adj: "Nullspire", noun: "Hollow Crown", flavor: "Made of alloy and consequence." },
];

const RARITY_ADJ: Record<Rarity, string[]> = {
  common: ["Plain", "Field", "Journeyman's", "Rough"],
  uncommon: ["Tempered", "Hardened", "Warden's", "Keen"],
  rare: ["Runed", "Vigil", "Stormtouched", "Oathbound"],
  epic: ["Ascendant", "Duskforged", "Sovereign", "Gravewrought"],
  legendary: ["Everburning", "Worldbitten", "Crownless", "Unmaking"],
  mythic: ["Apocryphal", "Namelost", "First-Written", "Endless"],
};

const NOUNS: Record<SlotId, string[]> = {
  weapon: ["Longsword", "Warhammer", "Recurve Bow", "Rune Staff", "Censer-Mace", "Paired Fangs", "Greataxe", "Sigil Tome"],
  helmet: ["Helm", "Coif", "Circlet", "Faceguard"],
  armor: ["Cuirass", "Brigandine", "Robes", "Scalemail", "Hauberk"],
  gloves: ["Gauntlets", "Handwraps", "Grips"],
  boots: ["Sabatons", "Treads", "Striders"],
  necklace: ["Pendant", "Torc", "Amulet"],
  ring: ["Signet", "Band", "Loop"],
  earring: ["Studs", "Drops", "Hooks"],
  belt: ["Girdle", "Warbelt", "Sash"],
  artifact: ["Reliquary", "Sigil-Stone", "Codex", "Lantern"],
};

/** which weapon nouns scale magically */
const MAGIC_WEAPONS = new Set(["Rune Staff", "Sigil Tome", "Censer-Mace"]);

const SLOT_PROFILE: Record<SlotId, { atk: number; def: number; mdef: number; hp: number; mp: number; attrs: AttrKey[]; extra: (keyof StatBlock)[] }> = {
  weapon: { atk: 1, def: 0, mdef: 0, hp: 0, mp: 0.2, attrs: ["str", "dex", "int"], extra: ["critRate", "accuracy", "penetration"] },
  helmet: { atk: 0.06, def: 0.55, mdef: 0.5, hp: 1.4, mp: 0.4, attrs: ["vit", "wis"], extra: ["statusResist", "magicDefense"] },
  armor: { atk: 0.05, def: 1, mdef: 0.7, hp: 2.6, mp: 0.2, attrs: ["vit", "str"], extra: ["damageReduction", "hpRegen"] },
  gloves: { atk: 0.22, def: 0.4, mdef: 0.3, hp: 0.9, mp: 0.2, attrs: ["str", "dex"], extra: ["critRate", "attackSpeed"] },
  boots: { atk: 0.08, def: 0.42, mdef: 0.35, hp: 1, mp: 0.2, attrs: ["dex", "vit"], extra: ["evasion", "moveSpeed"] },
  necklace: { atk: 0.16, def: 0.18, mdef: 0.6, hp: 0.7, mp: 1.4, attrs: ["wis", "int"], extra: ["mpRegen", "resistance"] },
  ring: { atk: 0.18, def: 0.16, mdef: 0.3, hp: 0.5, mp: 0.9, attrs: ["luk", "int"], extra: ["critDamage", "penetration"] },
  earring: { atk: 0.14, def: 0.14, mdef: 0.45, hp: 0.4, mp: 1.1, attrs: ["wis", "luk"], extra: ["accuracy", "mpRegen"] },
  belt: { atk: 0.12, def: 0.5, mdef: 0.35, hp: 1.6, mp: 0.3, attrs: ["vit", "str"], extra: ["damageReduction", "hpRegen"] },
  artifact: { atk: 0.3, def: 0.3, mdef: 0.55, hp: 1.1, mp: 1.2, attrs: ["luk", "wis"], extra: ["critDamage", "resistance", "statusResist"] },
};

const EFFECT_POOL: ((tier: number) => EquipEffect)[] = [
  (t) => ({ text: `+${6 + t}% damage against Beasts`, kind: "vsFamily", family: "beast", value: (6 + t) / 100 }),
  (t) => ({ text: `+${6 + t}% damage against Undead`, kind: "vsFamily", family: "undead", value: (6 + t) / 100 }),
  (t) => ({ text: `+${6 + t}% damage against Demons`, kind: "vsFamily", family: "demon", value: (6 + t) / 100 }),
  (t) => ({ text: `+${5 + t}% damage against Constructs`, kind: "vsFamily", family: "construct", value: (5 + t) / 100 }),
  (t) => ({ text: `Heals for ${2 + Math.floor(t / 2)}% of damage dealt`, kind: "lifesteal", value: (2 + Math.floor(t / 2)) / 100 }),
  (t) => ({ text: `Critical hits restore ${3 + t} MP`, kind: "manaLeech", value: 3 + t }),
  (t) => ({ text: `Reflects ${8 + t * 2}% of damage taken`, kind: "thorns", value: (8 + t * 2) / 100 }),
  (t) => ({ text: `+${10 + t * 2}% damage to enemies below 25% HP`, kind: "executioner", value: (10 + t * 2) / 100 }),
  (t) => ({ text: `Reduces damage from Elites and Bosses by ${3 + t}%`, kind: "guard", value: (3 + t) / 100 }),
];

const RARITY_COUNT: Record<Rarity, (slot: SlotId, tier: number) => number> = {
  common: (s) => (s === "weapon" || s === "armor" ? 5 : 2),
  uncommon: (s) => (s === "weapon" ? 3 : s === "armor" ? 2 : 1),
  rare: () => 1,
  epic: () => 1,
  legendary: (s, t) => (t >= 3 && (s === "weapon" || s === "armor" || s === "artifact" || s === "necklace" || s === "ring") ? 1 : 0),
  mythic: (s, t) => (t >= 7 && (s === "weapon" || s === "armor" || s === "artifact") ? 1 : 0),
};

const RIN: Record<Rarity, string> = { common: "c", uncommon: "u", rare: "r", epic: "e", legendary: "l", mythic: "m" };

function nameFor(slot: SlotId, tier: number, rarity: Rarity, index: number): string {
  const theme = THEMES[tier - 1];
  const nouns = NOUNS[slot];
  const noun = nouns[index % nouns.length];
  const adj = RARITY_ADJ[rarity][(index + tier) % RARITY_ADJ[rarity].length];
  const pattern = (index + tier + RARITY_ORDER.indexOf(rarity)) % 3;
  if (pattern === 0) return `${theme.adj} ${noun}`;
  if (pattern === 1) return `${adj} ${noun} of the ${theme.noun}`;
  return `${adj} ${theme.adj} ${noun}`;
}

function round(n: number): number {
  return n < 10 ? Math.round(n * 10) / 10 : Math.round(n);
}

function generate(): EquipmentDef[] {
  const out: EquipmentDef[] = [];
  for (let tier = 1; tier <= 10; tier++) {
    const P = 10 * Math.pow(tier, 2.05);
    const levelReq = TIER_LEVELS[tier - 1];
    const theme = THEMES[tier - 1];
    for (const { id: slot } of SLOTS) {
      const prof = SLOT_PROFILE[slot];
      for (const rarity of RARITY_ORDER) {
        const count = RARITY_COUNT[rarity](slot, tier);
        const rm = RARITY_META[rarity].mult;
        for (let i = 0; i < count; i++) {
          const noun = NOUNS[slot][i % NOUNS[slot].length];
          const magic = slot === "weapon" && MAGIC_WEAPONS.has(noun);
          const stats: Partial<StatBlock> = {};
          const atk = round(P * prof.atk * rm);
          if (atk > 0) {
            if (magic) stats.magicAttack = round(atk * 1.08);
            else stats.attack = atk;
            if (slot === "weapon" && !magic) stats.magicAttack = round(atk * 0.28);
            if (slot === "weapon" && magic) stats.attack = round(atk * 0.34);
          }
          if (prof.def > 0) stats.defense = round(P * prof.def * rm * 0.85);
          if (prof.mdef > 0) stats.magicDefense = round(P * prof.mdef * rm * 0.8);
          if (prof.hp > 0) stats.hp = round(P * prof.hp * rm * 2.4);
          if (prof.mp > 0) stats.mp = round(P * prof.mp * rm * 1.5);

          const rIdx = RARITY_ORDER.indexOf(rarity);
          const extras = prof.extra.slice(0, 1 + Math.min(2, Math.floor(rIdx / 2)));
          for (const key of extras) {
            const seed = (tier + i + rIdx) % 3;
            switch (key) {
              case "critRate": stats.critRate = round((0.008 + tier * 0.0016) * rm * 100) / 100; break;
              case "critDamage": stats.critDamage = Math.round((0.03 + tier * 0.012) * rm * 100) / 100; break;
              case "accuracy": stats.accuracy = round(P * 0.22 * rm); break;
              case "evasion": stats.evasion = round(P * 0.2 * rm); break;
              case "penetration": stats.penetration = Math.round((0.008 + tier * 0.0035) * rm * 1000) / 1000; break;
              case "damageReduction": stats.damageReduction = Math.round((0.004 + tier * 0.0022) * rm * 1000) / 1000; break;
              case "resistance": stats.resistance = Math.round((0.005 + tier * 0.0026) * rm * 1000) / 1000; break;
              case "statusResist": stats.statusResist = Math.round((0.008 + tier * 0.0035) * rm * 1000) / 1000; break;
              case "hpRegen": stats.hpRegen = round(P * 0.06 * rm); break;
              case "mpRegen": stats.mpRegen = round(P * 0.04 * rm); break;
              case "attackSpeed": stats.attackSpeed = Math.round((0.02 + tier * 0.004) * rm * 100) / 100; break;
              case "moveSpeed": stats.moveSpeed = Math.round((0.03 + tier * 0.006 + seed * 0.001) * rm * 100) / 100; break;
              case "magicDefense": stats.magicDefense = round((stats.magicDefense ?? 0) + P * 0.12 * rm); break;
              default: break;
            }
          }

          const attrs: Partial<Record<AttrKey, number>> = {};
          const attrBudget = Math.max(1, Math.round((1.1 + tier * 0.85) * rm));
          prof.attrs.forEach((a, ai) => {
            attrs[a] = Math.max(1, Math.round(attrBudget / (ai + 1.2)));
          });

          const effect = rIdx >= 3 ? EFFECT_POOL[(tier + i + rIdx) % EFFECT_POOL.length](tier) : undefined;

          out.push({
            id: `eq_t${tier}_${slot}_${RIN[rarity]}_${i}`,
            name: nameFor(slot, tier, rarity, i),
            slot,
            rarity,
            tier,
            levelReq,
            classReq: null,
            attrs,
            stats,
            value: Math.round(40 * Math.pow(tier, 2.2) * RARITY_META[rarity].sell * 0.5) + 25,
            effect,
            flavor: theme.flavor,
            source: `${theme.adj} tier ${tier}`,
          });
        }
      }
    }
  }
  return out;
}

/* ------------------------------------------------------------------ uniques */
const uq = (
  id: string,
  name: string,
  slot: SlotId,
  rarity: Rarity,
  tier: number,
  stats: Partial<StatBlock>,
  attrs: Partial<Record<AttrKey, number>>,
  effect: EquipEffect,
  flavor: string,
  source: string,
  classReq: EquipmentDef["classReq"] = null,
): EquipmentDef => ({
  id,
  name,
  slot,
  rarity,
  tier,
  levelReq: TIER_LEVELS[tier - 1],
  classReq,
  attrs,
  stats,
  value: Math.round(60 * Math.pow(tier, 2.3) * RARITY_META[rarity].sell),
  effect,
  flavor,
  source,
});

export const UNIQUES: EquipmentDef[] = [
  uq("uq_marrowbark_branch", "Marrowbark's Last Root", "weapon", "epic", 1,
    { attack: 34, magicAttack: 14, hp: 60, hpRegen: 6 }, { str: 4, vit: 5 },
    { text: "+18% damage against Plants; heals 3% of damage dealt", kind: "vsFamily", family: "plant", value: 0.18 },
    "The root kept growing for three days after you took it.", "Old Marrowbark"),
  uq("uq_grove_bark", "Grovewarden's Split Bark", "armor", "epic", 1,
    { defense: 30, magicDefense: 22, hp: 190, damageReduction: 0.03 }, { vit: 6 },
    { text: "Reflects 14% of damage taken", kind: "thorns", value: 0.14 },
    "Still sappy at the seams.", "Old Marrowbark"),
  uq("uq_moonjaw_fang", "Moonjaw, the Long Night", "weapon", "legendary", 2,
    { attack: 122, critRate: 0.07, critDamage: 0.25, penetration: 0.05 }, { str: 8, dex: 10, luk: 4 },
    { text: "+22% damage against Beasts; critical hits inflict Hemorrhage", kind: "vsFamily", family: "beast", value: 0.22 },
    "Sharpened by three hundred winters of not being fed enough.", "Moonjaw"),
  uq("uq_pack_torc", "Torc of the Silent Pack", "necklace", "legendary", 2,
    { magicDefense: 44, mp: 90, mpRegen: 8, evasion: 30 }, { dex: 8, wis: 6 },
    { text: "+12% evasion while below half HP", kind: "guard", value: 0.12 },
    "Six wolves' names are scratched inside. One is crossed out.", "Moonjaw"),
  uq("uq_ash_diadem", "Diadem of the Ashen Queen", "helmet", "legendary", 3,
    { defense: 88, magicDefense: 120, hp: 420, statusResist: 0.14, mp: 160 }, { wis: 14, int: 10, vit: 8 },
    { text: "+20% damage against Undead", kind: "vsFamily", family: "undead", value: 0.2 },
    "Signed in ash so the reign could never legally end.", "Sepulchra"),
  uq("uq_abdication", "The Abdication Blade", "weapon", "legendary", 3,
    { attack: 258, magicAttack: 120, critDamage: 0.35, penetration: 0.09 }, { str: 14, int: 8, luk: 6 },
    { text: "+26% damage to enemies below 25% HP", kind: "executioner", value: 0.26 },
    "It has only ever been used to end things.", "Sepulchra"),
  uq("uq_stormcrown_scale", "Stormcrown Scalemail", "armor", "legendary", 4,
    { defense: 330, magicDefense: 260, hp: 1450, resistance: 0.1, damageReduction: 0.06 }, { vit: 20, str: 10 },
    { text: "Reflects 26% of damage taken", kind: "thorns", value: 0.26 },
    "Each scale carries a little of the storm's opinion.", "Vhaarik Stormcrown"),
  uq("uq_peak_lantern", "The Peak That Walks", "artifact", "legendary", 4,
    { attack: 130, magicAttack: 150, critDamage: 0.4, resistance: 0.12, mp: 300 }, { int: 16, wis: 12, luk: 8 },
    { text: "+16% damage against Dragons", kind: "vsFamily", family: "dragon", value: 0.16 },
    "Holds one bottled minute of the summit storm.", "Vhaarik Stormcrown"),
  uq("uq_solar_petition", "Petition Answered", "weapon", "legendary", 5,
    { attack: 470, magicAttack: 520, critRate: 0.09, penetration: 0.12 }, { int: 26, wis: 14 },
    { text: "Heals for 7% of damage dealt", kind: "lifesteal", value: 0.07 },
    "The sun's reply, folded into a shape you can swing.", "Ithek-Rah"),
  uq("uq_glass_reliquary", "Reliquary of Nine Sands", "artifact", "legendary", 5,
    { magicAttack: 400, magicDefense: 300, mp: 700, mpRegen: 40, statusResist: 0.18 }, { wis: 22, int: 18, luk: 10 },
    { text: "Critical hits restore 22 MP", kind: "manaLeech", value: 22 },
    "Nine grains of sand, each labelled with a different year.", "Ithek-Rah"),
  uq("uq_still_pearl_band", "Band of Still Water", "ring", "legendary", 6,
    { magicAttack: 340, critDamage: 0.55, mp: 620, resistance: 0.16 }, { wis: 24, luk: 16 },
    { text: "+24% damage against Plants", kind: "vsFamily", family: "plant", value: 0.24 },
    "The pearl inside does not move when the ring does.", "The Stillmother"),
  uq("uq_grey_accord_blade", "Terms of the Grey Accord", "weapon", "mythic", 7,
    { attack: 1500, magicAttack: 700, critRate: 0.12, critDamage: 0.6, penetration: 0.18 }, { str: 44, dex: 24, luk: 18 },
    { text: "+30% damage against Undead; +12% damage to Elites and Bosses", kind: "vsFamily", family: "undead", value: 0.3 },
    "One blade ended a war. It has not been told the war is over.", "Marshal Corvane"),
  uq("uq_forgefather_core", "The Unhoused Core", "artifact", "mythic", 8,
    { attack: 900, magicAttack: 1000, hp: 5200, damageReduction: 0.1, hpRegen: 400 }, { vit: 42, str: 26, int: 26 },
    { text: "Reduces damage from Elites and Bosses by 16%", kind: "guard", value: 0.16 },
    "A small, furious sun in a housing that was never finished.", "The Unhoused Forgefather"),
  uq("uq_ninefold_seal_ring", "Signet of the Ninefold Throne", "ring", "mythic", 9,
    { attack: 1100, magicAttack: 1200, critRate: 0.14, critDamage: 0.8, penetration: 0.22 }, { luk: 46, int: 32, str: 24 },
    { text: "+34% damage against Demons", kind: "vsFamily", family: "demon", value: 0.34 },
    "Wearing it makes doors in the Dominion open unasked.", "Azrekaal"),
  uq("uq_hollow_crown", "The Hollow Crown Itself", "helmet", "mythic", 10,
    { defense: 1800, magicDefense: 2400, hp: 14000, statusResist: 0.3, resistance: 0.25, mp: 3000 }, { vit: 60, wis: 50, int: 40 },
    { text: "+22% damage to enemies below 25% HP", kind: "executioner", value: 0.22 },
    "It fits. That is the worst part.", "The Hollow Crown"),
  uq("uq_gravenmaw_tooth", "Gravenmaw's Late Star", "weapon", "mythic", 10,
    { attack: 4200, magicAttack: 3800, critRate: 0.18, critDamage: 1.1, penetration: 0.3 }, { str: 70, dex: 44, int: 44, luk: 30 },
    { text: "Heals for 12% of damage dealt", kind: "lifesteal", value: 0.12 },
    "A tooth from the thing that is eating the edge of the map.", "GRAVENMAW"),
];

export const EQUIPMENT: EquipmentDef[] = [...generate(), ...UNIQUES];
export const EQUIP_MAP: Record<string, EquipmentDef> = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e]));

export function equipmentByTier(tier: number, rarity?: Rarity): EquipmentDef[] {
  return EQUIPMENT.filter((e) => e.tier === tier && (!rarity || e.rarity === rarity) && !e.id.startsWith("uq_"));
}
