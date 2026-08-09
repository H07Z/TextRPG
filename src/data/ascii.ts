import type { MonsterClass, NpcRole } from "@/game/types";

/* ------------------------------------------------------------------ monsters
 * Family-keyed art, 10–14 rows, 20–26 chars wide.  Uses U+2571/U+2572 (╱╲)
 * instead of ASCII slashes so the source needs no backslash escaping and
 * stays readable. Rank adds a crown/frame so wardens read as more dangerous.
 */

const FAMILY_ART: Record<string, string[]> = {
  vermin: [
    `       __             `,
    `  _.-'  '-._         `,
    ` /  o    o  \\       `,
    `│    .--.    │      `,
    ` ╲  (____)  ╱       `,
    `  '--╲__╱--'        `,
    `   ╱  ||  ╲         `,
    `  ╱_╱_||_╲_╲        `,
    `    ╱____╲          `,
  ],
  beast: [
    `    ╱╲___╱╲         `,
    `   (  o   o  )       `,
    `   (   =^=   )       `,
    `    ╲  │  ╱        `,
    `   ╱╱  │  ╲╲       `,
    `  ╱   ╱│╲   ╲      `,
    ` (   ╱ │ ╲   )      `,
    `  ╲_╱  │  ╲_╱       `,
    `   ╱___│___╲        `,
    `  ╱___╱ ╲___╲       `,
  ],
  plant: [
    `     ,@@@@@,         `,
    `   ,@@@@@@@@@,       `,
    `  @@@@@@@@@@@@@      `,
    `  @@@  o o  @@@      `,
    `  @@@   ^   @@@      `,
    `   @@@ ╲|╱ @@@       `,
    `    ╲-+-+-╱         `,
    `     ╲|_|╱          `,
    `      │___│         `,
    `     ╱____╲         `,
    `    ╱______╲        `,
  ],
  undead: [
    `      _____          `,
    `    ╱  ___  ╲        `,
    `   │  ╱   ╲  │       `,
    `   │  │o o│  │       `,
    `   │  │ ^ │  │       `,
    `    ╲  ╲_╱  ╱        `,
    `     '-----'         `,
    `     ╱|___|╲         `,
    `    ╱_╱___╲_╲        `,
    `   ╱__╱___╲__╲       `,
  ],
  construct: [
    `   .==========.      `,
    `   │  [o  o]  │      `,
    `   │  [ -- ]  │      `,
    `   │=|######|=│      `,
    `   │ |######| │      `,
    `   │_|######|_│      `,
    `   ╱__________╲      `,
    `  ╱____________╲     `,
  ],
  spirit: [
    `     .-~~~~~-.       `,
    `   ╱  *   *  ╲       `,
    `  │     ~     │      `,
    `  │    ╱_╲    │      `,
    `   ╲  ╲_╱  ╱        `,
    `    '-.....-'        `,
    `     '  ~  '         `,
    `    '  _  '          `,
    `     .  .            `,
  ],
  humanoid: [
    `     ,-----,         `,
    `    (  o o  )        `,
    `     ╲  ^  ╱         `,
    `    ╱|  -  |╲        `,
    `   ╱ |_____| ╲       `,
    `     │  │  │         `,
    `     │  │  │         `,
    `    ╱  ╱ ╲  ╲        `,
    `   ╱__╱   ╲__╲       `,
  ],
  dragon: [
    `         __╱╲__            `,
    `     _-~~  oo  ~~-_        `,
    `   ╱~  ╲  ^  ╱  ~╲         `,
    `  ╱  ╱╲  ╲_╱  ╱╲  ╲        `,
    ` │  │  ╲  │  ╱  │  │       `,
    `  ╲  ╲  ╲│╱  ╱  ╱         `,
    `   '---╲╲│╱╱---'           `,
    `       ╲╲│╱╱               `,
    `        ╲│╱                `,
    `         ╲╱                `,
    `        ╱__╲               `,
  ],
  demon: [
    `    ╲  ,---,  ╱         `,
    `     ╲╱ o o ╲╱          `,
    `      │  ^  │           `,
    `      ╱╲_-_╱╲           `,
    `     ╱  ╲│╱  ╲          `,
    `    ╱ ╱╲   ╱╲ ╲         `,
    `      ╱  V  ╲           `,
    `     ╱__╱ ╲__╲          `,
    `    ╱____╲____╲        `,
  ],
  celestial: [
    `   ╲   ___   ╱          `,
    `  --( (o o) )--         `,
    `   ╱  ╲ - ╱  ╲          `,
    `  ╱╱ ╱|   |╲ ╲╲         `,
    `    ╱ |   | ╲           `,
    `   ╱  |___|  ╲          `,
    `  ╱__╱____╲__╲          `,
    ` ╱____╱__╲____╲         `,
  ],
  void: [
    `   .-------------.      `,
    `  ╱  .---------.  ╲     `,
    ` │  ╱  ▓   ▓  ╲  │     `,
    ` │ │   ▄███▄   │ │     `,
    ` │  ╲  ▀▀▀  ╱  │       `,
    `  ╲  '-----'  ╱        `,
    `   '-----------'        `,
    `    .  . .  .           `,
    `     ..   ..            `,
  ],
};

const FALLBACK_MONSTER = [
  `     ,---,      `,
  `    ( ? ? )     `,
  `     ╲ ~ ╱      `,
  `    ╱|   |╲     `,
];

function normalise(rows: string[]): string[] {
  const trimmed = rows.map((r) => r.replace(/\s+$/, ""));
  const width = Math.max(...trimmed.map((r) => r.length));
  return trimmed.map((r) => {
    const pad = Math.max(0, Math.floor((width - r.length) / 2));
    return " ".repeat(pad) + r + " ".repeat(Math.max(0, width - r.length - pad));
  });
}

export function monsterArt(family: string, rank: MonsterClass): string[] {
  const base = FAMILY_ART[family] ?? FALLBACK_MONSTER;
  if (rank === "boss" || rank === "world") {
    const crown = rank === "world" ? `  .  ╲ | ╱  .   ` : `   ╲  WWW  ╱    `;
    const frame = `  ${"=".repeat(Math.max(11, Math.max(...base.map((r) => r.trim().length))))}   `;
    return normalise([`  .  ╲ | ╱  .   `, crown, ...base, frame]);
  }
  if (rank === "elite" || rank === "champion" || rank === "rare") {
    return normalise([`   *  *  *  *    `, ...base]);
  }
  return normalise(base);
}

/* ------------------------------------------------------------------ NPCs
 * Role-keyed portraits, 7–10 rows, designed to be recognisable at a glance.
 */

const ROLE_ART: Record<NpcRole, string[]> = {
  quest: [
    `    ,-----,     `,
    `   (  o o  )    `,
    `    ╲  -  ╱     `,
    `   ╱|[###]|╲    `,
    `    │ ### │     `,
    `    │ [?] │     `,
    `   ╱  ╲_╱  ╲     `,
    `  ╱__╱   ╲__╲    `,
  ],
  merchant: [
    `    ,-----,     `,
    `   (  ^ ^  )    `,
    `    ╲  o  ╱     `,
    `   ╱|[$$$]|╲    `,
    `  [==========]   `,
    `    ╱  ││  ╲    `,
    `   ╱___││___╲   `,
  ],
  blacksmith: [
    `    ,-----,     `,
    `   ( >   < )    `,
    `    ╲  ~  ╱     `,
    `   ╱|[╱#╲]|╲    `,
    `   _|__|__|_    `,
    `  [==ANVIL==]   `,
    `  ╱________╲    `,
  ],
  trainer: [
    `    ,-----,     `,
    `   (  o o  )    `,
    `    ╲  -  ╱     `,
    `  ╲╱|[ % ]|╲╱   `,
    `    │ | | │     `,
    `   ╱  │ │  ╲    `,
    `  ╱__╱   ╲__╲   `,
  ],
  healer: [
    `    ,-----,     `,
    `   (  - -  )    `,
    `    ╲  u  ╱     `,
    `   ╱|[ + ]|╲    `,
    `    │ +++ │     `,
    `    │ +++ │     `,
    `   ╱  ╲_╱  ╲     `,
  ],
  banker: [
    `    ,-----,     `,
    `   (  o o  )    `,
    `    ╲  =  ╱     `,
    `   ╱|[###]|╲    `,
    `   [ VAULT ]    `,
    `   [#######]    `,
    `   ╱_______╲    `,
  ],
  guild: [
    `    ,-----,     `,
    `   (  o o  )    `,
    `    ╲  ^  ╱     `,
    `   ╱|[<*>]|╲    `,
    `    │ *** │     `,
    `    │ *** │     `,
    `   ╱__╱_╲__╲    `,
  ],
  crafter: [
    `    ,-----,     `,
    `   (  o o  )    `,
    `    ╲  w  ╱     `,
    `   ╱|[~o~]|╲    `,
    `   (  ***  )    `,
    `    ╲_╱_╲_╱     `,
    `   ╱______╲    `,
  ],
  story: [
    `    ,-----,     `,
    `   (  . .  )    `,
    `    ╲  _  ╱     `,
    `   ╱|[ ~ ]|╲    `,
    `    │     │     `,
    `   ╱ │___│ ╲    `,
    `  ╱__╱___╲__╲   `,
  ],
};

export function npcArt(role: NpcRole): string[] {
  return normalise(ROLE_ART[role] ?? ROLE_ART.story);
}
