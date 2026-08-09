import type { MonsterClass, NpcRole } from "@/game/types";

/* ------------------------------------------------------------------ monsters
 * Portraits are keyed by creature family so all 90 monsters get art without
 * hand-drawing each one. Rank adds a frame/crown so elites and wardens read
 * as more dangerous at a glance.
 */
const FAMILY_ART: Record<string, string[]> = {
  vermin: [
    "     /\\   /\\    ",
    "    ( o.o )     ",
    "     > ^ <      ",
    "   ~/     \\~    ",
  ],
  beast: [
    "    /\\___/\\     ",
    "   ( o   o )    ",
    "   (  =^=  )    ",
    "    )     (     ",
    "   (       )    ",
    "  ( (  ) (  ) ) ",
  ],
  plant: [
    "    ,@@@@@,     ",
    "  ,@@@@@@@@@,   ",
    "  @@ (o) (o)@@  ",
    "   '@@@ ^ @@@'  ",
    "      \\|/|/     ",
    "      -+-+-     ",
  ],
  undead: [
    "     _____      ",
    "    /     \\     ",
    "   | () () |    ",
    "    \\  ^  /     ",
    "     |||||      ",
    "    _|___|_     ",
  ],
  construct: [
    "   [#######]    ",
    "   [ o   o ]    ",
    "   [  ===  ]    ",
    "  /[#######]\\   ",
    "  ||       ||   ",
  ],
  spirit: [
    "    .-~~~-.     ",
    "   /  * *  \\    ",
    "  |    ~    |   ",
    "   \\  ___  /    ",
    "    ~-...-~     ",
    "     ' ' '      ",
  ],
  humanoid: [
    "     ,---,      ",
    "    ( o o )     ",
    "     \\ - /      ",
    "    /|   |\\     ",
    "     |   |      ",
    "    /     \\     ",
  ],
  dragon: [
    "      __/\\__        ",
    "  ,--/  oo  \\--,    ",
    " /  |  \\__/  |  \\   ",
    "|   \\  ^^^^  /   |  ",
    " \\   '------'   /   ",
    "  '~~-\\    /-~~'    ",
  ],
  demon: [
    "   \\  ,---,  /  ",
    "    \\/ x x \\/   ",
    "    | \\_^_/ |   ",
    "    /VVVVVVV\\   ",
    "   /  |   |  \\  ",
    "      /   \\     ",
  ],
  celestial: [
    "   \\   ___   /  ",
    "  --( (o o) )-- ",
    "   /  \\ - /  \\  ",
    "     /|   |\\    ",
    "    / |   | \\   ",
  ],
  void: [
    "   ...........  ",
    "  . ,-------, . ",
    "  . |  ▓ ▓  | . ",
    "  . |   ▄   | . ",
    "  . '-------' . ",
    "   ...........  ",
  ],
};

const FALLBACK_MONSTER = [
  "     ,---,      ",
  "    ( ? ? )     ",
  "     \\ ~ /      ",
  "    /|   |\\     ",
];

/** Centre every row on the widest one so frames line up with the creature. */
function normalise(rows: string[]): string[] {
  const trimmed = rows.map((r) => r.replace(/\s+$/, ""));
  const width = Math.max(...trimmed.map((r) => r.length));
  return trimmed.map((r) => {
    const body = r.trimStart();
    const indent = r.length - body.length;
    const pad = Math.max(0, Math.floor((width - body.length) / 2));
    // Preserve intentional indentation when it already centres the row.
    const left = Math.abs(indent - pad) <= 1 ? indent : pad;
    return " ".repeat(left) + body + " ".repeat(Math.max(0, width - left - body.length));
  });
}

export function monsterArt(family: string, rank: MonsterClass): string[] {
  const base = FAMILY_ART[family] ?? FALLBACK_MONSTER;
  if (rank === "boss" || rank === "world") {
    const width = Math.max(...base.map((r) => r.replace(/\s+$/, "").length));
    return normalise([".  \\ | /  .", "\\  WWW  /", ...base, "=".repeat(Math.max(11, width))]);
  }
  if (rank === "elite" || rank === "champion" || rank === "rare") {
    return normalise(["* * * * *", ...base]);
  }
  return normalise(base);
}

/* ------------------------------------------------------------------ NPCs */
const ROLE_ART: Record<NpcRole, string[]> = {
  quest: [
    "    ,-----,     ",
    "   (  o o  )    ",
    "    \\  -  /     ",
    "   /|[###]|\\    ",
    "    | ### |     ",
    "    /     \\     ",
  ],
  merchant: [
    "    ,-----,     ",
    "   (  ^ ^  )    ",
    "    \\  o  /     ",
    "   /|[$$$]|\\    ",
    "  [=========]   ",
    "    /     \\     ",
  ],
  blacksmith: [
    "    ,-----,     ",
    "   ( >   < )    ",
    "    \\  ~  /     ",
    "   /|[/#\\]|\\    ",
    "   _|__|__|_    ",
    "  [==ANVIL==]   ",
  ],
  trainer: [
    "    ,-----,     ",
    "   (  o o  )    ",
    "    \\  -  /     ",
    "  \\/|[ % ]|\\/   ",
    "    | | | |     ",
    "    /     \\     ",
  ],
  healer: [
    "    ,-----,     ",
    "   (  - -  )    ",
    "    \\  u  /     ",
    "   /|[ + ]|\\    ",
    "    | +++ |     ",
    "    /     \\     ",
  ],
  banker: [
    "    ,-----,     ",
    "   (  o o  )    ",
    "    \\  =  /     ",
    "   /|[###]|\\    ",
    "   [ VAULT ]    ",
  ],
  guild: [
    "    ,-----,     ",
    "   (  o o  )    ",
    "    \\  ^  /     ",
    "   /|[<*>]|\\    ",
    "    | *** |     ",
    "    /     \\     ",
  ],
  crafter: [
    "    ,-----,     ",
    "   (  o o  )    ",
    "    \\  w  /     ",
    "   /|[~o~]|\\    ",
    "   (  ***  )    ",
  ],
  story: [
    "    ,-----,     ",
    "   (  . .  )    ",
    "    \\  _  /     ",
    "   /|[ ~ ]|\\    ",
    "    |     |     ",
    "    /     \\     ",
  ],
};

export function npcArt(role: NpcRole): string[] {
  return normalise(ROLE_ART[role] ?? ROLE_ART.story);
}
