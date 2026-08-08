import type { Element, MonsterAbility, MonsterClass, MonsterDef, StatusSeed } from "@/game/types";

/* ------------------------------------------------------------------ status seeds */
const S = {
  bleed: (t = 3, p = 0.22): StatusSeed => ({ id: "bleed", name: "Hemorrhage", kind: "dot", turns: t, potency: p }),
  burn: (t = 3, p = 0.25): StatusSeed => ({ id: "burn", name: "Scorch", kind: "dot", turns: t, potency: p, element: "flame" }),
  poison: (t = 4, p = 0.18): StatusSeed => ({ id: "poison", name: "Venom", kind: "dot", turns: t, potency: p, element: "verdant" }),
  rot: (t = 4, p = 0.3): StatusSeed => ({ id: "rot", name: "Rot", kind: "dot", turns: t, potency: p, element: "void" }),
  chill: (t = 3, p = 0.2): StatusSeed => ({ id: "chill", name: "Deepchill", kind: "debuff", turns: t, potency: p, stat: "attackSpeed", element: "frost" }),
  weaken: (t = 3, p = 0.18): StatusSeed => ({ id: "weaken", name: "Sap", kind: "debuff", turns: t, potency: p, stat: "attack" }),
  sunder: (t = 3, p = 0.25): StatusSeed => ({ id: "sunder", name: "Sunder", kind: "debuff", turns: t, potency: p, stat: "defense" }),
  blind: (t = 2, p = 0.3): StatusSeed => ({ id: "blind", name: "Gloom", kind: "debuff", turns: t, potency: p, stat: "accuracy" }),
  stun: (t = 1): StatusSeed => ({ id: "stun", name: "Stagger", kind: "stun", turns: t, potency: 1 }),
  fury: (t = 3, p = 0.35): StatusSeed => ({ id: "fury", name: "Frenzy", kind: "buff", turns: t, potency: p, stat: "attack" }),
  bark: (t = 3, p = 0.4): StatusSeed => ({ id: "bark", name: "Barkhide", kind: "buff", turns: t, potency: p, stat: "defense" }),
};

/* ------------------------------------------------------------------ ability library */
const A = (
  id: string,
  name: string,
  kind: MonsterAbility["kind"],
  power: number,
  chance: number,
  cooldown: number,
  text: string,
  status?: StatusSeed,
  element?: Element,
): MonsterAbility => ({ id, name, kind, power, chance, cooldown, text, status, element });

export const ABILITIES: Record<string, MonsterAbility> = {
  maul: A("maul", "Maul", "strike", 1.35, 0.4, 2, "{m} lunges with a savage maul!", S.bleed(3, 0.2)),
  pounce: A("pounce", "Pounce", "burst", 1.55, 0.35, 3, "{m} coils and pounces from the brush!"),
  howl: A("howl", "Rally Howl", "buff", 0, 0.3, 4, "{m} howls — its muscles swell with fury.", S.fury()),
  spores: A("spores", "Spore Burst", "debuff", 0.7, 0.4, 3, "{m} bursts a sac of choking spores.", S.poison(), "verdant"),
  thorn: A("thorn", "Thorn Lash", "strike", 1.3, 0.4, 2, "{m} whips a barbed vine.", S.bleed(2, 0.16), "verdant"),
  grave_chill: A("grave_chill", "Grave Chill", "debuff", 0.9, 0.4, 3, "{m} exhales the cold of a shut tomb.", S.chill(), "frost"),
  bone_throw: A("bone_throw", "Bonecast", "strike", 1.25, 0.45, 2, "{m} hurls a splintered femur."),
  curse: A("curse", "Withering Curse", "debuff", 0.6, 0.35, 4, "{m} traces a curse in the air.", S.weaken(), "void"),
  drain: A("drain", "Marrow Drain", "drain", 1.1, 0.35, 3, "{m} drinks your vitality.", undefined, "void"),
  rockfall: A("rockfall", "Rockfall", "burst", 1.6, 0.3, 4, "{m} shears the cliff face down on you!", S.stun()),
  gale: A("gale", "Ridge Gale", "strike", 1.2, 0.4, 2, "{m} calls a screaming ridge wind.", S.blind(), "storm"),
  sandblast: A("sandblast", "Sandblast", "debuff", 0.95, 0.45, 3, "{m} scours you with glass-hot sand.", S.blind(2, 0.35)),
  scorch: A("scorch", "Scorching Coil", "strike", 1.4, 0.4, 3, "{m} wraps you in burning coils.", S.burn(), "flame"),
  mire: A("mire", "Mirebind", "debuff", 0.8, 0.4, 3, "{m} drags you into sucking mud.", S.chill(3, 0.25)),
  plague: A("plague", "Plaguebreath", "debuff", 1.0, 0.4, 3, "{m} breathes a green fog.", S.rot(), "void"),
  warcry: A("warcry", "Dead Warcry", "buff", 0, 0.3, 5, "{m} raises a battle cry from a war long lost.", S.fury(4, 0.4)),
  cleave: A("cleave", "Ruinous Cleave", "burst", 1.7, 0.35, 3, "{m} cleaves in a wide arc!", S.sunder()),
  shadowstep: A("shadowstep", "Shadowstep", "burst", 1.65, 0.3, 3, "{m} folds into the dark and strikes from behind!", undefined, "shadow"),
  voidlance: A("voidlance", "Void Lance", "burst", 1.8, 0.35, 3, "{m} throws a lance of unmaking.", S.sunder(3, 0.3), "void"),
  hellbrand: A("hellbrand", "Hellbrand", "strike", 1.5, 0.4, 2, "{m} brands you with sulfur fire.", S.burn(4, 0.3), "flame"),
  mend: A("mend", "Knit Flesh", "heal", 0.06, 0.28, 5, "{m} knits its wounds closed."),
  aegis: A("aegis", "Iron Aegis", "buff", 0, 0.3, 4, "{m} sets its guard.", S.bark()),
  quake: A("quake", "Sundering Quake", "burst", 1.85, 0.3, 4, "The ground splits beneath you!", S.stun()),
  soulburn: A("soulburn", "Soulburn", "drain", 1.35, 0.35, 3, "{m} siphons the light from your chest.", S.weaken(3, 0.2), "shadow"),
  starfall: A("starfall", "Falling Star", "burst", 2.0, 0.3, 4, "A shard of dead sky falls!", S.burn(3, 0.35), "void"),
  frostnova: A("frostnova", "Rime Nova", "burst", 1.7, 0.35, 3, "{m} detonates a ring of rime.", S.chill(3, 0.3), "frost"),
  judgement: A("judgement", "Grey Judgement", "burst", 1.9, 0.35, 4, "{m} pronounces judgement.", S.sunder(4, 0.3), "holy"),
};

const ab = (...ids: string[]) => ids.map((i) => ABILITIES[i]);

/* ------------------------------------------------------------------ scaling */
const RANK = {
  normal: { hp: 1, atk: 1, def: 1, exp: 1, gold: 1, dr: 0 },
  elite: { hp: 2.3, atk: 1.32, def: 1.35, exp: 2.8, gold: 2.4, dr: 0.04 },
  rare: { hp: 2.0, atk: 1.45, def: 1.2, exp: 3.6, gold: 4.0, dr: 0.03 },
  champion: { hp: 3.6, atk: 1.55, def: 1.6, exp: 5.2, gold: 4.4, dr: 0.06 },
  boss: { hp: 6, atk: 1.8, def: 1.8, exp: 12, gold: 10, dr: 0.09 },
  world: { hp: 11, atk: 2.05, def: 2.1, exp: 24, gold: 20, dr: 0.12 },
} as const satisfies Record<MonsterClass, { hp: number; atk: number; def: number; exp: number; gold: number; dr: number }>;

interface Seed {
  slug: string;
  name: string;
  family: string;
  element: Element;
  rank: MonsterClass;
  lvl: number;
  hpMod?: number;
  atkMod?: number;
  defMod?: number;
  evaMod?: number;
  crit?: number;
  magic?: boolean;
  abilities: string[];
  desc: string;
  loot?: string;
  phases?: MonsterDef["phases"];
  enrageTurn?: number;
  firstKill?: MonsterDef["firstKillReward"];
}

function build(regionId: string, s: Seed): MonsterDef {
  const L = s.lvl;
  const r = RANK[s.rank];
  // Deeper regions escalate faster than gear does, so late content stays dangerous.
  const hpCurve = 1 + L * 0.02;
  const atkCurve = 1 + L * 0.045;
  const hp = Math.round((60 + L * L * 1.5 + L * 26) * r.hp * hpCurve * (s.hpMod ?? 1));
  const attack = Math.round((10 + L * 3.05 + Math.pow(L, 1.34) * 0.62) * r.atk * atkCurve * (s.atkMod ?? 1));
  const defense = Math.round((4 + L * 2.35) * r.def * (s.defMod ?? 1));
  const accuracy = Math.round(18 + L * 3.15 * (s.rank === "normal" ? 1 : 1.12));
  const evasion = Math.round((5 + L * 2.05) * (s.evaMod ?? 1));
  const exp = Math.round((16 + L * L * 0.95 + L * 9) * r.exp);
  const gold = Math.round((9 + L * 4.4) * r.gold);
  return {
    id: `m_${regionId}_${s.slug}`,
    name: s.name,
    family: s.family,
    rank: s.rank,
    level: L,
    region: regionId,
    element: s.element,
    hp,
    attack,
    defense,
    accuracy,
    evasion,
    critRate: s.crit ?? (s.rank === "normal" ? 0.05 : 0.1),
    damageReduction: r.dr,
    exp,
    gold,
    lootTable: s.loot ?? `lt_${regionId}_${s.rank}`,
    description: s.desc,
    abilities: ab(...s.abilities),
    magic: s.magic,
    phases: s.phases,
    enrageTurn: s.enrageTurn ?? (s.rank === "boss" ? 14 : s.rank === "world" ? 18 : undefined),
    firstKillReward: s.firstKill,
  };
}

const phase = (atHpPct: number, name: string, announce: string, attackMod: number, defenseMod: number, extraAbility?: string) => ({
  atHpPct,
  name,
  announce,
  attackMod,
  defenseMod,
  extraAbility,
});

/* ------------------------------------------------------------------ bestiary by region */
const SEEDS: Record<string, Seed[]> = {
  eldermere: [
    { slug: "husk_rat", name: "Granary Husk-Rat", family: "vermin", element: "physical", rank: "normal", lvl: 1, abilities: ["maul"], desc: "Bloated on spoiled grain, it has forgotten how to be afraid of people." },
    { slug: "fen_toad", name: "Ditchwater Toad", family: "beast", element: "verdant", rank: "normal", lvl: 2, hpMod: 1.2, abilities: ["spores"], desc: "It swallows lanterns. Villagers can track them by the glow of their bellies." },
    { slug: "straw_effigy", name: "Walking Straw Effigy", family: "construct", element: "physical", rank: "normal", lvl: 3, defMod: 1.2, abilities: ["thorn"], desc: "Someone tied a warding charm to a scarecrow. The charm worked. Slightly too well." },
    { slug: "gate_moth", name: "Lantern-Eater Moth", family: "vermin", element: "shadow", rank: "normal", lvl: 4, evaMod: 1.3, abilities: ["blind" in ABILITIES ? "curse" : "curse"], desc: "It eats light. Not the lamp — the light." },
    { slug: "brine_rook", name: "Brinefeather Rook", family: "beast", element: "storm", rank: "normal", lvl: 5, abilities: ["gale"], desc: "A storm-crow that learned to mimic the village bell to draw people outside." },
    { slug: "hollow_watchman", name: "Hollow Watchman", family: "undead", element: "shadow", rank: "elite", lvl: 6, abilities: ["bone_throw", "curse"], desc: "Still walking his rounds. He does not know the wall he guards fell forty years ago." },
    { slug: "grain_tyrant", name: "The Grain Tyrant", family: "vermin", element: "physical", rank: "champion", lvl: 7, abilities: ["maul", "howl", "mend"], desc: "A rat the size of a hound, wearing a crown of chewed silver." },
  ],
  whisperbark: [
    { slug: "thornhound", name: "Thornhound", family: "beast", element: "verdant", rank: "normal", lvl: 7, abilities: ["maul", "pounce"], desc: "Bramble grows through its ribs. It does not appear to mind." },
    { slug: "moss_stalker", name: "Mossback Stalker", family: "beast", element: "verdant", rank: "normal", lvl: 8, evaMod: 1.25, abilities: ["pounce"], desc: "You will hear it exactly once, and only afterward." },
    { slug: "sap_wretch", name: "Sapwretch", family: "plant", element: "verdant", rank: "normal", lvl: 9, hpMod: 1.25, abilities: ["thorn", "spores"], desc: "A sapling that drank something it should not have from the shrine well." },
    { slug: "hollow_bark", name: "Hollowbark Sentinel", family: "plant", element: "verdant", rank: "normal", lvl: 11, defMod: 1.35, abilities: ["thorn", "aegis"], desc: "It counts intruders on its rings. There are too many rings." },
    { slug: "gloomwing", name: "Gloomwing Harrier", family: "beast", element: "shadow", rank: "normal", lvl: 12, evaMod: 1.3, crit: 0.12, abilities: ["pounce", "curse"], desc: "Owl-shaped, if an owl were mostly teeth and grudges." },
    { slug: "briar_matron", name: "Briar Matron", family: "plant", element: "verdant", rank: "elite", lvl: 13, abilities: ["thorn", "spores", "mend"], desc: "She grows children out of thorns and grieves each one." },
    { slug: "silver_alpha", name: "Silvermane Alpha", family: "beast", element: "physical", rank: "elite", lvl: 14, atkMod: 1.15, abilities: ["maul", "howl", "pounce"], desc: "The pack's memory. Kill it and the pack forgets this valley is theirs." },
    { slug: "wisp_devourer", name: "Wispbound Devourer", family: "spirit", element: "shadow", rank: "rare", lvl: 15, magic: true, abilities: ["curse", "drain", "soulburn"], desc: "A lantern-spirit that ate its keeper and kept the accent." },
  ],
  cairnfall: [
    { slug: "barrow_shade", name: "Barrow Shade", family: "undead", element: "shadow", rank: "normal", lvl: 15, magic: true, abilities: ["grave_chill", "curse"], desc: "A grief that outlived the person having it." },
    { slug: "cairn_knight", name: "Cairnbound Knight", family: "undead", element: "physical", rank: "normal", lvl: 17, defMod: 1.3, abilities: ["cleave", "aegis"], desc: "Armour welded shut by frost. Something inside still salutes." },
    { slug: "ossuary_hound", name: "Ossuary Hound", family: "undead", element: "shadow", rank: "normal", lvl: 18, abilities: ["maul", "bone_throw"], desc: "Assembled from four dogs and a great deal of spite." },
    { slug: "urnkeeper", name: "Urnkeeper Wight", family: "undead", element: "frost", rank: "normal", lvl: 19, magic: true, abilities: ["grave_chill", "drain"], desc: "It offers you an urn. Refusing is also an answer." },
    { slug: "pale_herald", name: "Pale Herald", family: "undead", element: "void", rank: "normal", lvl: 20, magic: true, abilities: ["curse", "soulburn"], desc: "It reads out the names of the dead, and adds new ones as it goes." },
    { slug: "grave_titan", name: "Gravestone Titan", family: "construct", element: "physical", rank: "elite", lvl: 21, hpMod: 1.2, abilities: ["quake", "rockfall", "aegis"], desc: "Nine hundred headstones walking as one body of complaint." },
    { slug: "crypt_widow", name: "Crypt Widow", family: "vermin", element: "void", rank: "elite", lvl: 22, crit: 0.15, abilities: ["poison" in ABILITIES ? "spores" : "spores", "drain", "shadowstep"], desc: "Her web is stitched through with old royal banners." },
    { slug: "oath_revenant", name: "Broken-Oath Revenant", family: "undead", element: "shadow", rank: "champion", lvl: 23, abilities: ["cleave", "warcry", "soulburn"], desc: "A knight who swore to hold the kingdom. Technically, he still is." },
  ],
  skyfang: [
    { slug: "crag_ram", name: "Cragfang Ram", family: "beast", element: "physical", rank: "normal", lvl: 24, atkMod: 1.1, abilities: ["maul", "quake"], desc: "It headbutts avalanches loose for fun." },
    { slug: "rime_harpy", name: "Rime Harpy", family: "beast", element: "frost", rank: "normal", lvl: 25, evaMod: 1.3, abilities: ["gale", "frostnova"], desc: "Sings in a register that cracks ice, teeth and morale." },
    { slug: "scree_golem", name: "Scree Golem", family: "construct", element: "physical", rank: "normal", lvl: 27, hpMod: 1.35, defMod: 1.3, abilities: ["rockfall", "aegis"], desc: "The mountain's immune response to climbers." },
    { slug: "storm_ascetic", name: "Storm Ascetic", family: "humanoid", element: "storm", rank: "normal", lvl: 28, magic: true, abilities: ["gale", "starfall"], desc: "He has been meditating in the lightning for nine years. It has opinions now." },
    { slug: "frost_wyrmling", name: "Frostcoil Wyrmling", family: "dragon", element: "frost", rank: "normal", lvl: 29, abilities: ["frostnova", "maul"], desc: "Barely a century old. Already unbearable." },
    { slug: "peak_warden", name: "Peakbound Warden", family: "construct", element: "storm", rank: "elite", lvl: 30, abilities: ["rockfall", "gale", "aegis"], desc: "Set to guard a summit shrine that no longer exists." },
    { slug: "avalanche_maw", name: "Avalanche Maw", family: "beast", element: "frost", rank: "elite", lvl: 32, hpMod: 1.15, abilities: ["frostnova", "quake", "mend"], desc: "White fur, white teeth, white silence afterwards." },
    { slug: "skyfang_raider", name: "Skyfang Raid-Captain", family: "humanoid", element: "physical", rank: "champion", lvl: 33, abilities: ["cleave", "warcry", "shadowstep"], desc: "Runs the only toll road through the pass. The toll is everything." },
  ],
  sunsear: [
    { slug: "glass_scorpion", name: "Glassback Scorpion", family: "vermin", element: "flame", rank: "normal", lvl: 34, crit: 0.13, abilities: ["spores", "sandblast"], desc: "Its shell is fused sand. Sunlight through it burns whatever it walks over." },
    { slug: "dune_stalker", name: "Dunestalk Prowler", family: "beast", element: "physical", rank: "normal", lvl: 35, evaMod: 1.3, abilities: ["pounce", "sandblast"], desc: "Swims through dunes the way sharks handle water." },
    { slug: "sun_husk", name: "Sun-Husked Pilgrim", family: "undead", element: "flame", rank: "normal", lvl: 36, abilities: ["hellbrand", "curse"], desc: "Still walking to a temple that the desert swallowed." },
    { slug: "mirage_djinn", name: "Mirage Djinn", family: "spirit", element: "flame", rank: "normal", lvl: 38, magic: true, evaMod: 1.4, abilities: ["scorch", "sandblast", "starfall"], desc: "It grants no wishes. It merely shows you a cooler place, until you walk into it." },
    { slug: "brass_sentinel", name: "Brass Tomb-Sentinel", family: "construct", element: "flame", rank: "normal", lvl: 39, defMod: 1.35, abilities: ["hellbrand", "aegis"], desc: "Brass melted, reset and re-melted for a thousand summers." },
    { slug: "sirocco_lord", name: "Sirocco Lord", family: "spirit", element: "storm", rank: "elite", lvl: 40, magic: true, abilities: ["gale", "sandblast", "starfall"], desc: "A wind with a title and a grudge." },
    { slug: "ash_serpent", name: "Ashcoil Serpent", family: "dragon", element: "flame", rank: "elite", lvl: 42, hpMod: 1.2, abilities: ["scorch", "hellbrand", "mend"], desc: "Sheds skins of glass that ring like bells when they shatter." },
    { slug: "tomb_vizier", name: "Vizier of Nine Sands", family: "humanoid", element: "void", rank: "champion", lvl: 43, magic: true, abilities: ["curse", "soulburn", "judgement"], desc: "He buried a kingdom to keep it tidy." },
  ],
  mirebloom: [
    { slug: "bog_leech", name: "Kingsize Bog Leech", family: "vermin", element: "verdant", rank: "normal", lvl: 44, hpMod: 1.25, abilities: ["drain", "mire"], desc: "Grows fat on whatever the swamp forgets to digest." },
    { slug: "fen_hag", name: "Fenlight Hag", family: "humanoid", element: "void", rank: "normal", lvl: 45, magic: true, abilities: ["curse", "plague"], desc: "She trades cures for names. She is very rich in names." },
    { slug: "mire_hulk", name: "Mirebound Hulk", family: "construct", element: "verdant", rank: "normal", lvl: 47, hpMod: 1.3, defMod: 1.2, abilities: ["quake", "mire"], desc: "Mud that has been angry long enough to develop shoulders." },
    { slug: "rot_blossom", name: "Rotblossom Carnivore", family: "plant", element: "void", rank: "normal", lvl: 48, abilities: ["spores", "plague", "thorn"], desc: "It smells of funerals and honey." },
    { slug: "drown_choir", name: "Drowned Choirboy", family: "undead", element: "frost", rank: "normal", lvl: 49, magic: true, abilities: ["grave_chill", "soulburn"], desc: "Sings the hymn that sank the chapel, one verse per victim." },
    { slug: "plague_matron", name: "Plaguebloom Matron", family: "plant", element: "void", rank: "elite", lvl: 50, abilities: ["plague", "spores", "mend"], desc: "Every flower on her is a lung that isn't hers." },
    { slug: "mire_wyrm", name: "Mirewyrm Ancient", family: "dragon", element: "verdant", rank: "elite", lvl: 52, hpMod: 1.2, abilities: ["mire", "quake", "plague"], desc: "The swamp is not a place. It is this animal's bedding." },
    { slug: "fen_sovereign", name: "Sovereign of Still Water", family: "spirit", element: "void", rank: "champion", lvl: 53, magic: true, abilities: ["plague", "soulburn", "judgement"], desc: "It rules a kingdom of things that stopped moving." },
  ],
  rendfields: [
    { slug: "banner_wraith", name: "Bannerless Wraith", family: "undead", element: "shadow", rank: "normal", lvl: 54, magic: true, abilities: ["soulburn", "curse"], desc: "It still charges a hill that was levelled four centuries ago." },
    { slug: "siege_husk", name: "Siege-Engine Husk", family: "construct", element: "physical", rank: "normal", lvl: 55, defMod: 1.3, abilities: ["rockfall", "quake"], desc: "Wheels rotted, purpose intact." },
    { slug: "carrion_knight", name: "Carrion-Crowned Knight", family: "undead", element: "physical", rank: "normal", lvl: 57, atkMod: 1.1, abilities: ["cleave", "warcry"], desc: "The crows crowned him. He accepted." },
    { slug: "warpyre", name: "Warpyre Elemental", family: "spirit", element: "flame", rank: "normal", lvl: 58, magic: true, abilities: ["scorch", "hellbrand"], desc: "A fire that has been burning the same field since the treaty was signed." },
    { slug: "field_surgeon", name: "The Field Surgeon", family: "undead", element: "void", rank: "normal", lvl: 59, abilities: ["drain", "plague", "mend"], desc: "Still operating. Still confident. Still wrong." },
    { slug: "gravebell", name: "Gravebell Colossus", family: "construct", element: "shadow", rank: "elite", lvl: 60, hpMod: 1.25, abilities: ["quake", "judgement", "aegis"], desc: "Rings once for each soldier. It is not finished ringing." },
    { slug: "twin_lance", name: "The Twinned Lance", family: "undead", element: "storm", rank: "elite", lvl: 62, crit: 0.16, abilities: ["shadowstep", "cleave", "warcry"], desc: "Two riders, one horse, no agreement on which way to charge." },
    { slug: "war_remnant", name: "Remnant of the Grey Accord", family: "spirit", element: "holy", rank: "champion", lvl: 63, magic: true, abilities: ["judgement", "starfall", "aegis"], desc: "The peace treaty, given a body and a very poor temper." },
  ],
  deepworks: [
    { slug: "gloom_crawler", name: "Gloomshell Crawler", family: "vermin", element: "shadow", rank: "normal", lvl: 64, evaMod: 1.2, abilities: ["pounce", "drain"], desc: "Eyeless. It navigates by the sound of hope." },
    { slug: "deep_smith", name: "Deepworks Smith-Thrall", family: "construct", element: "flame", rank: "normal", lvl: 65, abilities: ["hellbrand", "quake"], desc: "Still hammering. The forge is cold. The hammer is not." },
    { slug: "lumen_moth", name: "Lumenrot Moth", family: "vermin", element: "void", rank: "normal", lvl: 67, magic: true, abilities: ["plague", "curse"], desc: "Its wingdust makes lanterns burn black." },
    { slug: "stone_choir", name: "Stone Choir Fragment", family: "spirit", element: "void", rank: "normal", lvl: 68, magic: true, abilities: ["starfall", "soulburn"], desc: "One voice of a hymn carved into the bedrock itself." },
    { slug: "vein_horror", name: "Ore-Vein Horror", family: "construct", element: "physical", rank: "normal", lvl: 69, hpMod: 1.3, defMod: 1.25, abilities: ["quake", "rockfall", "aegis"], desc: "The mine grew a defence mechanism. Then it grew ambition." },
    { slug: "null_weaver", name: "Nullthread Weaver", family: "spirit", element: "void", rank: "elite", lvl: 70, magic: true, abilities: ["voidlance", "curse", "soulburn"], desc: "It unpicks the stitching that holds a place to its own name." },
    { slug: "deep_tyrant", name: "Tyrant of the Lower Cut", family: "dragon", element: "shadow", rank: "elite", lvl: 72, hpMod: 1.25, abilities: ["shadowstep", "quake", "mend"], desc: "It owns eleven miles of tunnel and charges rent in vertebrae." },
    { slug: "echo_sovereign", name: "Echo Sovereign", family: "spirit", element: "void", rank: "champion", lvl: 73, magic: true, abilities: ["voidlance", "starfall", "judgement"], desc: "Every word you say down here, it says back, a little more correctly." },
  ],
  cinderclaw: [
    { slug: "brand_hound", name: "Brandmark Hound", family: "demon", element: "flame", rank: "normal", lvl: 74, atkMod: 1.1, abilities: ["hellbrand", "pounce"], desc: "Branded by its master, then it ate its master, then it kept the brand." },
    { slug: "ash_legionary", name: "Ashen Legionary", family: "demon", element: "flame", rank: "normal", lvl: 75, defMod: 1.2, abilities: ["cleave", "hellbrand"], desc: "One of ten thousand. It is very aware of that number." },
    { slug: "sin_eater", name: "Sin-Eater Fiend", family: "demon", element: "void", rank: "normal", lvl: 77, magic: true, abilities: ["soulburn", "drain"], desc: "It eats guilt. Yours is described as 'filling'." },
    { slug: "pyre_choir", name: "Pyre Choir", family: "demon", element: "flame", rank: "normal", lvl: 78, magic: true, abilities: ["scorch", "starfall"], desc: "Six mouths, one hymn, no air left in the room." },
    { slug: "chain_warden", name: "Chainwarden of the Nine Gates", family: "demon", element: "shadow", rank: "normal", lvl: 79, hpMod: 1.2, abilities: ["voidlance", "aegis"], desc: "The chains are not to keep you out." },
    { slug: "dominion_knight", name: "Dominion Knight", family: "demon", element: "void", rank: "elite", lvl: 80, abilities: ["cleave", "voidlance", "warcry"], desc: "Armour cast from a bell that once rang for a surrender." },
    { slug: "hell_wyrm", name: "Cinderclaw Wyrm", family: "dragon", element: "flame", rank: "elite", lvl: 82, hpMod: 1.3, abilities: ["scorch", "hellbrand", "quake"], desc: "Molten to the marrow. Leaves glass footprints." },
    { slug: "throne_herald", name: "Herald of the Ninefold Throne", family: "demon", element: "void", rank: "champion", lvl: 83, magic: true, abilities: ["voidlance", "judgement", "soulburn"], desc: "It has come to read you your future. It is short." },
  ],
  nullspire: [
    { slug: "unwritten", name: "The Unwritten", family: "void", element: "void", rank: "normal", lvl: 84, magic: true, evaMod: 1.2, abilities: ["voidlance", "curse"], desc: "A person the world forgot to finish describing." },
    { slug: "hour_thief", name: "Hour-Thief", family: "void", element: "shadow", rank: "normal", lvl: 85, crit: 0.15, abilities: ["shadowstep", "soulburn"], desc: "It steals the moment you were about to act in." },
    { slug: "spire_seraph", name: "Fallen Spire-Seraph", family: "celestial", element: "holy", rank: "normal", lvl: 87, magic: true, abilities: ["judgement", "starfall"], desc: "Its wings are the pages of an argument it lost." },
    { slug: "null_colossus", name: "Null Colossus", family: "construct", element: "void", rank: "normal", lvl: 88, hpMod: 1.35, defMod: 1.3, abilities: ["quake", "voidlance", "aegis"], desc: "Built to hold up a sky that has since declined the offer." },
    { slug: "last_scribe", name: "The Last Scribe", family: "void", element: "void", rank: "normal", lvl: 89, magic: true, abilities: ["curse", "judgement", "mend"], desc: "Writing the world's final draft. You are a typo." },
    { slug: "silence_given", name: "Silence Given Shape", family: "void", element: "void", rank: "elite", lvl: 90, magic: true, abilities: ["voidlance", "starfall", "soulburn"], desc: "Where it walks, sound simply declines to occur." },
    { slug: "sky_devourer", name: "Devourer of Late Stars", family: "dragon", element: "void", rank: "elite", lvl: 92, hpMod: 1.3, abilities: ["starfall", "quake", "mend"], desc: "It ate the constellation that used to point north." },
    { slug: "spire_regent", name: "Regent of the Hollow Crown", family: "celestial", element: "void", rank: "champion", lvl: 94, magic: true, abilities: ["judgement", "voidlance", "starfall"], desc: "It rules nothing, perfectly, forever." },
  ],
};

/* ------------------------------------------------------------------ bosses */
const BOSS_SEEDS: { region: string; seed: Seed }[] = [
  {
    region: "eldermere",
    seed: {
      slug: "boss_grovewarden", name: "Old Marrowbark, the Fallen Grovewarden", family: "plant", element: "verdant", rank: "boss", lvl: 8,
      abilities: ["thorn", "spores", "aegis"], loot: "lt_boss_grovewarden",
      desc: "Eldermere planted him as a shield-tree three hundred years ago. Something under the western forest whispered until he agreed to stop shielding.",
      phases: [phase(0.55, "Splitting Bark", "Marrowbark's trunk splits — sap runs black.", 1.25, 0.9, "quake"), phase(0.2, "Last Root", "Every root in the grove tears free of the soil.", 1.55, 0.8, "mend")],
      firstKill: { exp: 900, gold: 700, items: [{ id: "stone_grit", qty: 4 }], title: "title_grovebreaker" },
    },
  },
  {
    region: "whisperbark",
    seed: {
      slug: "boss_moonjaw", name: "Moonjaw, Hunger of the Long Night", family: "beast", element: "shadow", rank: "boss", lvl: 16,
      abilities: ["pounce", "howl", "shadowstep"], loot: "lt_boss_moonjaw",
      desc: "The pack does not follow Moonjaw. The pack is what is left of everything Moonjaw has not yet finished.",
      phases: [phase(0.6, "Blood Scent", "Moonjaw tastes the air and grins.", 1.3, 1, "maul"), phase(0.25, "Long Night", "The canopy closes. It is suddenly, absolutely dark.", 1.6, 0.85, "soulburn")],
      firstKill: { exp: 2600, gold: 1800, title: "title_moonhunter" },
    },
  },
  {
    region: "cairnfall",
    seed: {
      slug: "boss_ashen_queen", name: "Sepulchra, the Ashen Queen", family: "undead", element: "frost", rank: "boss", lvl: 24, magic: true,
      abilities: ["grave_chill", "soulburn", "curse"], loot: "lt_boss_ashen_queen",
      desc: "She signed the abdication in ash so the ink would never dry, and so her reign could never legally end.",
      phases: [phase(0.65, "Court of Cinders", "Ash-courtiers rise to bow — and to bite.", 1.25, 1.1, "bone_throw"), phase(0.3, "Frozen Coronation", "Frost climbs the walls in the shape of a crown.", 1.5, 0.95, "frostnova")],
      firstKill: { exp: 7200, gold: 4600, title: "title_kingsbane" },
    },
  },
  {
    region: "skyfang",
    seed: {
      slug: "boss_stormcrown", name: "Vhaarik Stormcrown, the Peak That Walks", family: "dragon", element: "storm", rank: "boss", lvl: 34,
      abilities: ["gale", "rockfall", "frostnova"], loot: "lt_boss_stormcrown",
      desc: "Cartographers keep drawing a mountain in the pass. Cartographers keep being wrong the following spring.",
      phases: [phase(0.6, "Thunderhead", "Storm gathers in Vhaarik's open jaws.", 1.3, 1, "starfall"), phase(0.25, "Peakfall", "The summit itself begins to come apart.", 1.65, 0.9, "quake")],
      firstKill: { exp: 19000, gold: 11000, title: "title_stormbreaker" },
    },
  },
  {
    region: "sunsear",
    seed: {
      slug: "boss_glass_pharaoh", name: "Ithek-Rah, the Glass Pharaoh", family: "undead", element: "flame", rank: "boss", lvl: 44, magic: true,
      abilities: ["scorch", "sandblast", "judgement"], loot: "lt_boss_glass_pharaoh",
      desc: "He asked the sun for immortality. The sun agreed, and then explained the terms.",
      phases: [phase(0.62, "Solar Decree", "Ithek-Rah lifts a hand and the sky brightens dangerously.", 1.28, 1.05, "starfall"), phase(0.28, "Vitrification", "Sand fuses to glass in a ring around you.", 1.6, 0.95, "hellbrand")],
      firstKill: { exp: 42000, gold: 24000, title: "title_sunthief" },
    },
  },
  {
    region: "mirebloom",
    seed: {
      slug: "boss_stillmother", name: "The Stillmother", family: "plant", element: "void", rank: "boss", lvl: 54, magic: true,
      abilities: ["plague", "mire", "mend"], loot: "lt_boss_stillmother",
      desc: "Everything the swamp swallowed, she kept. Not to eat — to hold. She is very bad at letting go.",
      phases: [phase(0.6, "Bloomrot", "Flowers open across her body, all of them screaming quietly.", 1.3, 1, "spores"), phase(0.25, "Deep Silt", "The water rises to your chest and stops moving entirely.", 1.6, 0.9, "soulburn")],
      firstKill: { exp: 82000, gold: 44000, title: "title_mirewalker" },
    },
  },
  {
    region: "rendfields",
    seed: {
      slug: "boss_grey_marshal", name: "Marshal Corvane, the Grey Accord", family: "undead", element: "holy", rank: "boss", lvl: 64,
      abilities: ["cleave", "judgement", "warcry"], loot: "lt_boss_grey_marshal",
      desc: "He ended the war by killing both armies. History calls it a peace, because history was written by the survivors, of whom there were none.",
      phases: [phase(0.65, "Muster the Dead", "Corvane raises the standard. The field answers.", 1.25, 1.1, "bone_throw"), phase(0.3, "Terms of Surrender", "He offers you the treaty. It is written in your handwriting.", 1.55, 1, "starfall")],
      firstKill: { exp: 160000, gold: 78000, title: "title_accordbreaker" },
    },
  },
  {
    region: "deepworks",
    seed: {
      slug: "boss_forgefather", name: "The Unhoused Forgefather", family: "construct", element: "flame", rank: "boss", lvl: 74,
      abilities: ["hellbrand", "quake", "aegis"], loot: "lt_boss_forgefather",
      desc: "It built the Deepworks. Then it built something in the Deepworks. Then it walled that in and forgot which side it was on.",
      phases: [phase(0.6, "Relight", "Nine forges ignite at once.", 1.3, 1.05, "scorch"), phase(0.25, "Molten Core", "Its chest opens onto a small, furious sun.", 1.65, 0.9, "starfall")],
      firstKill: { exp: 300000, gold: 140000, title: "title_forgebreaker" },
    },
  },
  {
    region: "cinderclaw",
    seed: {
      slug: "boss_ninefold", name: "Azrekaal of the Ninefold Throne", family: "demon", element: "void", rank: "boss", lvl: 84, magic: true,
      abilities: ["voidlance", "judgement", "soulburn"], loot: "lt_boss_ninefold",
      desc: "Nine thrones, one occupant. He insists this is efficiency and not loneliness.",
      phases: [phase(0.7, "Second Throne", "Another throne slides into place behind him.", 1.22, 1.05, "hellbrand"), phase(0.4, "Fifth Throne", "The thrones begin to speak in unison.", 1.45, 1.1, "starfall"), phase(0.15, "Ninth Throne", "All nine thrones stand empty. He is everywhere in the room.", 1.85, 0.85, "quake")],
      firstKill: { exp: 620000, gold: 260000, title: "title_thronebreaker" },
    },
  },
  {
    region: "nullspire",
    seed: {
      slug: "boss_hollow_crown", name: "The Hollow Crown", family: "void", element: "void", rank: "boss", lvl: 94, magic: true,
      abilities: ["judgement", "voidlance", "starfall"], loot: "lt_boss_hollow_crown",
      desc: "It is not a person. It is the shape a world makes when everyone who could wear the crown is already dead.",
      phases: [phase(0.75, "Coronation", "The crown settles on nothing at all — and nothing stands up.", 1.2, 1.1, "soulburn"), phase(0.45, "Abdication", "It sets the crown down. That is worse.", 1.5, 1.05, "frostnova"), phase(0.18, "Succession", "It turns the crown toward you, offering.", 1.9, 0.9, "quake")],
      firstKill: { exp: 1200000, gold: 500000, title: "title_crownless" },
    },
  },
  {
    region: "nullspire",
    seed: {
      slug: "world_verge_eater", name: "GRAVENMAW, Eater of the Verge", family: "void", element: "void", rank: "world", lvl: 99, magic: true,
      abilities: ["starfall", "voidlance", "judgement", "quake"], loot: "lt_world_gravenmaw",
      desc: "The reason the maps end. Not a metaphor — the reason. It is currently chewing on the western edge.",
      phases: [phase(0.8, "First Bite", "GRAVENMAW takes a mouthful of the horizon.", 1.2, 1.15, "soulburn"), phase(0.5, "Swallow", "The sky narrows.", 1.45, 1.1, "frostnova"), phase(0.2, "Digestion", "You are inside it. You always were.", 1.95, 0.95, "hellbrand")],
      enrageTurn: 22,
      firstKill: { exp: 3000000, gold: 1200000, title: "title_vergekeeper" },
    },
  },
];

/* ------------------------------------------------------------------ export */
export const MONSTERS: MonsterDef[] = [
  ...Object.entries(SEEDS).flatMap(([region, seeds]) => seeds.map((s) => build(region, s))),
  ...BOSS_SEEDS.map(({ region, seed }) => build(region, seed)),
];

export const MONSTER_MAP: Record<string, MonsterDef> = Object.fromEntries(MONSTERS.map((m) => [m.id, m]));

export function regionMonsterIds(region: string, ...ranks: MonsterClass[]): string[] {
  return MONSTERS.filter((m) => m.region === region && ranks.includes(m.rank)).map((m) => m.id);
}

export const BOSSES = MONSTERS.filter((m) => m.rank === "boss" || m.rank === "world");
