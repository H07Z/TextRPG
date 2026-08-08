import { CLASSES } from "@/data/classes";
import { REGIONS, DUNGEONS } from "@/data/regions";
import { MONSTERS, MONSTER_MAP } from "@/data/monsters";
import { ITEMS, ITEM_MAP } from "@/data/items";
import { EQUIPMENT, EQUIP_MAP } from "@/data/equipment";
import { SKILLS } from "@/data/skills";
import { NPCS, NPC_MAP } from "@/data/npcs";
import { QUESTS_ALL } from "@/data/quests";
import { ACHIEVEMENTS, RECIPES, TITLES, TITLE_MAP } from "@/data/achievements";
import { LOOT_TABLES } from "@/data/loot";

export const dynamic = "force-static";

/** Content census + data-integrity report for the whole game database. */
export function GET() {
  const issues: string[] = [];

  for (const cls of CLASSES) {
    for (const gear of Object.values(cls.startingGear)) if (!EQUIP_MAP[gear]) issues.push(`class ${cls.id}: missing gear ${gear}`);
    for (const item of cls.startingItems) if (!ITEM_MAP[item.id]) issues.push(`class ${cls.id}: missing item ${item.id}`);
  }
  for (const m of MONSTERS) {
    if (!LOOT_TABLES[m.lootTable]) issues.push(`monster ${m.id}: missing loot table ${m.lootTable}`);
  }
  for (const table of Object.values(LOOT_TABLES)) {
    for (const e of table.entries) {
      if (e.kind === "item" && !ITEM_MAP[e.id]) issues.push(`loot ${table.id}: missing item ${e.id}`);
      if (e.kind === "equipment" && !EQUIP_MAP[e.id]) issues.push(`loot ${table.id}: missing equipment ${e.id}`);
    }
  }
  for (const r of REGIONS) {
    for (const n of r.npcs) if (!NPC_MAP[n]) issues.push(`region ${r.id}: missing npc ${n}`);
    for (const b of r.bosses) if (!MONSTER_MAP[b]) issues.push(`region ${r.id}: missing boss ${b}`);
    for (const res of r.resources) if (!ITEM_MAP[res]) issues.push(`region ${r.id}: missing resource ${res}`);
    for (const loc of r.locations) {
      if (!loc.monsters.length) issues.push(`location ${loc.id}: no monsters`);
      for (const m of loc.monsters) if (!MONSTER_MAP[m]) issues.push(`location ${loc.id}: missing monster ${m}`);
    }
  }
  for (const d of DUNGEONS) {
    if (!MONSTER_MAP[d.boss]) issues.push(`dungeon ${d.id}: missing boss ${d.boss}`);
    if (d.miniBoss && !MONSTER_MAP[d.miniBoss]) issues.push(`dungeon ${d.id}: missing miniboss ${d.miniBoss}`);
    for (const w of d.waves) if (!w.monsters.length) issues.push(`dungeon ${d.id}: empty wave ${w.name}`);
  }
  for (const q of QUESTS_ALL) {
    if (!NPC_MAP[q.npc]) issues.push(`quest ${q.id}: missing npc ${q.npc}`);
    for (const o of q.objectives) {
      if ((o.kind === "kill" || o.kind === "boss") && o.target !== "any" && !MONSTER_MAP[o.target]) issues.push(`quest ${q.id}: missing monster ${o.target}`);
      if (o.kind === "collect" && o.target !== "anymat" && !ITEM_MAP[o.target]) issues.push(`quest ${q.id}: missing item ${o.target}`);
    }
    for (const it of q.rewards.items ?? []) if (!ITEM_MAP[it.id]) issues.push(`quest ${q.id}: missing reward ${it.id}`);
    if (q.rewards.title && !TITLE_MAP[q.rewards.title]) issues.push(`quest ${q.id}: missing title ${q.rewards.title}`);
  }
  for (const a of ACHIEVEMENTS) {
    if (a.reward.title && !TITLE_MAP[a.reward.title]) issues.push(`achievement ${a.id}: missing title ${a.reward.title}`);
  }
  for (const r of RECIPES) {
    for (const m of r.materials) if (!ITEM_MAP[m.id]) issues.push(`recipe ${r.id}: missing material ${m.id}`);
    if (r.output.kind === "item" && !ITEM_MAP[r.output.id]) issues.push(`recipe ${r.id}: missing output ${r.output.id}`);
    if (r.output.kind === "equipment" && !EQUIP_MAP[r.output.id]) issues.push(`recipe ${r.id}: missing output ${r.output.id}`);
  }

  return Response.json({
    ok: issues.length === 0,
    counts: {
      classes: CLASSES.length,
      regions: REGIONS.length,
      locations: REGIONS.reduce((n, r) => n + r.locations.length, 0),
      dungeons: DUNGEONS.length,
      monsters: MONSTERS.length,
      normals: MONSTERS.filter((m) => m.rank === "normal").length,
      elites: MONSTERS.filter((m) => m.rank === "elite" || m.rank === "rare" || m.rank === "champion").length,
      bosses: MONSTERS.filter((m) => m.rank === "boss" || m.rank === "world").length,
      equipment: EQUIPMENT.length,
      items: ITEMS.length,
      skills: SKILLS.length,
      npcs: NPCS.length,
      quests: QUESTS_ALL.length,
      achievements: ACHIEVEMENTS.length,
      titles: TITLES.length,
      recipes: RECIPES.length,
      lootTables: Object.keys(LOOT_TABLES).length,
    },
    issues: issues.slice(0, 60),
  });
}
