import type { NpcDef, NpcRole } from "@/game/types";

function npc(
  id: string,
  name: string,
  epithet: string,
  region: string,
  role: NpcRole,
  dialogue: string[],
  services?: NpcDef["services"],
  shop?: string[],
): NpcDef {
  return { id, name, epithet, region, role, dialogue, services, shop };
}

const BASIC_SHOP = ["potion_minor_health", "potion_minor_mana", "antidote_grey", "ration_hearty", "stone_grit", "kit_salvage"];
const MID_SHOP = ["potion_lesser_health", "potion_lesser_mana", "potion_standard_health", "potion_standard_mana", "antidote_grey", "elixir_rage", "elixir_stone", "oil_shadowstep", "trap_snare", "stone_grit", "stone_ward", "dust_reforge"];
const HIGH_SHOP = ["potion_greater_health", "potion_greater_mana", "potion_superior_health", "potion_superior_mana", "elixir_focus", "elixir_ward", "philtre_arcana", "tonic_bulwark", "incense_ward", "stone_ward", "stone_solar", "charm_preserve", "dust_reforge"];
const END_SHOP = ["potion_grand_health", "potion_grand_mana", "potion_sovereign_health", "potion_sovereign_mana", "phoenix_tear", "stone_void", "stone_ninefold", "charm_preserve", "tome_greater"];

export const NPCS: NpcDef[] = [
  /* ---------------------------------------------------------- ELDERMERE */
  npc("npc_arven", "Captain Arven Holt", "Militia Captain of Eldermere", "eldermere", "quest", [
    "You're the one the ferryman dragged in. Good. We are extremely short on people who can hold a weapon and count past ten.",
    "Three scouts went west. One badge came back. You can do the arithmetic yourself.",
    "Don't be a hero out there. Heroes are just corpses with better funerals.",
  ]),
  npc("npc_maela", "Maela Fenn", "Quartermaster", "eldermere", "merchant", [
    "Everything's priced fair. Everything's priced fair because I only have one of most things.",
    "Potions on the left. Don't touch the crate on the right, it's still arguing.",
  ], ["salvage"], BASIC_SHOP),
  npc("npc_torvald", "Torvald Ashgrim", "Village Smith", "eldermere", "blacksmith", [
    "Bring me stones and gold and I'll make your steel remember what it was for.",
    "Enhancement is honest work: sometimes the metal says no. Bring a Preservation Charm if you're precious about it.",
  ], ["enhance", "repair", "reforge", "salvage"]),
  npc("npc_sable", "Sister Sable", "Keeper of the Small Lantern", "eldermere", "healer", [
    "Sit. Breathe. The dark outside is patient; it will wait while you mend.",
    "Healing is free here. The Order pays for it out of guilt.",
  ], ["heal"]),
  npc("npc_brenna", "Brenna Coil", "Skill Trainer", "eldermere", "trainer", [
    "Talent is a rumour. Repetition is a fact. Bring shards, bring gold, and we'll turn one into the other.",
  ], ["train"]),
  npc("npc_hollis", "Hollis the Ferryman", "Keeper of the Chain", "eldermere", "story", [
    "The chain goes down and doesn't come back up. I've stopped pulling. It's stopped asking.",
    "You want the west? The west wants you too. That's the whole problem.",
  ]),

  /* ---------------------------------------------------------- WHISPERBARK */
  npc("npc_kestrel", "Kestrel Vane", "Master of the Hunt", "whisperbark", "quest", [
    "The pack used to keep the Hollow honest. Now something keeps the pack.",
    "Count the tally marks on the trunks. Then look at how high the newest ones are.",
  ]),
  npc("npc_ivo", "Ivo Marchen", "Trail Merchant", "whisperbark", "merchant", [
    "Everything I sell has been carried a long way. That's most of the price.",
  ], ["salvage"], MID_SHOP),
  npc("npc_wren", "Wren Ashcatcher", "Bramble Alchemist", "whisperbark", "crafter", [
    "Moonsap, thornwood, a little patience. Anything can be a potion if you're rude enough to it.",
  ], ["craft"]),
  npc("npc_grim", "Grim Hollowell", "Shrine Warden", "whisperbark", "story", [
    "The shrine drinks. It always drank. We simply used to give it less interesting things.",
  ], ["heal"]),

  /* ---------------------------------------------------------- CAIRNFALL */
  npc("npc_dorren", "Warden Dorren Vask", "Halfmast Commander", "cairnfall", "quest", [
    "We hold the camp. We don't hold the moor. Learn that distinction fast.",
    "The Queen abdicated. Her signature was in ash. Ash doesn't dry, so the abdication never finished.",
  ]),
  npc("npc_lisbet", "Lisbet Crane", "Grave-Goods Broker", "cairnfall", "merchant", [
    "Everything here was owned by someone who no longer has opinions about ownership.",
  ], ["salvage"], MID_SHOP),
  npc("npc_oakes", "Oakes Ironmoor", "Barrow Smith", "cairnfall", "blacksmith", [
    "Grave iron doesn't rust, doesn't warm, doesn't forgive. Perfect material.",
  ], ["enhance", "repair", "reforge", "salvage"]),
  npc("npc_thess", "Thess of the Nine Bells", "Trophy Broker", "cairnfall", "guild", [
    "Boss seals here. I pay in gear you cannot buy anywhere honest.",
  ], ["bank"]),

  /* ---------------------------------------------------------- SKYFANG */
  npc("npc_hadrian", "Hadrian Skell", "Ninth Camp Foreman", "skyfang", "quest", [
    "Write your name on your forearm before you climb. It saves us guessing.",
    "The mountain that walks is not a legend. It's a scheduling problem.",
  ]),
  npc("npc_pell", "Pell Ganny", "High Camp Outfitter", "skyfang", "merchant", [
    "Everything's double price. Everything was carried up by someone with lungs.",
  ], [], HIGH_SHOP),
  npc("npc_yrsa", "Yrsa Coldhand", "Stormglass Smith", "skyfang", "blacksmith", [
    "Quench in storm-melt, temper in complaint. That's the whole craft.",
  ], ["enhance", "repair", "reforge", "salvage"]),
  npc("npc_cobb", "Cobb Ninefingers", "Skill Trainer", "skyfang", "trainer", [
    "You've got the basics. Now let's make them expensive.",
  ], ["train"]),

  /* ---------------------------------------------------------- SUNSEAR */
  npc("npc_nahri", "Nahri Sunsdaughter", "Cistern Speaker", "sunsear", "quest", [
    "Water is currency. Shade is luxury. Gold is what people carry when they've run out of both.",
    "The Pharaoh asked the sun for forever. Read the reply on the back of the petition sometime.",
  ]),
  npc("npc_ozias", "Ozias Brass", "Glassmarket Merchant", "sunsear", "merchant", [
    "If it survived the Expanse, it's worth something. If it didn't, it's still worth something, just cheaper.",
  ], ["salvage"], HIGH_SHOP),
  npc("npc_saf", "Saf al-Vehn", "Tomb-Brass Artisan", "sunsear", "crafter", [
    "Brass filament hums when someone lies. It has been humming since you walked in.",
  ], ["craft", "reforge"]),
  npc("npc_kadu", "Kadu the Unshaded", "Desert Healer", "sunsear", "healer", [
    "Sit in my shade. Yes, all of it. No, I do not need any.",
  ], ["heal"]),

  /* ---------------------------------------------------------- MIREBLOOM */
  npc("npc_mora", "Mora Stiltwright", "Stiltrow Elder", "mirebloom", "quest", [
    "The Fen keeps things. That's not evil. It's just very, very committed.",
    "If you hear the chapel singing, it's already too late to pretend you didn't.",
  ]),
  npc("npc_bellow", "Bellow Grange", "Bog Trader", "mirebloom", "merchant", [
    "Everything I've got is damp. Everything I've got works.",
  ], ["salvage"], HIGH_SHOP),
  npc("npc_tace", "Tace Fenlight", "Rot Alchemist", "mirebloom", "crafter", [
    "Rotbloom petals, leech glands, a hymnal page for flavour. Best tonics on the Verge.",
  ], ["craft"]),
  npc("npc_quill", "Quill Underhand", "Trophy Broker", "mirebloom", "guild", [
    "Seals, cinders, curiosities. I take them all and ask nothing.",
  ], ["bank"]),

  /* ---------------------------------------------------------- RENDFIELDS */
  npc("npc_valen", "Standard-Bearer Valen", "Keeper of Standard's Rest", "rendfields", "quest", [
    "Four hundred years and the field still holds formation. That's discipline you can't teach.",
    "The Accord ended the war by ending everyone in it. Read the terms before you sign anything out there.",
  ]),
  npc("npc_orin", "Orin Rell", "Battlefield Scavenger", "rendfields", "merchant", [
    "One man's war crime is another man's inventory.",
  ], ["salvage"], HIGH_SHOP),
  npc("npc_cass", "Cass Ironvow", "War-Iron Smith", "rendfields", "blacksmith", [
    "Rendfield iron never rusted. Four centuries in mud. Explain that to me and I'll give you a discount.",
  ], ["enhance", "repair", "reforge", "salvage"]),
  npc("npc_hew", "Hew Marchand", "Skill Trainer", "rendfields", "trainer", [
    "Everything you know was taught by someone who died doing it. Learn it properly.",
  ], ["train"]),

  /* ---------------------------------------------------------- DEEPWORKS */
  npc("npc_karrow", "Overseer Karrow", "Shaft Nine Overseer", "deepworks", "quest", [
    "Eleven levels. The company insists there is no twelfth. The company also insists the forges are cold.",
    "If you hear hammering, don't call out. It answers.",
  ]),
  npc("npc_dell", "Dell Sootmark", "Company Store", "deepworks", "merchant", [
    "Company scrip is worthless now, so it's gold or nothing.",
  ], ["salvage"], END_SHOP),
  npc("npc_ferrick", "Ferrick Ambast", "Deep Smith", "deepworks", "blacksmith", [
    "Umbral ore drinks lamplight and gives back hammering. Wonderful for armour. Terrible for sleep.",
  ], ["enhance", "repair", "reforge", "salvage"]),
  npc("npc_umbrey", "Umbrey Loch", "Choir Listener", "deepworks", "story", [
    "One note. Held since before the shaft. If it stops, run upward and do not look at the walls.",
  ], ["heal"]),

  /* ---------------------------------------------------------- CINDERCLAW */
  npc("npc_veshka", "Attaché Veshka", "Verge Envoy to the Dominion", "cinderclaw", "quest", [
    "The Dominion does not invade. It files. Somewhere in a cabinet, we are already theirs.",
    "Be polite. Be armed. In that order, and only just.",
  ]),
  npc("npc_ordo", "Ordo Ninth-Clerk", "Licensed Vendor", "cinderclaw", "merchant", [
    "All sales are recorded. All records are eternal. Would you like a bag?",
  ], [], END_SHOP),
  npc("npc_maleth", "Maleth Brandwright", "Brandiron Smith", "cinderclaw", "blacksmith", [
    "I brand steel with a seal that binds in nine jurisdictions. Your enemies will find the paperwork compelling.",
  ], ["enhance", "repair", "reforge", "salvage"]),
  npc("npc_pyra", "Pyra of the Cold Embassy", "Embassy Physician", "cinderclaw", "healer", [
    "I keep the envoy alive. I can spare you a little of the same.",
  ], ["heal", "craft"]),

  /* ---------------------------------------------------------- NULLSPIRE */
  npc("npc_orsolya", "Orsolya Vant", "Last Cartographer", "nullspire", "quest", [
    "My map ends in a straight line. Not a coastline. A margin.",
    "Everything walking the Verge is either running from the Spire or being drawn to it. Most can't tell which.",
  ]),
  npc("npc_null", "The Clerk Who Remains", "Registrar of the Unwritten", "nullspire", "merchant", [
    "You are still in the register. That is a service I provide.",
  ], [], END_SHOP),
  npc("npc_vex", "Vex Ashwold", "Rift Marshal", "nullspire", "guild", [
    "The Everdark Rift goes down forever. We only ask how far you got.",
  ], ["bank"]),
  npc("npc_ashwright", "Ashwright", "Spire Armourer", "nullspire", "blacksmith", [
    "Spire alloy. Metal and consequence, in equal measure. Hold still.",
  ], ["enhance", "repair", "reforge", "salvage", "craft"]),
];

export const NPC_MAP: Record<string, NpcDef> = Object.fromEntries(NPCS.map((n) => [n.id, n]));
export const npcsInRegion = (region: string) => NPCS.filter((n) => n.region === region);
