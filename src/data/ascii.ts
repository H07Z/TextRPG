import type { MonsterClass, NpcRole } from "@/game/types";

/* ------------------------------------------------------------------ monsters
 * Portraits are keyed by creature family so all 90 monsters get art without
 * hand-drawing each one.  Rank framing (crown, aegis) marks elites/wardens.
 * Each sprite is ~20–22 chars wide and rendered at font-size 0.52rem in the
 * Ascii component so it reads clearly at that size.
 */
const FAMILY_ART: Record<string, string[]> = {
  vermin: [
    "      /\\    /\\       ",
    "     /  \\  /  \\     ",
    "    ( @@o    o@@ )   ",
    "     \\   ====   /   ",
    "      >  ~~~~  <    ",
    "     / /|    |\\ \\   ",
    "    ~~/  ~~~~  \\~~   ",
  ],
  beast: [
    "      /\\___/\\        ",
    "     / o   o \\       ",
    "    |  (   )  |      ",
    "    |   ===   |      ",
    "     \\  ___  /       ",
    "    /|  / \\  |\\      ",
    "   / |  |  |  | \\    ",
    "  (  |__|  |__|  )   ",
  ],
  plant: [
    "        ,@@@,         ",
    "     ,@@@@@@@@@,      ",
    "    @@   o   o  @@    ",
    "   @@  __     __ @@   ",
    "   '@@|  ^   ^ |@@'   ",
    "     '@@@@\\_/@@@@'    ",
    "       ||     ||      ",
    "       ||_   _||      ",
    "      ~~ |___| ~~     ",
  ],
  undead: [
    "       _________      ",
    "      /   ___   \\     ",
    "     |   /   \\   |    ",
    "     |  | () () |  |   ",
    "     |   \\  ^  /   |   ",
    "      \\   |||||   /    ",
    "       |  |||||  |     ",
    "      _|  |___|  |_    ",
    "     ~~~~       ~~~~   ",
  ],
  construct: [
    "     [###########]    ",
    "     [  ||   ||  ]    ",
    "     [  oo   oo  ]    ",
    "     [   ======  ]    ",
    "    /[###########]\\   ",
    "   / |           | \\  ",
    "  /  |           |  \\ ",
    "     |           |    ",
  ],
  spirit: [
    "       .-~~~~~~-.      ",
    "     ./  *  *  *  \\.   ",
    "    |       ~       |  ",
    "    |    .-~~~-.    |   ",
    "     \\   |  *  |   /    ",
    "      '.  \\___/  .'     ",
    "        '-.....-'       ",
    "       ' ' ' ' '        ",
  ],
  humanoid: [
    "       ,------,        ",
    "      (  o  o  )       ",
    "      (   ==   )       ",
    "       \\  --  /        ",
    "      /|  ||  |\\       ",
    "     / |  ||  | \\      ",
    "    /  |__||__|  \\     ",
    "       |      |        ",
  ],
  dragon: [
    "            _/\\_             ",
    "     __,--~/    \\~--,__      ",
    "   _/  / /   oo   \\ \\  \\_    ",
    "  /  / / /  \\__/  \\ \\ \\  \\   ",
    " |  | |  \\  ^^^^  /  | |  |  ",
    "  \\  \\  '-.____.-'  /  /    ",
    "   '-.\\   /    \\   .-'       ",
    "      ~~~/      \\~~~         ",
  ],
  demon: [
    "     \\    ,----,    /     ",
    "      \\  / x  x \\  /      ",
    "       \\/  \\__/  \\/       ",
    "       |   \\__/   |        ",
    "       | /######\\ |       ",
    "      / / |    | \\ \\      ",
    "     / /  |    |  \\ \\     ",
    "        _/      \\_         ",
  ],
  celestial: [
    "       \\    ___    /       ",
    "     --(   (oo)   )--      ",
    "     /    (    )    \\      ",
    "    |    / |  | \\    |    ",
    "     \\  /  |  |  \\  /     ",
    "      \\/   |  |   \\/      ",
    "           |  |            ",
  ],
  void: [
    "     ..................     ",
    "    .  ,------------,  .    ",
    "    .  |   ▓    ▓   |  .    ",
    "    .  |     /\\     |  .    ",
    "    .  |    /  \\    |  .    ",
    "    .  '------------'  .    ",
    "     ..................     ",
  ],
};

const FALLBACK_MONSTER = [
  "       ,----,        ",
  "      ( ?  ? )       ",
  "       \\ ~~ /        ",
  "      /| || |\\       ",
];

/** Centre every row on the widest one so frames line up with the creature. */
function normalise(rows: string[]): string[] {
  const trimmed = rows.map((r) => r.replace(/\s+$/, ""));
  const width = Math.max(...trimmed.map((r) => r.length));
  return trimmed.map((r) => {
    const body = r.trimStart();
    const indent = r.length - body.length;
    const pad = Math.max(0, Math.floor((width - body.length) / 2));
    const left = Math.abs(indent - pad) <= 1 ? indent : pad;
    return " ".repeat(left) + body + " ".repeat(Math.max(0, width - left - body.length));
  });
}

/** Frame or crown around the base art for rank distinction. */
function frameRank(base: string[], rank: MonsterClass): string[] {
  const width = Math.max(...base.map((r) => r.replace(/\s+$/, "").length));
  const bar = "=".repeat(width);
  const dblBar = "═".repeat(width);
  if (rank === "world") return normalise([dblBar, ".  \\ | /  .", " \\  .W.  / ", ...base, dblBar]);
  if (rank === "boss") return normalise([".  \\ | /  .", " \\  .W.  / ", ...base, bar]);
  if (rank === "champion") return normalise(["★  ★  ★  ★", ...base, bar]);
  if (rank === "elite" || rank === "rare") return normalise(["* * * * * *", ...base]);
  return normalise(base);
}

export function monsterArt(family: string, rank: MonsterClass): string[] {
  return frameRank(FAMILY_ART[family] ?? FALLBACK_MONSTER, rank);
}

/* ------------------------------------------------------------------ NPCs */
const ROLE_ART: Record<NpcRole, string[]> = {
  quest: [
    "       ,------,        ",
    "      (  o  o  )       ",
    "      (   ==   )       ",
    "       \\  --  /        ",
    "      /|[####]|\\       ",
    "     / [######] \\      ",
    "    /  |      |  \\     ",
    "       |      |        ",
  ],
  merchant: [
    "       ,------,        ",
    "      ( ^    ^ )       ",
    "      (   <>   )       ",
    "       \\  --  /        ",
    "      /|[$$$$$]|\\      ",
    "     [============]    ",
    "    / |  |  |  | \\     ",
    "       |______|        ",
  ],
  blacksmith: [
    "       ,------,        ",
    "      (  >  <  )       ",
    "      (   ~~   )       ",
    "       \\  --  /        ",
    "      /|[ #\\/# ]|\\     ",
    "     / _|######|_ \\    ",
    "    [===========ANVIL=] ",
    "       /       \\       ",
  ],
  trainer: [
    "       ,------,        ",
    "      (  o  o  )       ",
    "      (   ==   )       ",
    "       \\  --  /        ",
    "    \\/ |[ %% ]| \\/     ",
    "    /  |  ||  |  \\     ",
    "    /  |  ||  |  \\     ",
    "       |  ||  |        ",
  ],
  healer: [
    "       ,------,        ",
    "      (  -  -  )       ",
    "      (   u   )        ",
    "       \\  --  /        ",
    "      /|[ +  ]|\\       ",
    "     / [####+] \\       ",
    "    /  | +  + | \\      ",
    "       |      |        ",
  ],
  banker: [
    "       ,------,        ",
    "      (  o  o  )       ",
    "      (   =   )        ",
    "       \\  --  /        ",
    "      /|[#####]|\\      ",
    "     [####VAULT####]   ",
    "     [|   [|||]   |]   ",
    "      [___________]    ",
  ],
  guild: [
    "       ,------,        ",
    "      (  o  o  )       ",
    "      (   ^^   )       ",
    "       \\  --  /        ",
    "      /|[ <|> ]|\\      ",
    "     / [| *** ] \\      ",
    "    /  |  ***  |  \\    ",
    "       |______|        ",
  ],
  crafter: [
    "       ,------,        ",
    "      (  o  o  )       ",
    "      (   w   )        ",
    "       \\  --  /        ",
    "      /|[ ~o~ ]|\\      ",
    "     / (  ***)  \\      ",
    "    /   |     |   \\    ",
    "       /       \\       ",
  ],
  story: [
    "       ,------,        ",
    "      (  .  .  )       ",
    "      (   _   )        ",
    "       \\  --  /        ",
    "      /|[ ~~~ ]|\\      ",
    "     / |       | \\     ",
    "    /  |       |  \\    ",
    "       |       |       ",
  ],
};

export function npcArt(role: NpcRole): string[] {
  return normalise(ROLE_ART[role] ?? ROLE_ART.story);
}
