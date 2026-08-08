import type { DungeonDef, RegionDef, RegionLocation } from "@/game/types";
import { regionMonsterIds } from "./monsters";

const norm = (r: string) => regionMonsterIds(r, "normal");
const elite = (r: string) => regionMonsterIds(r, "elite", "rare", "champion");

function loc(
  id: string,
  name: string,
  kind: RegionLocation["kind"],
  description: string,
  monsters: string[],
  elites: string[],
  eliteChance: number,
  gather: string[] = [],
  discovery?: string,
): RegionLocation {
  return { id, name, kind, description, monsters, elites, eliteChance, gather, discovery };
}

const E = norm("eldermere");
const EE = elite("eldermere");
const W = norm("whisperbark");
const WE = elite("whisperbark");
const C = norm("cairnfall");
const CE = elite("cairnfall");
const S = norm("skyfang");
const SE = elite("skyfang");
const D = norm("sunsear");
const DE = elite("sunsear");
const M = norm("mirebloom");
const ME = elite("mirebloom");
const R = norm("rendfields");
const RE = elite("rendfields");
const U = norm("deepworks");
const UE = elite("deepworks");
const H = norm("cinderclaw");
const HE = elite("cinderclaw");
const N = norm("nullspire");
const NE = elite("nullspire");

export const REGIONS: RegionDef[] = [
  {
    id: "eldermere",
    name: "Eldermere Reach",
    short: "Frontier settlement",
    environment: "Lantern-lit river village ringed by wet fields",
    minLevel: 1,
    maxLevel: 7,
    travelCost: 0,
    order: 1,
    description:
      "Eldermere is the last place on the map with a name written in confident ink. Beyond it, the cartographers used pencil.",
    lore:
      "Founded by ferrymen, kept alive by stubbornness. The village bell is rung twice at dusk: once for the living coming home, once for whatever followed them.",
    unlock: { level: 1 },
    town: "Eldermere Commons",
    npcs: ["npc_arven", "npc_maela", "npc_torvald", "npc_sable", "npc_brenna", "npc_hollis"],
    locations: [
      loc("eld_granary", "The Sagging Granary", "hunt", "Grain rots in the dark and something rotund chews through it.", E.slice(0, 2), EE.slice(1, 2), 0.05, ["mat_coarse_grain", "mat_frayed_pelt"]),
      loc("eld_ditchrow", "Ditchrow Fields", "gather", "Flooded furrows, croaking with things that should not croak in harmony.", E.slice(1, 3), [], 0.03, ["mat_bog_reed", "mat_rivermud_clay"]),
      loc("eld_westgate", "The Western Gate", "hunt", "The gate faces the forest. It is barred from the inside for a reason.", E.slice(2, 5), EE.slice(0, 1), 0.08, ["mat_iron_scrap"], "disc_westgate_ledger"),
      loc("eld_ferry", "Old Ferry Landing", "lore", "The ferryman's chain runs into the water and does not come back out.", E.slice(3, 5), EE, 0.06, ["mat_river_pearl"], "disc_ferry_chain"),
    ],
    bosses: ["m_eldermere_boss_grovewarden"],
    resources: ["mat_coarse_grain", "mat_frayed_pelt", "mat_bog_reed", "mat_iron_scrap", "mat_rivermud_clay"],
    dungeons: ["dun_millhouse"],
    connections: ["whisperbark"],
  },
  {
    id: "whisperbark",
    name: "Whisperbark Hollow",
    short: "Old-growth forest",
    environment: "Ancient forest where the trees keep tally",
    minLevel: 7,
    maxLevel: 16,
    travelCost: 60,
    order: 2,
    description:
      "The canopy is so dense that noon is a rumour. Every trunk is scored with tally marks. No one will say who is counting, or what.",
    lore:
      "Before Eldermere, the Hollow was a shrine-forest. The shrine is still here. It has simply stopped being on the side of visitors.",
    unlock: { level: 5, quest: "q_main_03" },
    town: "Hunter's Rest",
    npcs: ["npc_kestrel", "npc_ivo", "npc_wren", "npc_grim"],
    locations: [
      loc("wsp_trail", "Hunter's Trail", "hunt", "Blazes cut into bark, some of them fresh, none of them by hunters.", W.slice(0, 3), WE.slice(0, 1), 0.07, ["mat_thornwood", "mat_frayed_pelt"]),
      loc("wsp_shrine", "The Forgotten Shrine", "shrine", "A stone bowl full of black water that never freezes and never dries.", W.slice(2, 4), WE.slice(2, 3), 0.1, ["mat_shrine_ash"], "disc_shrine_bowl"),
      loc("wsp_den", "Silvermane Den", "lair", "Bones stacked with disturbing tidiness.", W.slice(1, 4), WE.slice(1, 2), 0.16, ["mat_frayed_pelt", "mat_beast_sinew"]),
      loc("wsp_deep", "The Deep Hollow", "hunt", "Where the tally marks are highest on the trunks — far above head height.", W.slice(3, 5), WE, 0.14, ["mat_thornwood", "mat_moonsap"], "disc_tally_height"),
      loc("wsp_ruin", "Sunken Wayshrine", "lore", "A road-shrine swallowed to the shoulders by roots.", W.slice(2, 5), WE.slice(1, 3), 0.12, ["mat_moonsap"], "disc_wayshrine"),
    ],
    bosses: ["m_whisperbark_boss_moonjaw"],
    resources: ["mat_thornwood", "mat_beast_sinew", "mat_moonsap", "mat_shrine_ash"],
    dungeons: ["dun_thornhollow"],
    connections: ["eldermere", "cairnfall"],
  },
  {
    id: "cairnfall",
    name: "Cairnfall Barrows",
    short: "Ruined kingdom",
    environment: "Frost-bitten moor of collapsed barrow-tombs and broken keeps",
    minLevel: 15,
    maxLevel: 24,
    travelCost: 220,
    order: 3,
    description:
      "A kingdom the size of a county, buried in a single winter. The barrows are stacked three deep, which suggests planning.",
    lore:
      "Cairnfall's last decree was to bury the crown, not the queen. Historians consider this a clerical error. The queen considers it a loophole.",
    unlock: { level: 14, quest: "q_main_06" },
    town: "Halfmast Camp",
    npcs: ["npc_dorren", "npc_lisbet", "npc_oakes", "npc_thess"],
    locations: [
      loc("cf_barrows", "The Stacked Barrows", "hunt", "Tomb doors left open, all of them from the inside.", C.slice(0, 3), CE.slice(0, 1), 0.09, ["mat_grave_iron", "mat_pale_bone"]),
      loc("cf_keep", "Halfmast Keep", "hunt", "A banner still flies at half height. Nobody alive lowered it.", C.slice(1, 4), CE.slice(1, 2), 0.11, ["mat_grave_iron", "mat_royal_signet"]),
      loc("cf_ossuary", "The Long Ossuary", "lair", "Nine hundred metres of shelving. Very tidy. Very full.", C.slice(2, 5), CE, 0.15, ["mat_pale_bone", "mat_cinder_salt"]),
      loc("cf_throne", "Drowned Throne Room", "lore", "Ankle-deep meltwater, a throne, and a crown-shaped absence.", C.slice(3, 5), CE.slice(2, 3), 0.18, ["mat_royal_signet"], "disc_drowned_throne"),
    ],
    bosses: ["m_cairnfall_boss_ashen_queen"],
    resources: ["mat_grave_iron", "mat_pale_bone", "mat_royal_signet", "mat_cinder_salt"],
    dungeons: ["dun_crypt_of_stacked_kings"],
    connections: ["whisperbark", "skyfang"],
  },
  {
    id: "skyfang",
    name: "Skyfang Ascent",
    short: "Storm mountains",
    environment: "Vertical stone, permanent thunderhead, air like a knife",
    minLevel: 24,
    maxLevel: 34,
    travelCost: 600,
    order: 4,
    description: "Three peaks that share one storm. Locals climb with their names written on their forearms, in case.",
    lore: "The Ascent was once a pilgrimage. The pilgrims are still on it, in a manner of speaking, and still moving upward.",
    unlock: { level: 23, quest: "q_main_09" },
    town: "Ninth Camp",
    npcs: ["npc_hadrian", "npc_pell", "npc_yrsa", "npc_cobb"],
    locations: [
      loc("sf_switchback", "The Screaming Switchbacks", "hunt", "Wind funnels through the cut and sounds like a crowd.", S.slice(0, 3), SE.slice(0, 1), 0.09, ["mat_stormglass", "mat_cragstone"]),
      loc("sf_shelf", "Vulture Shelf", "gather", "A ledge littered with the belongings of the ambitious.", S.slice(1, 4), SE.slice(1, 2), 0.12, ["mat_cragstone", "mat_rime_crystal"]),
      loc("sf_monastery", "The Sky-Ascetic Terraces", "shrine", "Meditation platforms bolted into a lightning-scarred cliff.", S.slice(2, 5), SE, 0.14, ["mat_stormglass"], "disc_ascetic_vow"),
      loc("sf_summit", "Under the Thunderhead", "lair", "The last three hundred metres. Nothing here has a reason to be gentle.", S.slice(3, 5), SE.slice(1, 3), 0.2, ["mat_rime_crystal", "mat_sky_iron"], "disc_summit_shrine"),
    ],
    bosses: ["m_skyfang_boss_stormcrown"],
    resources: ["mat_stormglass", "mat_cragstone", "mat_rime_crystal", "mat_sky_iron"],
    dungeons: ["dun_thunder_vault"],
    connections: ["cairnfall", "sunsear"],
  },
  {
    id: "sunsear",
    name: "Sunsear Expanse",
    short: "Glass desert",
    environment: "Sand fused to glass in wide, deliberate circles",
    minLevel: 34,
    maxLevel: 44,
    travelCost: 1500,
    order: 5,
    description: "The circles of glass are two hundred metres across and perfectly round. Something signed its work here.",
    lore: "The Expanse was farmland. The Glass Pharaoh made a request of the sun, and the sun over-delivered.",
    unlock: { level: 33, quest: "q_main_12" },
    town: "Cistern Market",
    npcs: ["npc_nahri", "npc_ozias", "npc_saf", "npc_kadu"],
    locations: [
      loc("ss_glassfield", "The Signed Glassfields", "hunt", "Your reflection walks a half-second behind you here.", D.slice(0, 3), DE.slice(0, 1), 0.09, ["mat_sunglass", "mat_scorpion_chitin"]),
      loc("ss_caravan", "Bone Caravan Road", "hunt", "A trade route marked by the ribs of the animals that failed it.", D.slice(1, 4), DE.slice(1, 2), 0.12, ["mat_scorpion_chitin", "mat_brass_filament"]),
      loc("ss_tombs", "The Brass Tombs", "lair", "Doors sized for something that had to duck.", D.slice(2, 5), DE, 0.15, ["mat_brass_filament", "mat_pharaoh_resin"]),
      loc("ss_mirage", "Mirage Basin", "lore", "A city you can see perfectly and never reach.", D.slice(3, 5), DE.slice(1, 3), 0.18, ["mat_pharaoh_resin"], "disc_mirage_city"),
    ],
    bosses: ["m_sunsear_boss_glass_pharaoh"],
    resources: ["mat_sunglass", "mat_scorpion_chitin", "mat_brass_filament", "mat_pharaoh_resin"],
    dungeons: ["dun_glass_mausoleum"],
    connections: ["skyfang", "mirebloom"],
  },
  {
    id: "mirebloom",
    name: "Mirebloom Fen",
    short: "Rotting wetland",
    environment: "Black water, flowering rot, no horizon",
    minLevel: 44,
    maxLevel: 54,
    travelCost: 3400,
    order: 6,
    description: "Everything here is either flowering or drowning, and quite a lot of it is managing both.",
    lore: "The Fen keeps things. Boats, boots, people, promises. It does not destroy them. It simply declines to give them back.",
    unlock: { level: 43, quest: "q_main_15" },
    town: "Stiltrow",
    npcs: ["npc_mora", "npc_bellow", "npc_tace", "npc_quill"],
    locations: [
      loc("mb_stilts", "Stiltrow Outskirts", "hunt", "Walkways above water that occasionally reaches up.", M.slice(0, 3), ME.slice(0, 1), 0.09, ["mat_fenlight_moss", "mat_leech_gland"]),
      loc("mb_chapel", "The Sunken Chapel", "shrine", "The steeple is the only part above water. The singing is not.", M.slice(2, 5), ME.slice(1, 2), 0.14, ["mat_drowned_hymnal", "mat_fenlight_moss"], "disc_sunken_hymn"),
      loc("mb_bloom", "Rotbloom Thicket", "gather", "Flowers the size of doorways, breathing in slow shifts.", M.slice(1, 4), ME, 0.13, ["mat_rot_petal", "mat_leech_gland"]),
      loc("mb_still", "The Still Water", "lair", "Water so motionless it holds fingerprints.", M.slice(3, 5), ME.slice(1, 3), 0.19, ["mat_drowned_hymnal", "mat_still_pearl"], "disc_still_water"),
    ],
    bosses: ["m_mirebloom_boss_stillmother"],
    resources: ["mat_fenlight_moss", "mat_leech_gland", "mat_rot_petal", "mat_drowned_hymnal", "mat_still_pearl"],
    dungeons: ["dun_drowned_chapel"],
    connections: ["sunsear", "rendfields"],
  },
  {
    id: "rendfields",
    name: "The Rendfields",
    short: "Ancient battlefield",
    environment: "Four centuries of unburied war under grey light",
    minLevel: 54,
    maxLevel: 64,
    travelCost: 7200,
    order: 7,
    description: "Nothing grows. Not because the soil is poor — because the soil is occupied.",
    lore: "Two empires met here and cancelled each other out. The Grey Accord was signed in the middle of the field, by the only man still standing.",
    unlock: { level: 53, quest: "q_main_18" },
    town: "Standard's Rest",
    npcs: ["npc_valen", "npc_orin", "npc_cass", "npc_hew"],
    locations: [
      loc("rf_line", "The Broken Line", "hunt", "Trenches still holding formation.", R.slice(0, 3), RE.slice(0, 1), 0.1, ["mat_war_iron", "mat_shattered_standard"]),
      loc("rf_engines", "Siege Engine Graveyard", "hunt", "Wooden giants kneeling in rows.", R.slice(1, 4), RE.slice(1, 2), 0.13, ["mat_war_iron", "mat_engine_core"]),
      loc("rf_pyres", "The Endless Pyres", "gather", "Fires no one has fed in four hundred years.", R.slice(2, 5), RE, 0.15, ["mat_everember", "mat_shattered_standard"]),
      loc("rf_accord", "The Accord Stone", "lore", "A flat rock with a treaty carved into it, and one very fresh signature line.", R.slice(3, 5), RE.slice(1, 3), 0.2, ["mat_engine_core"], "disc_accord_stone"),
    ],
    bosses: ["m_rendfields_boss_grey_marshal"],
    resources: ["mat_war_iron", "mat_shattered_standard", "mat_everember", "mat_engine_core"],
    dungeons: ["dun_bastion_of_grey"],
    connections: ["mirebloom", "deepworks"],
  },
  {
    id: "deepworks",
    name: "Umbral Deepworks",
    short: "Underground foundry-caverns",
    environment: "Machine-cut caverns descending past where light is legal",
    minLevel: 64,
    maxLevel: 74,
    travelCost: 15000,
    order: 8,
    description: "Eleven levels of industrial excavation, all of it abandoned mid-shift, all of it still warm.",
    lore: "The Deepworks were dug to reach something. The records disagree on whether they succeeded, and on which direction 'down' was by the end.",
    unlock: { level: 63, quest: "q_main_21" },
    town: "Shaft Nine",
    npcs: ["npc_karrow", "npc_dell", "npc_ferrick", "npc_umbrey"],
    locations: [
      loc("dw_cut", "The Upper Cut", "hunt", "Rails, carts, and something using both.", U.slice(0, 3), UE.slice(0, 1), 0.1, ["mat_umbral_ore", "mat_thrall_gear"]),
      loc("dw_forge", "Cold Forge Row", "hunt", "Nine forges, cold, and all their hammers still swinging.", U.slice(1, 4), UE.slice(1, 2), 0.13, ["mat_thrall_gear", "mat_forge_slag"]),
      loc("dw_choir", "The Stone Choir", "shrine", "A hymn carved into bedrock, sung by the bedrock.", U.slice(2, 5), UE, 0.15, ["mat_choir_shard", "mat_umbral_ore"], "disc_stone_hymn"),
      loc("dw_lower", "The Lower Cut", "lair", "Level eleven. The maps stop. The stairs do not.", U.slice(3, 5), UE.slice(1, 3), 0.21, ["mat_forge_slag", "mat_nullthread"], "disc_level_twelve"),
    ],
    bosses: ["m_deepworks_boss_forgefather"],
    resources: ["mat_umbral_ore", "mat_thrall_gear", "mat_forge_slag", "mat_choir_shard", "mat_nullthread"],
    dungeons: ["dun_shaft_twelve"],
    connections: ["rendfields", "cinderclaw"],
  },
  {
    id: "cinderclaw",
    name: "Cinderclaw Dominion",
    short: "Demon territory",
    environment: "Basalt terraces under a permanently burning sky",
    minLevel: 74,
    maxLevel: 84,
    travelCost: 32000,
    order: 9,
    description: "A functioning empire, well-administered, spectacularly cruel, and disturbingly punctual.",
    lore: "The Dominion does not raid the Verge. It annexes. There is paperwork. That is the frightening part.",
    unlock: { level: 73, quest: "q_main_24" },
    town: "The Cold Embassy",
    npcs: ["npc_veshka", "npc_ordo", "npc_maleth", "npc_pyra"],
    locations: [
      loc("cc_terraces", "Basalt Terraces", "hunt", "Farmland, if you are willing to be generous about what is being farmed.", H.slice(0, 3), HE.slice(0, 1), 0.1, ["mat_brandiron", "mat_demon_ichor"]),
      loc("cc_gates", "The Nine Gates", "hunt", "Each gate is chained. All the chains face inward.", H.slice(1, 4), HE.slice(1, 2), 0.14, ["mat_gate_chain", "mat_brandiron"]),
      loc("cc_pyre", "Choir Pyre", "gather", "A civic amenity. Attendance is mandatory.", H.slice(2, 5), HE, 0.16, ["mat_demon_ichor", "mat_pyre_ash"]),
      loc("cc_throne", "Approach to the Ninefold Throne", "lair", "A stair with nine landings and no handrail.", H.slice(3, 5), HE.slice(1, 3), 0.22, ["mat_gate_chain", "mat_throne_gilt"], "disc_ninth_landing"),
    ],
    bosses: ["m_cinderclaw_boss_ninefold"],
    resources: ["mat_brandiron", "mat_demon_ichor", "mat_gate_chain", "mat_pyre_ash", "mat_throne_gilt"],
    dungeons: ["dun_ember_court"],
    connections: ["deepworks", "nullspire"],
  },
  {
    id: "nullspire",
    name: "The Nullspire",
    short: "Endgame — the edge of the map",
    environment: "A tower built where the world stops being specific",
    minLevel: 84,
    maxLevel: 99,
    travelCost: 80000,
    order: 10,
    description: "The last landmark. Past it, the world is drafted but not written. You can hear the erasing.",
    lore:
      "The Hollow Crown sits at the top, wearing nobody. Everything that walks the Verge is either running from the Spire or being drawn toward it, and most people cannot tell which they are doing.",
    unlock: { level: 83, quest: "q_main_27" },
    town: "The Last Landing",
    npcs: ["npc_orsolya", "npc_null", "npc_vex", "npc_ashwright"],
    locations: [
      loc("ns_landing", "The Last Landing", "hunt", "The final place with a floor you can trust.", N.slice(0, 3), NE.slice(0, 1), 0.11, ["mat_void_quill", "mat_spire_alloy"]),
      loc("ns_gallery", "Gallery of the Unwritten", "hunt", "Portraits of people who never quite happened.", N.slice(1, 4), NE.slice(1, 2), 0.15, ["mat_spire_alloy", "mat_unwritten_page"]),
      loc("ns_seraph", "Seraph Fall", "lair", "Where the sky's own soldiers landed, and stayed.", N.slice(2, 5), NE, 0.17, ["mat_seraph_feather", "mat_void_quill"]),
      loc("ns_crown", "Beneath the Hollow Crown", "lore", "The last stair. It is very short and takes a long time.", N.slice(3, 5), NE.slice(1, 3), 0.24, ["mat_unwritten_page", "mat_crown_fragment"], "disc_crown_room"),
    ],
    bosses: ["m_nullspire_boss_hollow_crown", "m_nullspire_world_verge_eater"],
    resources: ["mat_void_quill", "mat_spire_alloy", "mat_unwritten_page", "mat_seraph_feather", "mat_crown_fragment"],
    dungeons: ["dun_everdark_rift"],
    connections: ["cinderclaw"],
  },
];

export const REGION_MAP: Record<string, RegionDef> = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

export const ALL_LOCATIONS: Record<string, RegionLocation & { region: string }> = Object.fromEntries(
  REGIONS.flatMap((r) => r.locations.map((l) => [l.id, { ...l, region: r.id }])),
);

/* ------------------------------------------------------------------ dungeons */
function dungeon(
  id: string,
  name: string,
  region: string,
  levelReq: number,
  description: string,
  waveNames: string[],
  pool: string[],
  elitePool: string[],
  miniBoss: string,
  boss: string,
  reward: DungeonDef["clearReward"],
): DungeonDef {
  return {
    id,
    name,
    region,
    levelReq,
    description,
    waves: waveNames.map((wn, i) => ({
      name: wn,
      monsters: i === waveNames.length - 1 ? elitePool.slice(0, 2) : pool.slice(i % Math.max(1, pool.length - 1), (i % Math.max(1, pool.length - 1)) + 2),
    })),
    miniBoss,
    boss,
    clearReward: reward,
  };
}

export const DUNGEONS: DungeonDef[] = [
  dungeon("dun_millhouse", "The Millhouse Below", "eldermere", 4,
    "Under the grain mill is a second mill. It grinds at night and nobody loads it.",
    ["Flooded Steps", "The Second Wheel", "Chaff Chamber"], E, EE, EE[EE.length - 1] ?? E[0], "m_eldermere_boss_grovewarden",
    { exp: 700, gold: 500, tokens: 1, items: [{ id: "stone_grit", qty: 2 }] }),
  dungeon("dun_thornhollow", "Thornhollow Warren", "whisperbark", 12,
    "A warren dug by something with hands and finished by something without.",
    ["Root Gate", "Bramble Gut", "The Tally Chamber"], W, WE, WE[0], "m_whisperbark_boss_moonjaw",
    { exp: 3200, gold: 1900, tokens: 2, items: [{ id: "stone_grit", qty: 3 }] }),
  dungeon("dun_crypt_of_stacked_kings", "Crypt of the Stacked Kings", "cairnfall", 20,
    "Nine monarchs in one hole, arranged by height.",
    ["Antechamber of Nails", "The Stacking Floor", "Coronation Vault"], C, CE, CE[0], "m_cairnfall_boss_ashen_queen",
    { exp: 12000, gold: 6000, tokens: 3, items: [{ id: "stone_ward", qty: 2 }] }),
  dungeon("dun_thunder_vault", "The Thunder Vault", "skyfang", 30,
    "A storage room for lightning. Nobody agreed on a lid.",
    ["Static Approach", "Bottled Sky", "Discharge Floor"], S, SE, SE[0], "m_skyfang_boss_stormcrown",
    { exp: 34000, gold: 16000, tokens: 4, items: [{ id: "stone_ward", qty: 3 }] }),
  dungeon("dun_glass_mausoleum", "The Glass Mausoleum", "sunsear", 40,
    "Every wall is a window and every window shows the same room.",
    ["Vitrified Hall", "The Reflected Court", "Solar Reliquary"], D, DE, DE[0], "m_sunsear_boss_glass_pharaoh",
    { exp: 78000, gold: 34000, tokens: 5, items: [{ id: "stone_solar", qty: 2 }] }),
  dungeon("dun_drowned_chapel", "The Drowned Chapel", "mirebloom", 50,
    "Service is ongoing. Do not sit in the front pews.",
    ["Flooded Nave", "The Choir Loft", "Under the Altar"], M, ME, ME[0], "m_mirebloom_boss_stillmother",
    { exp: 150000, gold: 62000, tokens: 6, items: [{ id: "stone_solar", qty: 3 }] }),
  dungeon("dun_bastion_of_grey", "Bastion of the Grey Accord", "rendfields", 60,
    "The only structure on the field. It was built after the battle, by the battle.",
    ["Muster Yard", "Hall of Terms", "The Signing Floor"], R, RE, RE[0], "m_rendfields_boss_grey_marshal",
    { exp: 300000, gold: 120000, tokens: 7, items: [{ id: "stone_void", qty: 2 }] }),
  dungeon("dun_shaft_twelve", "Shaft Twelve", "deepworks", 70,
    "There is no shaft twelve. There are, however, stairs down from eleven.",
    ["Cage Descent", "The Warm Level", "Where the Maps Stop"], U, UE, UE[0], "m_deepworks_boss_forgefather",
    { exp: 560000, gold: 220000, tokens: 8, items: [{ id: "stone_void", qty: 3 }] }),
  dungeon("dun_ember_court", "The Ember Court", "cinderclaw", 80,
    "Court is in session. You are on the docket.",
    ["Petitioner's Queue", "The Brand Gallery", "Chamber of Nine Seals"], H, HE, HE[0], "m_cinderclaw_boss_ninefold",
    { exp: 1100000, gold: 420000, tokens: 10, items: [{ id: "stone_ninefold", qty: 2 }] }),
  dungeon("dun_everdark_rift", "The Everdark Rift", "nullspire", 88,
    "An endless descent used by the desperate to test exactly how much they have left.",
    ["First Fold", "Second Fold", "Third Fold"], N, NE, NE[0], "m_nullspire_boss_hollow_crown",
    { exp: 2400000, gold: 900000, tokens: 14, items: [{ id: "stone_ninefold", qty: 3 }] }),
];

export const DUNGEON_MAP: Record<string, DungeonDef> = Object.fromEntries(DUNGEONS.map((d) => [d.id, d]));

export const DIFFICULTY_MOD = {
  normal: { stat: 1, reward: 1, label: "Normal" },
  hard: { stat: 1.55, reward: 2.1, label: "Hard" },
  nightmare: { stat: 2.35, reward: 4.2, label: "Nightmare" },
} as const;
