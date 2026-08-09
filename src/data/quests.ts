import type { QuestDef, QuestObjective, QuestReward } from "@/game/types";
import { REGIONS } from "./regions";
import { regionMonsterIds, MONSTER_MAP } from "./monsters";

interface ChainCopy {
  region: string;
  npc: string;
  titles: [string, string, string];
  briefs: [string, string, string];
  completions: [string, string, string];
  questItem: string;
  material: string;
}

const CHAIN: ChainCopy[] = [
  {
    region: "eldermere", npc: "npc_arven", questItem: "qi_scout_badge", material: "mat_frayed_pelt",
    titles: ["The Lost Scout", "What The Ledger Says", "Old Marrowbark"],
    briefs: [
      "Three scouts walked west. One badge came back, chewed. Clear the vermin out of the granary and the ditch rows, then bring me the badge you find.",
      "The Westgate ledger has two columns: 'out' and 'back'. The second column stopped being used a month ago. Get me the page — and see what's holding the gate.",
      "It's Marrowbark. The shield-tree we planted three centuries ago. Something under the forest talked him around. Put him down before he walks into the village and does it politely.",
    ],
    completions: [
      "Bent, chewed, and unmistakably Dellin's. Right. So they didn't run.",
      "Nobody came back. Not one. And someone kept writing 'out' anyway — in the same hand, all month.",
      "He was ours. We planted him. Whatever spoke to him is still speaking, and it's west of here.",
    ],
  },
  {
    region: "whisperbark", npc: "npc_kestrel", questItem: "qi_tally_bark", material: "mat_thornwood",
    titles: ["Tally Marks", "The Shrine Drinks", "Moonjaw"],
    briefs: [
      "Every trunk in the Hollow is scored with tally marks. Thin the thornhounds along the trail and bring me a slab of tallied bark. I want to know what's being counted.",
      "The shrine bowl is full of black water that never dries. Fill a vial. Try not to look at your reflection for too long — it takes it personally.",
      "The pack doesn't rule this forest. Moonjaw does, and it counts in bodies. End the Long Night before it reaches Eldermere.",
    ],
    completions: [
      "Nine hundred marks. And one fresh, cut higher than a man can reach.",
      "It's heavier than water. Sable will want to see this. Sable will also want to sit down first.",
      "The Hollow's gone quiet in a normal way for the first time in years. Enjoy it. It won't hold.",
    ],
  },
  {
    region: "cairnfall", npc: "npc_dorren", questItem: "qi_queens_seal", material: "mat_grave_iron",
    titles: ["Halfmast", "The Abdication", "Sepulchra, the Ashen Queen"],
    briefs: [
      "The barrows are stacked three deep and all the tomb doors opened from the inside. Clear the moor path so my supply carts can breathe, and salvage what grave iron you can.",
      "There's a document in the keep: an abdication signed in ash. Ash doesn't dry. That's the whole legal argument keeping her upright. Bring it to me.",
      "Burn the abdication in front of her and she'll come for it. That's the plan. It's a bad plan. It's the only one that fits in a letter to command.",
    ],
    completions: [
      "Good iron. Cold as the day it was buried. We'll shoe the carts with it and hope the horses don't notice.",
      "'I abdicate, in ash, until the ink dries.' Clever. Monstrous. Very Cairnfall.",
      "A kingdom finally finished. Command will call it a border action. We'll call it what it was.",
    ],
  },
  {
    region: "skyfang", npc: "npc_hadrian", questItem: "qi_summit_bell", material: "mat_stormglass",
    titles: ["Names On Forearms", "The Bell That Isn't There", "Vhaarik Stormcrown"],
    briefs: [
      "Nine climbers up, four back, and the switchbacks are thick with harpies. Clear the cut and bring me stormglass so we can rig new lightning rods.",
      "There's a shrine bell at the summit that only rings in thunder. Trouble is, the summit shrine burned down in my grandfather's day. Go up. Bring me the bell.",
      "The mountain that walks has a name now. Vhaarik. It's shedding the pass on our camp one boulder at a time. Take it off the map.",
    ],
    completions: [
      "Stormglass, still humming. Good. The rods might buy us a season.",
      "It rang the whole way down, didn't it. Don't tell me. I can see it in your face.",
      "Cartographers will have to redraw the pass. Again. This time in ink.",
    ],
  },
  {
    region: "sunsear", npc: "npc_nahri", questItem: "qi_sun_petition", material: "mat_sunglass",
    titles: ["Water Is Currency", "The Petition", "Ithek-Rah, the Glass Pharaoh"],
    briefs: [
      "The caravan road is closed by glassbacks and dunestalkers. Clear it and gather signed sunglass — the cistern trades it for water rights.",
      "In the Brass Tombs there's a petition Ithek-Rah sent to the sun. The reply is written on the back. I need to read the reply.",
      "The reply was 'yes, and'. He is still receiving the 'and'. Nine circles of fused glass and counting. End the correspondence.",
    ],
    completions: [
      "Signed glass. Somebody made these circles on purpose and signed the work. That should frighten you more than it does.",
      "'Granted. Terms enclosed.' The terms are the desert. All of it. Forever.",
      "The glass is cooling for the first time in a thousand years. Listen — that ticking is the Expanse letting go.",
    ],
  },
  {
    region: "mirebloom", npc: "npc_mora", questItem: "qi_hymnal_verse", material: "mat_fenlight_moss",
    titles: ["What The Fen Keeps", "The Missing Verse", "The Stillmother"],
    briefs: [
      "Leeches the size of hounds in the shallows, and the walkways are rotting. Thin them out and gather fenlight moss for the lamps.",
      "The chapel sank mid-hymn. One verse is missing from every surviving hymnal — cut out, neatly. Find the verse in the flooded nave.",
      "She's the one who kept the verse. She keeps everything. She'll keep you too, and she'll be gentle about it. Don't let her.",
    ],
    completions: [
      "Good moss. Burns green, keeps the biting things off. Nothing keeps the swimming things off.",
      "Read it aloud and the water in your canteen stops moving. Don't read it aloud.",
      "Stiltrow's lamps are steady tonight. First time since my mother's day.",
    ],
  },
  {
    region: "rendfields", npc: "npc_valen", questItem: "qi_accord_copy", material: "mat_war_iron",
    titles: ["Formation", "The Terms", "Marshal Corvane"],
    briefs: [
      "The trenches still hold formation and the dead still hold the line. Break the Broken Line and salvage war iron for the Rest.",
      "There's a copy of the Grey Accord on the field. I need it. Specifically I need to see whose hand countersigned it.",
      "It's your handwriting on the copy. It will be. Go and refuse the terms in person — Corvane doesn't take letters.",
    ],
    completions: [
      "Iron that never rusted. Four hundred years. Whatever's in this soil isn't only bodies.",
      "You've gone pale. Yes. It's your hand. It's always the hand of whoever reads it.",
      "The field is quiet. Not peaceful — quiet. It's the difference between a truce and an ending.",
    ],
  },
  {
    region: "deepworks", npc: "npc_karrow", questItem: "qi_forge_key", material: "mat_umbral_ore",
    titles: ["Shift Ended", "There Is No Level Twelve", "The Unhoused Forgefather"],
    briefs: [
      "Whole shift walked off mid-swing and the tools kept working. Clear the Upper Cut and bring me umbral ore so I can pay the survivors.",
      "The company insists there's no level twelve. The company also insists the forges are cold. Find the Forgefather's housing key in the Lower Cut.",
      "It built the Deepworks. Then it built something down there and walled it in. It has since forgotten which side of the wall it's on. Remind it.",
    ],
    completions: [
      "Ore's good. Heavy. Drinks the lamplight and gives back hammering. The men hate it. The men take it.",
      "A key. For a door that was bricked over by the people who made the door.",
      "The hammering has stopped. Eleven levels of silence. I'm not sure that's better, but it's ours.",
    ],
  },
  {
    region: "cinderclaw", npc: "npc_veshka", questItem: "qi_throne_writ", material: "mat_brandiron",
    titles: ["Diplomatic Immunity", "The Writ", "Azrekaal of the Ninefold Throne"],
    briefs: [
      "The Embassy is surrounded by 'agricultural workers' with brands and teeth. Clear the terraces. Discreetly. Bring brandiron as evidence.",
      "There is a Writ of Annexation naming the Verge as Dominion property, dated next spring. Get it out of the Nine Gates before it's countersigned.",
      "Azrekaal signs everything personally. Nine thrones, one occupant, no delegation. Go and interrupt the paperwork permanently.",
    ],
    completions: [
      "Brandiron. Every brand it makes is legally binding in nine jurisdictions. That's not metallurgy, that's law.",
      "Dated next spring. Countersignature line blank. We have one season and one very sharp objection.",
      "The Dominion will appoint a successor within the year. But not this year. This year we breathe.",
    ],
  },
  {
    region: "nullspire", npc: "npc_orsolya", questItem: "qi_crown_draft", material: "mat_spire_alloy",
    titles: ["Where The Map Ends", "The Final Page", "The Hollow Crown"],
    briefs: [
      "My map ends in a margin, not a coastline. Walk the Last Landing, kill what's writing in the margin, and bring me spire alloy.",
      "In the Gallery of the Unwritten there is a draft of the world's final page. Your name is in it, in past tense. Fetch it. Then we argue with it.",
      "The Crown sits at the top wearing nobody. Everything the Verge has thrown at you was practice. Go up. Refuse the succession.",
    ],
    completions: [
      "Alloy of metal and consequence. My compass points at it and apologises.",
      "Past tense. Well. Drafts get revised. That is the entire point of drafts.",
      "The crown is on the floor and no one is wearing it. That is the best ending anyone has ever managed here. Now — GRAVENMAW is still chewing the western margin.",
    ],
  },
];

function rewardFor(level: number, mult: number, extra?: Partial<QuestReward>): QuestReward {
  return {
    exp: Math.round((60 + level * level * 3.2 + level * 42) * mult),
    gold: Math.round((45 + level * level * 1.15 + level * 26) * mult),
    shards: Math.max(1, Math.round(level / 9) + (mult > 2 ? 2 : 0)),
    ...extra,
  };
}

const potionFor = (level: number) =>
  level < 12 ? "potion_minor_health" : level < 24 ? "potion_lesser_health" : level < 38 ? "potion_standard_health" : level < 52 ? "potion_greater_health" : level < 68 ? "potion_superior_health" : level < 84 ? "potion_grand_health" : "potion_sovereign_health";

const stoneFor = (level: number) =>
  level < 16 ? "stone_grit" : level < 34 ? "stone_ward" : level < 54 ? "stone_solar" : level < 74 ? "stone_void" : "stone_ninefold";

const QUESTS: QuestDef[] = [];

/* ------------------------------------------------------- main story chain */
CHAIN.forEach((copy, i) => {
  const region = REGIONS.find((r) => r.id === copy.region)!;
  const lvl = region.minLevel;
  const normals = regionMonsterIds(copy.region, "normal");
  const elites = regionMonsterIds(copy.region, "elite", "champion", "rare");
  const boss = region.bosses[0];
  const bossName = MONSTER_MAP[boss]?.name ?? "the warden";
  const n = (k: number) => `q_main_${String(k).padStart(2, "0")}`;
  const idA = n(i * 3 + 1);
  const idB = n(i * 3 + 2);
  const idC = n(i * 3 + 3);
  const nextRegion = REGIONS[i + 1]?.id;

  QUESTS.push({
    id: idA, title: copy.titles[0], type: "main", region: copy.region, npc: copy.npc, levelReq: Math.max(1, lvl - 1),
    requires: i === 0 ? [] : [n(i * 3)],
    summary: `Establish yourself in ${region.name}.`,
    brief: copy.briefs[0], completion: copy.completions[0],
    objectives: [
      { kind: "kill", target: normals[0], count: 6, label: `Defeat ${MONSTER_MAP[normals[0]].name}` },
      { kind: "kill", target: normals[1], count: 5, label: `Defeat ${MONSTER_MAP[normals[1]].name}` },
      { kind: "collect", target: copy.material, count: 4, label: `Gather ${copy.material.replace("mat_", "").replace(/_/g, " ")}` },
    ],
    rewards: rewardFor(lvl, 1.6, { items: [{ id: potionFor(lvl), qty: 5 }, { id: stoneFor(lvl), qty: 2 }] }),
    chain: i * 3 + 1,
  });

  QUESTS.push({
    id: idB, title: copy.titles[1], type: "main", region: copy.region, npc: copy.npc, levelReq: lvl + 2,
    requires: [idA],
    summary: `Uncover what is really happening in ${region.name}.`,
    brief: copy.briefs[1], completion: copy.completions[1],
    objectives: [
      { kind: "explore", target: region.locations[Math.min(1, region.locations.length - 1)].id, count: 5, label: `Search ${region.locations[Math.min(1, region.locations.length - 1)].name}` },
      { kind: "kill", target: elites[0] ?? normals[2], count: 3, label: `Defeat ${MONSTER_MAP[elites[0] ?? normals[2]].name}` },
      { kind: "collect", target: copy.questItem, count: 1, label: `Recover the key evidence` },
    ],
    rewards: rewardFor(lvl + 3, 2.1, { items: [{ id: stoneFor(lvl), qty: 3 }, { id: "dust_reforge", qty: 2 }] }),
    chain: i * 3 + 2,
  });

  QUESTS.push({
    id: idC, title: copy.titles[2], type: "main", region: copy.region, npc: copy.npc, levelReq: region.maxLevel - 2,
    requires: [idB],
    summary: `Confront ${bossName}.`,
    brief: copy.briefs[2], completion: copy.completions[2],
    objectives: [{ kind: "boss", target: boss, count: 1, label: `Defeat ${bossName}` }],
    rewards: rewardFor(region.maxLevel, 3.4, {
      items: [{ id: potionFor(region.maxLevel), qty: 8 }, { id: stoneFor(region.maxLevel), qty: 4 }],
      unlockRegion: nextRegion,
      skillPoint: 2,
      tokens: 2,
    }),
    chain: i * 3 + 3,
  });
});

/* ------------------------------------------------------- regional side content */
const SIDE_TITLES = [
  ["Thinning the Ranks", "A hunting contract posted on the board, paid per set of teeth."],
  ["Salvage Rights", "Someone wants materials and is not asking where they came from."],
  ["Cartographer's Errand", "A map with a blank patch, and a small purse to fill it in."],
  ["Elite Contract", "A sealed contract. The target has a name, which is never a good sign."],
  ["The Standing Bounty", "Posted years ago. Nobody has claimed it. That should tell you something."],
];

REGIONS.forEach((region) => {
  const normals = regionMonsterIds(region.id, "normal");
  const elites = regionMonsterIds(region.id, "elite", "champion", "rare");
  const lvl = region.minLevel + 2;
  const questNpc = region.npcs[0];
  const merchant = region.npcs[1] ?? questNpc;

  QUESTS.push({
    id: `q_hunt_${region.id}`, title: `${SIDE_TITLES[0][0]}: ${region.short}`, type: "hunt", region: region.id, npc: questNpc,
    levelReq: lvl, summary: SIDE_TITLES[0][1],
    brief: `${region.name} is over-run. Bring the numbers down and the roads stay open a little longer.`,
    completion: "Fewer of them tonight than last night. That is the entire job.",
    objectives: [
      { kind: "kill", target: normals[2] ?? normals[0], count: 12, label: `Defeat ${MONSTER_MAP[normals[2] ?? normals[0]].name}` },
      { kind: "kill", target: normals[3] ?? normals[1], count: 10, label: `Defeat ${MONSTER_MAP[normals[3] ?? normals[1]].name}` },
    ],
    rewards: rewardFor(lvl, 1.3, { items: [{ id: potionFor(lvl), qty: 4 }] }),
  });

  QUESTS.push({
    id: `q_collect_${region.id}`, title: `${SIDE_TITLES[1][0]}: ${region.name}`, type: "collect", region: region.id, npc: merchant,
    levelReq: lvl, summary: SIDE_TITLES[1][1],
    brief: `I need raw stock and I need it before the season turns. Gather what ${region.name} gives up.`,
    completion: "Weighed, counted, paid. Come back when you've got more.",
    objectives: region.resources.slice(0, 2).map<QuestObjective>((res, k) => ({
      kind: "collect", target: res, count: 8 + k * 4, label: `Gather ${res.replace("mat_", "").replace(/_/g, " ")}`,
    })),
    rewards: rewardFor(lvl, 1.15, { items: [{ id: stoneFor(lvl), qty: 2 }] }),
  });

  QUESTS.push({
    id: `q_explore_${region.id}`, title: `${SIDE_TITLES[2][0]}: ${region.short}`, type: "explore", region: region.id, npc: questNpc,
    levelReq: lvl + 1, summary: SIDE_TITLES[2][1],
    brief: `There is a blank patch on the survey where ${region.name} should be. Walk it and fill it in.`,
    completion: "Filled in, corrected, and considerably more alarming than the blank was.",
    objectives: region.locations.slice(0, 3).map<QuestObjective>((l) => ({
      kind: "explore", target: l.id, count: 4, label: `Explore ${l.name}`,
    })),
    rewards: rewardFor(lvl + 1, 1.5, { items: [{ id: "dust_reforge", qty: 1 }] }),
  });

  if (elites.length) {
    QUESTS.push({
      id: `q_elite_${region.id}`, title: `${SIDE_TITLES[3][0]}: ${MONSTER_MAP[elites[0]].name}`, type: "side", region: region.id, npc: questNpc,
      levelReq: region.minLevel + 5, summary: SIDE_TITLES[3][1],
      brief: `${MONSTER_MAP[elites[0]].name} has been named by three separate survivors. Names travel. Names recruit. End it.`,
      completion: "The name stops here. Good.",
      objectives: [
        { kind: "kill", target: elites[0], count: 4, label: `Defeat ${MONSTER_MAP[elites[0]].name}` },
        ...(elites[1] ? [{ kind: "kill" as const, target: elites[1], count: 2, label: `Defeat ${MONSTER_MAP[elites[1]].name}` }] : []),
      ],
      rewards: rewardFor(region.minLevel + 5, 2.2, { items: [{ id: stoneFor(region.minLevel + 5), qty: 3 }], tokens: 1 }),
    });
  }

  if (region.dungeons.length) {
    QUESTS.push({
      id: `q_dungeon_${region.id}`, title: `Into the Dark: ${region.name}`, type: "boss", region: region.id, npc: questNpc,
      levelReq: region.minLevel + 6, summary: "Clear the region's instanced depths.",
      brief: `Nobody has cleared the depths under ${region.name} and come back to describe the floor plan. Be the first.`,
      completion: "A full map of somewhere nobody has mapped. That's worth more than the gold, and the gold is considerable.",
      objectives: [{ kind: "dungeon", target: region.dungeons[0], count: 1, label: "Clear the dungeon" }],
      rewards: rewardFor(region.minLevel + 8, 2.8, { tokens: 2, skillPoint: 1 }),
    });
  }
});

/* ------------------------------------------------------- unique quests
 * Rare, randomly-offered one-time quests available from the 3rd region
 * (cairnfall) onward. Each is tied to an NPC and grants amity + strong loot.
 */
const UNIQUE_QUESTS: QuestDef[] = [
  {
    id: "q_unique_grave_light", title: "A Lantern in the Dark", type: "unique", region: "cairnfall", npc: "npc_lisbet", levelReq: 20,
    summary: "The grave-goods broker wants something she can feel good about selling once.",
    brief: "Lisbet sold a lantern once that never needed lighting. She wants another — and there's only one place to find the wick: the heart of the Drowned Throne Room.",
    completion: "The lantern is lit. Lisbet is staring at it, which is a new look for her.",
    objectives: [
      { kind: "explore", target: "cf_throne", count: 3, label: "Scout the Drowned Throne Room" },
      { kind: "boss", target: "m_cairnfall_boss_ashen_queen", count: 1, label: "Face the Ashen Queen" },
      { kind: "collect", target: "qi_queens_seal", count: 1, label: "Recover the Queen's Seal" },
    ],
    rewards: { exp: 22000, gold: 14000, shards: 10, items: [{ id: "tome_greater", qty: 1 }] },
  },
  {
    id: "q_unique_storm_bell", title: "The Bell That Rings Itself", type: "unique", region: "skyfang", npc: "npc_cobb", levelReq: 32,
    summary: "Cobb claims he can hear a bell above the thunder. Nobody believes him. That's the problem.",
    brief: "Cobb's been deaf in one ear since the war, but he swears there's a bell at the summit that rings when it should be silent. Climb and find the truth — and don't drop it.",
    completion: "You bring the bell down. It rings the entire way, and Cobb is not surprised.",
    objectives: [
      { kind: "explore", target: "sf_summit", count: 3, label: "Climb under the Thunderhead" },
      { kind: "boss", target: "m_skyfang_boss_stormcrown", count: 1, label: "Defeat Vhaarik Stormcrown" },
    ],
    rewards: { exp: 60000, gold: 34000, shards: 16, items: [{ id: "elixir_focus", qty: 3 }] },
  },
  {
    id: "q_unique_sand_song", title: "The Glass Sings", type: "unique", region: "sunsear", npc: "npc_saf", levelReq: 44,
    summary: "Saf has been listening to the glassfields hum. She thinks they're trying to say something.",
    brief: "The brass filament in Saf's shop hums when someone lies. The glassfield hums when it's true. She needs a recording — from the very centre of the signed circles.",
    completion: "The filament has wrapped itself around the vial of sand. It's humming. It won't stop.",
    objectives: [
      { kind: "explore", target: "ss_mirage", count: 3, label: "Walk into the Mirage Basin" },
      { kind: "boss", target: "m_sunsear_boss_glass_pharaoh", count: 1, label: "End the Glass Pharaoh" },
    ],
    rewards: { exp: 140000, gold: 75000, shards: 22, items: [{ id: "tome_greater", qty: 2 }] },
  },
  {
    id: "q_unique_fen_vow", title: "The Vow in the Water", type: "unique", region: "mirebloom", npc: "npc_quill", levelReq: 56,
    summary: "Quill keeps promises. The Fen keeps him.",
    brief: "Quill swore to the Stillmother he'd come back for her. He hasn't, and now the water holds him to it. Bring her something that breaks a promise — and break it properly.",
    completion: "The water lets go. Quill says nothing for a long time, and then he thanks you by name.",
    objectives: [
      { kind: "explore", target: "mb_still", count: 3, label: "Find the Still Water" },
      { kind: "boss", target: "m_mirebloom_boss_stillmother", count: 1, label: "Face the Stillmother" },
    ],
    rewards: { exp: 260000, gold: 130000, shards: 28, items: [{ id: "charm_preserve", qty: 2 }] },
  },
  {
    id: "q_unique_accord_sign", title: "The Other Signer", type: "unique", region: "rendfields", npc: "npc_orin", levelReq: 68,
    summary: "Orin found a second copy of the Grey Accord with a name he doesn't recognise.",
    brief: "The Accord has a signature that isn't yours and isn't Corvane's. Someone else signed it, and they're still walking the field. Find them before they sign something worse.",
    completion: "The other signer is at peace. Orin burns the copy and thanks you, twice.",
    objectives: [
      { kind: "explore", target: "rf_accord", count: 3, label: "Reach the Accord Stone" },
      { kind: "boss", target: "m_rendfields_boss_grey_marshal", count: 1, label: "Refuse the Marshal" },
    ],
    rewards: { exp: 500000, gold: 240000, shards: 36, items: [{ id: "tome_greater", qty: 3 }] },
  },
  {
    id: "q_unique_forge_name", title: "The Name in the Forge", type: "unique", region: "deepworks", npc: "npc_ferrick", levelReq: 80,
    summary: "Ferrick's anvil remembers a name that isn't his.",
    brief: "When the forges ran, they beat a name into every piece. Ferrick found the name on his own anvil — and it's yours. Find out who was making things in your name, and stop them.",
    completion: "The forges are silent. The name is yours again — and now you know what it's for.",
    objectives: [
      { kind: "explore", target: "dw_forge", count: 3, label: "Search Cold Forge Row" },
      { kind: "boss", target: "m_deepworks_boss_forgefather", count: 1, label: "Silence the Forgefather" },
    ],
    rewards: { exp: 950000, gold: 430000, shards: 44, items: [{ id: "charm_preserve", qty: 3 }] },
  },
];

// unique quests are not auto-accepted; they appear in the NPC dialogue and as random offers.
QUESTS.push(...UNIQUE_QUESTS);

/* ------------------------------------------------------- repeatables */
QUESTS.push(
  {
    id: "q_daily_hunt", title: "Daily Contract: Culling", type: "daily", region: "any", npc: "npc_arven", levelReq: 3,
    summary: "A standing daily contract with the Verge militia.", repeat: "daily",
    brief: "Kill twenty of anything that would rather you didn't. Paid on the day.",
    completion: "Twenty. Counted. Paid.",
    objectives: [{ kind: "kill", target: "any", count: 20, label: "Defeat any monsters" }],
    rewards: { exp: 0, gold: 0, shards: 2, items: [{ id: "kit_salvage", qty: 2 }] },
  },
  {
    id: "q_daily_gather", title: "Daily Contract: Materials", type: "daily", region: "any", npc: "npc_maela", levelReq: 4,
    summary: "The quartermaster always needs stock.", repeat: "daily",
    brief: "Fifteen units of anything the Verge grows, sheds, or leaves behind.",
    completion: "Stock's stock. Here's your cut.",
    objectives: [{ kind: "collect", target: "anymat", count: 15, label: "Gather any materials" }],
    rewards: { exp: 0, gold: 0, shards: 1, items: [{ id: "dust_reforge", qty: 1 }] },
  },
  {
    id: "q_daily_boss", title: "Daily Contract: Wardens", type: "daily", region: "any", npc: "npc_thess", levelReq: 8,
    summary: "The Trophy Broker pays for seals.", repeat: "daily",
    brief: "One warden. Any warden. Bring me the seal.",
    completion: "Seal received. You're becoming a regular.",
    objectives: [{ kind: "boss", target: "any", count: 1, label: "Defeat any boss" }],
    rewards: { exp: 0, gold: 0, tokens: 3, shards: 3 },
  },
  {
    id: "q_weekly_depths", title: "Weekly Charter: The Depths", type: "weekly", region: "any", npc: "npc_vex", levelReq: 12,
    summary: "The Rift Marshal's weekly charter.", repeat: "weekly",
    brief: "Three dungeon clears. Any dungeon, any difficulty. The Marshal only counts finished ones.",
    completion: "Three clears. The charter is satisfied. The Rift is not.",
    objectives: [{ kind: "dungeon", target: "any", count: 3, label: "Clear any dungeons" }],
    rewards: { exp: 0, gold: 0, tokens: 8, shards: 8, items: [{ id: "charm_preserve", qty: 1 }] },
  },
  {
    id: "q_weekly_enhance", title: "Weekly Charter: Proof Under Hammer", type: "weekly", region: "any", npc: "npc_torvald", levelReq: 10,
    summary: "Torvald wants proof you're improving your kit.", repeat: "weekly",
    brief: "Ten successful enhancements. Failures don't count, and I'll know.",
    completion: "Ten. Your gear is finally worth the arm swinging it.",
    objectives: [{ kind: "enhance", target: "any", count: 10, label: "Successful enhancements" }],
    rewards: { exp: 0, gold: 0, shards: 6, items: [{ id: "charm_preserve", qty: 1 }, { id: "dust_reforge", qty: 3 }] },
  },
);

/* ------------------------------------------------------- endgame */
QUESTS.push(
  {
    id: "q_end_worldboss", title: "The Western Margin", type: "boss", region: "nullspire", npc: "npc_orsolya", levelReq: 92,
    requires: ["q_main_30"], summary: "GRAVENMAW is eating the edge of the map.",
    brief: "My map ends because something is eating the paper. GRAVENMAW is not a metaphor, a legend, or a scheduling problem. It is a mouth. Close it.",
    completion: "The margin has stopped receding. For the first time in my career the map is a fixed size. Thank you.",
    objectives: [{ kind: "boss", target: "m_nullspire_world_verge_eater", count: 1, label: "Defeat GRAVENMAW" }],
    rewards: { exp: 4000000, gold: 1500000, tokens: 30, shards: 40, title: "title_vergekeeper", skillPoint: 5 },
  },
  {
    id: "q_end_rift", title: "How Far Down", type: "side", region: "nullspire", npc: "npc_vex", levelReq: 88,
    summary: "The Everdark Rift measures you in floors.",
    brief: "Everyone claims a number. Almost nobody can prove it. Reach the tenth fold of the Rift and I'll believe you.",
    completion: "Ten folds. Signed, sealed, and posted on the board where everyone can resent it.",
    objectives: [{ kind: "dungeon", target: "dun_everdark_rift", count: 3, label: "Clear the Everdark Rift" }],
    rewards: { exp: 3000000, gold: 900000, tokens: 25, shards: 30, title: "title_riftwalker" },
  },
  {
    id: "q_end_mastery", title: "Proof of Mastery", type: "side", region: "nullspire", npc: "npc_ashwright", levelReq: 85,
    summary: "Ashwright judges adventurers by their kit, not their stories.",
    brief: "Bring me a piece of equipment at +15 or better. I don't care what it is. I care that you had the patience.",
    completion: "Patience. Rarer than mythril and worth considerably more.",
    objectives: [{ kind: "enhance", target: "15", count: 1, label: "Own a +15 or better item" }],
    rewards: { exp: 2000000, gold: 700000, shards: 25, title: "title_hammerhand" },
  },
);

export const QUESTS_ALL: QuestDef[] = QUESTS;
export const QUEST_MAP: Record<string, QuestDef> = Object.fromEntries(QUESTS.map((q) => [q.id, q]));
export const questsForNpc = (npcId: string) => QUESTS.filter((q) => q.npc === npcId);
export const MAIN_CHAIN = QUESTS.filter((q) => q.type === "main").sort((a, b) => (a.chain ?? 0) - (b.chain ?? 0));
