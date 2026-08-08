import type { ClassId, SkillDef, SkillEffectDef, StatusSeed } from "@/game/types";

const st = (id: string, name: string, kind: StatusSeed["kind"], turns: number, potency: number, stat?: StatusSeed["stat"]): StatusSeed => ({
  id, name, kind, turns, potency, stat,
});

function active(
  id: string,
  classId: ClassId,
  name: string,
  levelReq: number,
  mpCost: number,
  cooldown: number,
  description: string,
  effect: SkillEffectDef,
): SkillDef {
  const tierScale = 1 + levelReq / 24;
  return {
    id,
    name,
    classId,
    type: "active",
    levelReq,
    maxLevel: 10,
    mpCost,
    mpPerLevel: Math.max(1, Math.round(mpCost * 0.11)),
    cooldown,
    description,
    effect,
    upgradeGold: Math.round(340 * Math.pow(tierScale, 3.1)),
    upgradeShards: Math.max(1, Math.round(levelReq / 8) + 1),
  };
}

function passive(
  id: string,
  classId: ClassId,
  name: string,
  levelReq: number,
  description: string,
  mods: SkillDef["passive"],
): SkillDef {
  const tierScale = 1 + levelReq / 24;
  return {
    id,
    name,
    classId,
    type: "passive",
    levelReq,
    maxLevel: 10,
    mpCost: 0,
    mpPerLevel: 0,
    cooldown: 0,
    description,
    passive: mods,
    upgradeGold: Math.round(300 * Math.pow(tierScale, 3.1)),
    upgradeShards: Math.max(1, Math.round(levelReq / 9) + 1),
  };
}

export const SKILLS: SkillDef[] = [
  /* ---------------------------------------------------------- IRONSWORN */
  active("iron_cleave", "ironsworn", "Iron Cleave", 1, 12, 2, "A committed downward cut that sunders armour.",
    { power: 1.55, powerPerLevel: 0.16, scaling: "physical", status: st("sunder", "Sunder", "debuff", 3, 0.18, "defense") }),
  passive("vow_of_iron", "ironsworn", "Vow of Iron", 1, "The oath thickens the blood. Increases max HP and damage reduction.",
    { mods: { hp: 60, damageReduction: 0.015 }, modsPerLevel: { hp: 55, damageReduction: 0.006 } }),
  active("oath_bulwark", "ironsworn", "Oathbound Bulwark", 8, 26, 4, "Plants your stance: gain a shield and Barkhide-grade defense.",
    { power: 0.4, powerPerLevel: 0.06, scaling: "physical", shieldPct: 0.16, selfBuff: st("guard", "Oathguard", "buff", 3, 0.3, "defense") }),
  active("sundering_arc", "ironsworn", "Sundering Arc", 18, 44, 3, "A two-hit sweep that punishes heavy armour.",
    { hits: 2, power: 1.05, powerPerLevel: 0.11, scaling: "physical", ignoreDefense: 0.25 }),
  passive("scarwright", "ironsworn", "Scarwright", 26, "Every scar tightens the grip. Increases attack and critical damage.",
    { mods: { attack: 22, critDamage: 0.05 }, modsPerLevel: { attack: 20, critDamage: 0.03 } }),
  active("last_stand_oath", "ironsworn", "Oath of the Last Stand", 38, 96, 6, "Heavy strike that also restores health based on damage dealt.",
    { power: 2.6, powerPerLevel: 0.26, scaling: "physical", lifestealPct: 0.35 }),
  active("verdict_iron", "ironsworn", "Verdict of Iron", 58, 210, 7, "Three brutal blows. Bonus damage to Bosses.",
    { hits: 3, power: 1.35, powerPerLevel: 0.14, scaling: "physical", bonusVsRank: { rank: "boss", mult: 1.25 } }),

  /* ---------------------------------------------------------- BULWARK */
  active("tower_guard", "bulwark", "Tower Guard", 1, 14, 3, "Raise the tower shield: large shield value and a counter-thorn.",
    { power: 0.3, powerPerLevel: 0.05, scaling: "physical", shieldPct: 0.22, selfBuff: st("aegis", "Aegis", "buff", 3, 0.35, "defense") }),
  passive("riposte_line", "bulwark", "Riposte Line", 1, "Trained counters. Increases defense and reflects damage.",
    { mods: { defense: 18, damageReduction: 0.02 }, modsPerLevel: { defense: 16, damageReduction: 0.007 } }),
  active("shieldbreak", "bulwark", "Shieldbreak Charge", 9, 28, 3, "Slam forward, stunning weaker foes.",
    { power: 1.5, powerPerLevel: 0.15, scaling: "physical", status: st("stun", "Stagger", "stun", 1, 1) }),
  active("bastion_call", "bulwark", "Bastion Call", 20, 52, 5, "Heal and cleanse; the line holds.",
    { power: 0, powerPerLevel: 0, scaling: "physical", healPct: 0.22, healPerLevel: 0.03, shieldPct: 0.12 }),
  passive("unmoved", "bulwark", "Unmoved Doctrine", 28, "Nothing shifts you. Increases max HP and status resistance.",
    { mods: { hp: 110, statusResist: 0.03 }, modsPerLevel: { hp: 95, statusResist: 0.015 } }),
  active("judgement_wall", "bulwark", "Wall of Judgement", 40, 110, 6, "Counterattack scaled off your defense rather than attack.",
    { power: 2.1, powerPerLevel: 0.22, scaling: "physical", ignoreDefense: 0.2, selfBuff: st("aegis", "Aegis", "buff", 2, 0.4, "defense") }),
  active("nine_day_stand", "bulwark", "The Nine-Day Stand", 60, 230, 8, "Massive shield, full cleanse, and a punishing riposte.",
    { power: 2.4, powerPerLevel: 0.24, scaling: "physical", shieldPct: 0.4, healPct: 0.2, healPerLevel: 0.02 }),

  /* ---------------------------------------------------------- BLOODHOWL */
  active("ruin_swing", "bloodhowl", "Ruin Swing", 1, 10, 2, "A reckless swing. Hits hard, leaves you open.",
    { power: 1.75, powerPerLevel: 0.19, scaling: "physical", status: st("bleed", "Hemorrhage", "dot", 3, 0.18) }),
  passive("blood_tempo", "bloodhowl", "Blood Tempo", 1, "The wound sings. Increases attack and critical rate.",
    { mods: { attack: 16, critRate: 0.012 }, modsPerLevel: { attack: 18, critRate: 0.008 } }),
  active("crimson_rush", "bloodhowl", "Crimson Rush", 8, 24, 3, "Two savage hits; heals from the second.",
    { hits: 2, power: 1.1, powerPerLevel: 0.12, scaling: "physical", lifestealPct: 0.18 }),
  active("howl_ruin", "bloodhowl", "Howl of Ruin", 16, 40, 4, "A frenzy that raises attack sharply for several turns.",
    { power: 0.5, powerPerLevel: 0.08, scaling: "physical", selfBuff: st("frenzy", "Frenzy", "buff", 4, 0.35, "attack") }),
  passive("pain_ledger", "bloodhowl", "Pain Ledger", 24, "Damage taken is converted into damage dealt. Increases critical damage.",
    { mods: { critDamage: 0.08, attack: 20 }, modsPerLevel: { critDamage: 0.05, attack: 22 } }),
  active("marrow_render", "bloodhowl", "Marrow Render", 36, 88, 5, "Four frantic slashes that ignore part of enemy armour.",
    { hits: 4, power: 0.85, powerPerLevel: 0.09, scaling: "physical", ignoreDefense: 0.3 }),
  active("red_apotheosis", "bloodhowl", "Red Apotheosis", 56, 200, 7, "Everything you have, at once. Enormous damage, heavy lifesteal.",
    { power: 3.4, powerPerLevel: 0.34, scaling: "physical", lifestealPct: 0.3, status: st("bleed", "Hemorrhage", "dot", 4, 0.32) }),

  /* ---------------------------------------------------------- DUSKRUNNER */
  active("splitshaft", "duskrunner", "Splitshaft", 1, 11, 2, "Fires two arrows along the same line.",
    { hits: 2, power: 0.95, powerPerLevel: 0.1, scaling: "physical" }),
  passive("windread_step", "duskrunner", "Windread", 1, "Reads the wind. Increases accuracy and evasion.",
    { mods: { accuracy: 14, evasion: 10 }, modsPerLevel: { accuracy: 13, evasion: 9 } }),
  active("hamstring_shot", "duskrunner", "Hamstring Shot", 8, 22, 3, "Cripples the target's attack for several turns.",
    { power: 1.25, powerPerLevel: 0.13, scaling: "physical", status: st("sap", "Sap", "debuff", 3, 0.2, "attack") }),
  active("volley_thirteen", "duskrunner", "Volley of Thirteen", 18, 46, 4, "A rain of shafts — five hits at reduced power.",
    { hits: 5, power: 0.62, powerPerLevel: 0.07, scaling: "physical" }),
  passive("beastlore", "duskrunner", "Beastlore", 26, "Knows where things bleed. Increases critical rate and critical damage.",
    { mods: { critRate: 0.02, critDamage: 0.06 }, modsPerLevel: { critRate: 0.011, critDamage: 0.04 } }),
  active("piercing_dusk", "duskrunner", "Piercing Dusk", 38, 92, 5, "One arrow through everything in the way.",
    { power: 2.5, powerPerLevel: 0.25, scaling: "physical", ignoreDefense: 0.4 }),
  active("last_light_volley", "duskrunner", "Last Light Volley", 58, 205, 7, "Seven arrows before the light goes.",
    { hits: 7, power: 0.72, powerPerLevel: 0.08, scaling: "physical", bonusVsRank: { rank: "elite", mult: 1.2 } }),

  /* ---------------------------------------------------------- NIGHTVEIL */
  active("shade_puncture", "nightveil", "Shade Puncture", 1, 12, 2, "A precise thrust into the gap in the guard.",
    { power: 1.6, powerPerLevel: 0.17, scaling: "physical", ignoreDefense: 0.25 }),
  passive("veil_step", "nightveil", "Veil Step", 1, "Moves between attentions. Increases evasion and critical rate.",
    { mods: { evasion: 12, critRate: 0.015 }, modsPerLevel: { evasion: 11, critRate: 0.009 } }),
  active("hemorrhage", "nightveil", "Ledger Cut", 9, 26, 3, "Opens a deep bleed that worsens over time.",
    { power: 1.25, powerPerLevel: 0.12, scaling: "physical", status: st("bleed", "Hemorrhage", "dot", 4, 0.3) }),
  active("umbral_flurry", "nightveil", "Umbral Flurry", 19, 48, 4, "Four strikes from four directions.",
    { hits: 4, power: 0.8, powerPerLevel: 0.09, scaling: "physical" }),
  passive("assassins_math", "nightveil", "Assassin's Arithmetic", 27, "Counts to one. Increases critical damage and penetration.",
    { mods: { critDamage: 0.1, penetration: 0.02 }, modsPerLevel: { critDamage: 0.06, penetration: 0.012 } }),
  active("throat_of_night", "nightveil", "Throat of Night", 39, 96, 5, "Execution strike; devastating against wounded targets.",
    { power: 2.4, powerPerLevel: 0.26, scaling: "physical", ignoreDefense: 0.35, bonusVsRank: { rank: "normal", mult: 1.4 } }),
  active("name_off_the_list", "nightveil", "Name Off The List", 59, 210, 8, "The contract closes. Colossal single-target damage.",
    { power: 4.2, powerPerLevel: 0.4, scaling: "physical", ignoreDefense: 0.45 }),

  /* ---------------------------------------------------------- RUNEWEAVER */
  active("ember_script", "runeweaver", "Ember Script", 1, 14, 2, "Writes a burning glyph on the target.",
    { power: 1.6, powerPerLevel: 0.18, scaling: "magical", status: st("burn", "Scorch", "dot", 3, 0.24) }),
  passive("mana_font", "runeweaver", "Mana Font", 1, "A deeper well. Increases max MP and MP regeneration.",
    { mods: { mp: 60, mpRegen: 4 }, modsPerLevel: { mp: 55, mpRegen: 3 } }),
  active("rime_sentence", "runeweaver", "Rime Sentence", 8, 30, 3, "Freezes the target's tempo.",
    { power: 1.45, powerPerLevel: 0.15, scaling: "magical", status: st("chill", "Deepchill", "debuff", 3, 0.25, "attackSpeed") }),
  active("cascading_glyph", "runeweaver", "Cascading Glyph", 18, 54, 4, "Three chained glyph detonations.",
    { hits: 3, power: 0.95, powerPerLevel: 0.1, scaling: "magical" }),
  passive("arcane_syntax", "runeweaver", "Arcane Syntax", 26, "Cleaner grammar, sharper spells. Increases magic attack and penetration.",
    { mods: { magicAttack: 26, penetration: 0.015 }, modsPerLevel: { magicAttack: 24, penetration: 0.01 } }),
  active("unwritten_word", "runeweaver", "The Unwritten Word", 38, 104, 5, "Erases a portion of the target's defense, then strikes.",
    { power: 2.7, powerPerLevel: 0.28, scaling: "magical", ignoreDefense: 0.4, status: st("sunder", "Erased Guard", "debuff", 3, 0.25, "defense") }),
  active("final_stanza", "runeweaver", "Final Stanza", 58, 230, 8, "The sentence completes itself. Immense arcane damage.",
    { power: 4.0, powerPerLevel: 0.42, scaling: "magical", status: st("burn", "Scorch", "dot", 4, 0.4) }),

  /* ---------------------------------------------------------- DAWNKEEPER */
  active("dawnmend", "dawnkeeper", "Dawnmend", 1, 16, 3, "Restores health and cleanses one affliction.",
    { power: 0, powerPerLevel: 0, scaling: "magical", healPct: 0.2, healPerLevel: 0.035 }),
  passive("censure_light", "dawnkeeper", "Censure", 1, "Lanternlight punishes the unclean. Increases magic attack and status resistance.",
    { mods: { magicAttack: 14, statusResist: 0.025 }, modsPerLevel: { magicAttack: 15, statusResist: 0.014 } }),
  active("lantern_brand", "dawnkeeper", "Lantern Brand", 8, 28, 2, "Holy damage; devastating to Undead.",
    { power: 1.5, powerPerLevel: 0.16, scaling: "magical", bonusVsRank: { rank: "elite", mult: 1.1 } }),
  active("wardsong", "dawnkeeper", "Wardsong", 18, 50, 4, "A shield of held morning.",
    { power: 0, powerPerLevel: 0, scaling: "magical", shieldPct: 0.24, selfBuff: st("ward", "Wardsong", "buff", 3, 0.3, "magicDefense") }),
  passive("morning_promise", "dawnkeeper", "Morning Is A Promise", 26, "Sustained light. Increases HP regeneration and max HP.",
    { mods: { hpRegen: 22, hp: 90 }, modsPerLevel: { hpRegen: 20, hp: 80 } }),
  active("radiant_verdict", "dawnkeeper", "Radiant Verdict", 38, 100, 5, "Judgement that heals you for part of the damage.",
    { power: 2.5, powerPerLevel: 0.26, scaling: "magical", lifestealPct: 0.4 }),
  active("hold_the_dawn", "dawnkeeper", "Hold The Dawn", 58, 215, 7, "Full cleanse, enormous heal, and a burst of holy fire.",
    { power: 2.2, powerPerLevel: 0.24, scaling: "magical", healPct: 0.42, healPerLevel: 0.04, shieldPct: 0.2 }),

  /* ---------------------------------------------------------- STORMBINDER */
  active("arc_brand", "stormbinder", "Arc Brand", 1, 13, 2, "A weapon strike that discharges Static.",
    { power: 1.5, powerPerLevel: 0.16, scaling: "physical", status: st("static", "Static", "debuff", 3, 0.15, "evasion") }),
  passive("static_field", "stormbinder", "Static Field", 1, "Charge clings to you. Increases attack and magic attack.",
    { mods: { attack: 12, magicAttack: 14 }, modsPerLevel: { attack: 12, magicAttack: 13 } }),
  active("conduction_strike", "stormbinder", "Conduction Strike", 9, 30, 3, "Weapon and spell in the same motion — two hits, mixed scaling.",
    { hits: 2, power: 1.15, powerPerLevel: 0.12, scaling: "magical" }),
  active("thunder_shackle", "stormbinder", "Thunder Shackle", 19, 52, 4, "Chains the target in place — chance to stun.",
    { power: 1.7, powerPerLevel: 0.18, scaling: "magical", status: st("stun", "Shackled", "stun", 1, 1) }),
  passive("weather_contract", "stormbinder", "Weather Contract", 27, "The contract pays out. Increases critical rate and max MP.",
    { mods: { critRate: 0.018, mp: 60 }, modsPerLevel: { critRate: 0.011, mp: 55 } }),
  active("stormfall", "stormbinder", "Stormfall", 39, 102, 5, "Three descending strikes of weaponised weather.",
    { hits: 3, power: 1.25, powerPerLevel: 0.13, scaling: "magical", ignoreDefense: 0.22 }),
  active("name_the_lightning", "stormbinder", "Name The Lightning", 59, 225, 8, "It learns your name and answers to it.",
    { power: 3.8, powerPerLevel: 0.4, scaling: "magical", lifestealPct: 0.15, status: st("static", "Overcharged", "debuff", 4, 0.25, "evasion") }),
];

export const SKILL_MAP: Record<string, SkillDef> = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

export function skillsForClass(classId: ClassId): SkillDef[] {
  return SKILLS.filter((s) => s.classId === classId).sort((a, b) => a.levelReq - b.levelReq);
}
