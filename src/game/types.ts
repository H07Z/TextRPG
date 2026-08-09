/* ========================================================================
 * TEXTING NOW — shared type vocabulary
 * Data (src/data) is pure description. Logic (src/game) is pure behaviour.
 * ===================================================================== */

export type AttrKey = "str" | "dex" | "int" | "vit" | "wis" | "luk";
export type Attributes = Record<AttrKey, number>;

export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mythic";

export type SlotId =
  | "weapon"
  | "helmet"
  | "armor"
  | "gloves"
  | "boots"
  | "necklace"
  | "ring"
  | "earring"
  | "belt"
  | "artifact";

export type Element = "physical" | "flame" | "frost" | "shadow" | "storm" | "verdant" | "holy" | "void";

export type ClassId =
  | "ironsworn"
  | "bulwark"
  | "bloodhowl"
  | "duskrunner"
  | "nightveil"
  | "runeweaver"
  | "dawnkeeper"
  | "stormbinder";

/** Every derived combat number the engine understands. */
export interface StatBlock {
  hp: number;
  mp: number;
  attack: number;
  magicAttack: number;
  defense: number;
  magicDefense: number;
  accuracy: number;
  evasion: number;
  critRate: number; // 0..1
  critDamage: number; // multiplier, e.g. 1.5
  attackSpeed: number;
  moveSpeed: number;
  hpRegen: number;
  mpRegen: number;
  damageReduction: number; // 0..0.6
  penetration: number; // 0..0.7
  resistance: number; // elemental mitigation 0..0.6
  statusResist: number; // 0..0.8
}

export type StatKey = keyof StatBlock;

export interface ClassDef {
  id: ClassId;
  name: string;
  archetype: string;
  role: string;
  tagline: string;
  lore: string;
  primary: AttrKey[];
  scaling: "physical" | "magical" | "hybrid";
  base: Attributes;
  growth: Attributes; // per level
  baseStats: Partial<StatBlock>;
  statGrowth: Partial<StatBlock>;
  passive: { name: string; description: string; mods: Partial<StatBlock> };
  startingSkills: string[];
  startingGear: Partial<Record<SlotId, string>>;
  startingItems: { id: string; qty: number }[];
  playstyle: string;
}

export interface EquipEffect {
  text: string;
  kind: "vsFamily" | "onCrit" | "onHit" | "lifesteal" | "manaLeech" | "thorns" | "executioner" | "guard" | "elemental";
  value: number;
  family?: string;
  element?: Element;
}

export interface EquipmentDef {
  id: string;
  name: string;
  slot: SlotId;
  rarity: Rarity;
  tier: number;
  levelReq: number;
  classReq: ClassId[] | null;
  attrs: Partial<Attributes>;
  stats: Partial<StatBlock>;
  value: number;
  element?: Element;
  effect?: EquipEffect;
  setId?: string;
  flavor: string;
  source?: string;
}

export type ItemCategory = "consumable" | "material" | "enhance" | "quest" | "misc" | "token";

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: Rarity;
  value: number;
  stack: number;
  description: string;
  use?: {
    heal?: number;
    healPct?: number;
    mana?: number;
    manaPct?: number;
    cureStatus?: boolean;
    buff?: { stat: StatKey; amount: number; pct?: boolean; turns: number; label: string };
    exp?: number;
  };
}

export interface MonsterAbility {
  id: string;
  name: string;
  kind: "strike" | "burst" | "debuff" | "heal" | "buff" | "drain" | "summonRage";
  power: number; // multiplier on monster attack
  chance: number; // 0..1 weight of using it when off cooldown
  cooldown: number;
  status?: StatusSeed;
  text: string;
  element?: Element;
}

export interface StatusSeed {
  id: string;
  name: string;
  kind: "dot" | "buff" | "debuff" | "stun" | "shield" | "regen";
  turns: number;
  potency: number; // dot: fraction of source attack; buff/debuff: fraction of stat
  stat?: StatKey;
  element?: Element;
}

export type MonsterClass = "normal" | "elite" | "rare" | "champion" | "boss" | "world";

export interface MonsterDef {
  id: string;
  name: string;
  family: string;
  rank: MonsterClass;
  level: number;
  region: string;
  element: Element;
  hp: number;
  attack: number;
  defense: number;
  accuracy: number;
  evasion: number;
  critRate: number;
  damageReduction: number;
  exp: number;
  gold: number;
  lootTable: string;
  description: string;
  abilities: MonsterAbility[];
  magic?: boolean;
  phases?: { atHpPct: number; name: string; announce: string; attackMod: number; defenseMod: number; extraAbility?: string }[];
  enrageTurn?: number;
  firstKillReward?: { exp: number; gold: number; items?: { id: string; qty: number }[]; title?: string };
}

export interface SkillEffectDef {
  hits?: number;
  power: number; // multiplier at level 1
  powerPerLevel: number;
  scaling: "physical" | "magical";
  healPct?: number;
  healPerLevel?: number;
  shieldPct?: number;
  status?: StatusSeed;
  selfBuff?: StatusSeed;
  lifestealPct?: number;
  ignoreDefense?: number;
  bonusVsRank?: { rank: MonsterClass; mult: number };
}

export interface SkillDef {
  id: string;
  name: string;
  classId: ClassId;
  type: "active" | "passive";
  levelReq: number;
  maxLevel: number;
  mpCost: number;
  mpPerLevel: number;
  cooldown: number;
  description: string;
  effect?: SkillEffectDef;
  passive?: { mods: Partial<StatBlock>; modsPerLevel: Partial<StatBlock>; attrs?: Partial<Attributes> };
  upgradeGold: number;
  upgradeShards: number;
}

export type NpcRole =
  | "quest"
  | "merchant"
  | "blacksmith"
  | "trainer"
  | "healer"
  | "banker"
  | "guild"
  | "crafter"
  | "story";

export interface NpcDef {
  id: string;
  name: string;
  epithet: string;
  region: string;
  role: NpcRole;
  dialogue: string[];
  shop?: string[];
  services?: ("heal" | "enhance" | "repair" | "craft" | "train" | "bank" | "salvage" | "reforge")[];
}

export type QuestType =
  | "main"
  | "side"
  | "daily"
  | "weekly"
  | "hunt"
  | "explore"
  | "boss"
  | "collect"
  | "npc"
  | "unique";

export interface QuestObjective {
  kind: "kill" | "killFamily" | "collect" | "explore" | "boss" | "level" | "enhance" | "craft" | "dungeon" | "talk";
  target: string;
  count: number;
  label: string;
}

export interface QuestReward {
  exp: number;
  gold: number;
  items?: { id: string; qty: number }[];
  tokens?: number;
  shards?: number;
  title?: string;
  unlockRegion?: string;
  skillPoint?: number;
}

export interface QuestDef {
  id: string;
  title: string;
  type: QuestType;
  region: string;
  npc: string;
  levelReq: number;
  requires?: string[];
  summary: string;
  brief: string;
  completion: string;
  objectives: QuestObjective[];
  rewards: QuestReward;
  repeat?: "daily" | "weekly";
  chain?: number;
}

export interface LootEntry {
  id: string;
  chance: number; // 0..1
  min: number;
  max: number;
  kind: "item" | "equipment" | "equipTier";
  rarity?: Rarity;
  tier?: number;
}

export interface LootTable {
  id: string;
  entries: LootEntry[];
}

export interface RegionLocation {
  id: string;
  name: string;
  description: string;
  kind: "hunt" | "gather" | "lore" | "shrine" | "camp" | "lair";
  monsters: string[];
  elites?: string[];
  eliteChance: number;
  gather?: string[];
  discovery?: string;
}

export interface RegionDef {
  id: string;
  name: string;
  short: string;
  environment: string;
  minLevel: number;
  maxLevel: number;
  travelCost: number;
  order: number;
  description: string;
  lore: string;
  unlock: { level: number; quest?: string; region?: string };
  town?: string;
  npcs: string[];
  locations: RegionLocation[];
  bosses: string[];
  resources: string[];
  dungeons: string[];
  connections: string[];
}

export interface DungeonWave {
  name: string;
  monsters: string[];
}

export interface DungeonDef {
  id: string;
  name: string;
  region: string;
  levelReq: number;
  description: string;
  waves: DungeonWave[];
  miniBoss: string;
  boss: string;
  clearReward: { exp: number; gold: number; tokens: number; items?: { id: string; qty: number }[] };
}

export interface AchievementDef {
  id: string;
  name: string;
  category: "combat" | "exploration" | "collection" | "equipment" | "boss" | "quest" | "progression" | "hidden";
  description: string;
  metric: string;
  target: number;
  hidden?: boolean;
  reward: { title?: string; gold?: number; exp?: number; shards?: number; stat?: { key: StatKey; amount: number } };
}

export interface TitleDef {
  id: string;
  name: string;
  description: string;
  mods: Partial<StatBlock>;
  attrs?: Partial<Attributes>;
}

export interface RecipeDef {
  id: string;
  name: string;
  category: "weapon" | "armor" | "accessory" | "potion" | "material";
  levelReq: number;
  gold: number;
  materials: { id: string; qty: number }[];
  output: { id: string; qty: number; kind: "item" | "equipment" };
  description: string;
}

/* ---------------------------------------------------------------- state */

export interface StatusInstance {
  id: string;
  name: string;
  kind: StatusSeed["kind"];
  turns: number;
  potency: number;
  stat?: StatKey;
  sourceAttack: number;
  element?: Element;
}

export interface OwnedEquipment {
  uid: string;
  defId: string;
  enhance: number;
  durability: number;
  locked?: boolean;
  rolled?: Partial<StatBlock>;
  /** Accumulated "momentum": each failed enhancement raises the next attempt's odds. Resets on success. */
  pity?: number;
}

export interface InventoryStack {
  id: string;
  qty: number;
}

export interface QuestState {
  id: string;
  progress: number[];
  status: "active" | "complete" | "turnedIn";
  acceptedAt: number;
  turnedInAt?: number;
}

export interface CombatantView {
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  mp?: number;
  maxMp?: number;
  statuses: StatusInstance[];
  rank?: MonsterClass;
  element?: Element;
  shield: number;
}

export interface CombatLogLine {
  t: number;
  text: string;
  kind: "player" | "enemy" | "system" | "crit" | "loot" | "status" | "phase";
}

export interface CombatState {
  active: boolean;
  monsterId: string;
  monsterName: string;
  rank: MonsterClass;
  enemyHp: number;
  enemyMaxHp: number;
  enemyLevel: number;
  enemyElement: Element;
  enemyStatuses: StatusInstance[];
  enemyShield: number;
  enemyAtkMod: number;
  enemyDefMod: number;
  phaseIndex: number;
  turn: number;
  playerStatuses: StatusInstance[];
  playerShield: number;
  defending: boolean;
  cooldowns: Record<string, number>;
  abilityCooldowns: Record<string, number>;
  log: CombatLogLine[];
  context: "explore" | "boss" | "dungeon" | "event" | "rift";
  /** True when auto-hunt started (and therefore may auto-resolve) this fight. */
  autoHunted?: boolean;
  dungeon?: { id: string; difficulty: DungeonDifficulty; index: number; total: number; queue: string[] };
  rift?: { wave: number };
  fled?: boolean;
  result?: "victory" | "defeat" | "fled";
  rewards?: BattleRewards;
}

export type DungeonDifficulty = "normal" | "hard" | "nightmare";

export interface BattleRewards {
  exp: number;
  gold: number;
  tokens: number;
  items: { id: string; qty: number; name: string; rarity: Rarity }[];
  equipment: { uid: string; name: string; rarity: Rarity }[];
  levelUps: number[];
}

export interface LogEntry {
  t: number;
  text: string;
  channel: "combat" | "loot" | "quest" | "system" | "equipment" | "achievement";
}

export interface NotificationItem {
  id: number;
  title: string;
  body: string;
  tone: "level" | "loot" | "quest" | "achievement" | "boss" | "system" | "danger";
}

export interface Settings {
  reduceMotion: boolean;
  sound: boolean;
  combatSpeed: "slow" | "normal" | "fast";
  compactLog: boolean;
  autoSell: boolean;
  showTutorial: boolean;
  autoHunt: boolean;
}

export interface Appearance {
  gender: "male" | "female";
  body: "slim" | "average" | "muscular";
  face: "young" | "mature" | "scarred" | "noble" | "fierce" | "calm";
  hair: "short" | "long" | "ponytail" | "braided" | "spiky" | "bald";
  hairColor: "black" | "brown" | "white" | "silver" | "red" | "blue";
  skin: "light" | "tan" | "dark";
  eyes: "normal" | "sharp" | "glowing" | "heterochromatic";
  accessory: "none" | "eyepatch" | "mask" | "earrings" | "necklace" | "hood";
  outfit: "traveler" | "knight" | "mage" | "assassin" | "noble" | "adventurer";
}

export interface CharacterState {
  name: string;
  classId: ClassId;
  level: number;
  exp: number;
  hp: number;
  mp: number;
  attributePoints: number;
  skillPoints: number;
  allocated: Attributes;
  titleId: string | null;
  appearance: Appearance;
  createdAt: number;
}

export interface WorldState {
  currentRegion: string;
  currentLocation: string | null;
  unlockedRegions: string[];
  discoveredLocations: string[];
  bossDefeats: Record<string, number>;
  dungeonClears: Record<string, number>;
  riftBest: number;
  travelTime: number;
  lastDaily: number;
  lastWeekly: number;
}

export interface AmityRecord {
  npcId: string;
  interactions: number; // total dialogues/visits
  questsCompleted: number; // unique quests completed for this NPC
  giftsGiven: number;     // future: consumable-gift tracking
  lastVisit: number;      // timestamp
  affinity: number;       // 0..100 derived score
}

export interface StatsTracker {
  monsterKills: number;
  eliteKills: number;
  bossKills: number;
  deaths: number;
  goldEarned: number;
  goldSpent: number;
  itemsLooted: number;
  questsDone: number;
  enhanceSuccess: number;
  enhanceAttempts: number;
  highestEnhance: number;
  crafted: number;
  legendariesFound: number;
  mythicsFound: number;
  criticalHits: number;
  damageDealt: number;
  regionsVisited: number;
  eventsSeen: number;
  killsByFamily: Record<string, number>;
  killsByMonster: Record<string, number>;
  playTime: number;
  autoHuntKillCount: number; // kills performed by auto-hunt
}

export interface GameState {
  version: number;
  slotKey: string;
  character: CharacterState;
  currencies: { gold: number; shards: number; tokens: number; embers: number };
  inventory: InventoryStack[];
  bag: OwnedEquipment[];
  equipped: Partial<Record<SlotId, string>>;
  bank: InventoryStack[];
  skills: Record<string, number>;
  quests: Record<string, QuestState>;
  achievements: Record<string, { unlocked: boolean; claimed: boolean }>;
  titles: string[];
  world: WorldState;
  /** Multiplier applied to a boss on its next spawn (grows 2% per prior kill). */
  bossDefeatScale: Record<string, number>;
  combat: CombatState | null;
  /** The most recently finished battle, kept for review on the Combat tab after auto-returning. */
  lastCombat: CombatState | null;
  stats: StatsTracker;
  log: LogEntry[];
  settings: Settings;
  tutorialStep: number;
  lastSeen: number;
  /** Relationship scores with NPCs (interaction frequency + completed quests). */
  amity: Record<string, number>; // key = npcId, value = 0..100
  /** Last time each NPC granted interaction amity (throttles dialogue spam). */
  amityVisits: Record<string, number>;
  /** When set, a unique quest has surfaced and is waiting to be accepted. */
  pendingUniqueQuest: string | null;
  pendingEvent: WorldEventState | null;
  createdAt: number;
}

export interface WorldEventState {
  id: string;
  title: string;
  text: string;
  choices: { id: string; label: string; outcome: string }[];
}
