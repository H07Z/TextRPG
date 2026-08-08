import { pgTable, serial, text, integer, timestamp, jsonb, index } from "drizzle-orm/pg-core";

/** Cloud save slots — the browser keeps a localStorage copy, the server keeps the canon. */
export const saves = pgTable(
  "saves",
  {
    id: serial("id").primaryKey(),
    slotKey: text("slot_key").notNull().unique(),
    characterName: text("character_name").notNull(),
    classId: text("class_id").notNull(),
    level: integer("level").notNull().default(1),
    combatPower: integer("combat_power").notNull().default(0),
    payload: jsonb("payload").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("saves_power_idx").on(t.combatPower)],
);

/** Hall of Renown — every adventurer that has ever synced shows up on the world board. */
export const renown = pgTable(
  "renown",
  {
    id: serial("id").primaryKey(),
    slotKey: text("slot_key").notNull().unique(),
    characterName: text("character_name").notNull(),
    title: text("title").notNull().default("Wanderer"),
    classId: text("class_id").notNull(),
    level: integer("level").notNull().default(1),
    combatPower: integer("combat_power").notNull().default(0),
    bossKills: integer("boss_kills").notNull().default(0),
    monsterKills: integer("monster_kills").notNull().default(0),
    deepestRegion: text("deepest_region").notNull().default("eldermere"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("renown_power_idx").on(t.combatPower)],
);

/** World chronicle — notable server-wide events (boss first kills, mythic drops, level milestones). */
export const chronicle = pgTable(
  "chronicle",
  {
    id: serial("id").primaryKey(),
    characterName: text("character_name").notNull(),
    kind: text("kind").notNull(),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("chronicle_created_idx").on(t.createdAt)],
);
