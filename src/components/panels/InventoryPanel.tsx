"use client";

import { useState } from "react";
import { EQUIP_MAP, RARITY_META, RARITY_ORDER, SLOTS } from "@/data/equipment";
import { ITEM_MAP } from "@/data/items";
import { fmt } from "@/game/formulas";
import { equipItem, findOwned, INVENTORY_CAP, inventoryUsed, isEquipped, salvageEquipment, sellEquipment, unequipItem } from "@/game/state";
import { sellItem, consumeItem } from "@/game/engine";
import { store } from "@/game/store";
import type { GameState, ItemCategory, SlotId } from "@/game/types";
import { Chip, Empty, EquipTooltip, Hint, ItemTooltip, Panel, RarityText } from "../ui";

type Filter = "all" | "weapon" | "armor" | "accessory" | ItemCategory;
type Sort = "rarity" | "level" | "name" | "value";

const ARMOR_SLOTS: SlotId[] = ["helmet", "armor", "gloves", "boots", "belt"];
const ACC_SLOTS: SlotId[] = ["necklace", "ring", "earring", "artifact"];

export default function InventoryPanel({ state }: { state: GameState }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("rarity");
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState("");

  // NOTE: the store mutates one persistent state object in place and bumps a
  // version to re-render, so the `state` reference never changes. Memoising on
  // `[state]` would therefore cache stale lists (sold items lingering, equipped
  // items not moving). We recompute every render — the lists are tiny.
  const bag = (() => {
    const list = state.bag.filter((b) => !isEquipped(state, b.uid));
    const filtered = list.filter((b) => {
      const def = EQUIP_MAP[b.defId];
      if (!def) return false;
      if (query && !def.name.toLowerCase().includes(query.toLowerCase())) return false;
      if (filter === "all") return true;
      if (filter === "weapon") return def.slot === "weapon";
      if (filter === "armor") return ARMOR_SLOTS.includes(def.slot);
      if (filter === "accessory") return ACC_SLOTS.includes(def.slot);
      return false;
    });
    return filtered.sort((x, y) => {
      const a = EQUIP_MAP[x.defId];
      const c = EQUIP_MAP[y.defId];
      if (sort === "rarity") return RARITY_ORDER.indexOf(c.rarity) - RARITY_ORDER.indexOf(a.rarity) || c.tier - a.tier;
      if (sort === "level") return c.levelReq - a.levelReq;
      if (sort === "value") return c.value * (1 + y.enhance) - a.value * (1 + x.enhance);
      return a.name.localeCompare(c.name);
    });
  })();

  const items = (() => {
    return state.inventory
      .filter((i) => {
        const def = ITEM_MAP[i.id];
        if (!def) return false;
        if (query && !def.name.toLowerCase().includes(query.toLowerCase())) return false;
        if (filter === "all" || filter === "weapon" || filter === "armor" || filter === "accessory") return filter === "all";
        return def.category === filter;
      })
      .sort((a, c) => {
        const x = ITEM_MAP[a.id];
        const y = ITEM_MAP[c.id];
        if (sort === "rarity") return RARITY_ORDER.indexOf(y.rarity) - RARITY_ORDER.indexOf(x.rarity);
        if (sort === "value") return y.value - x.value;
        return x.name.localeCompare(y.name);
      });
  })();

  const used = inventoryUsed(state);

  return (
    <div className="space-y-4">
      <Panel title="Equipped" right={<Chip tone="gold">{Object.values(state.equipped).filter(Boolean).length} / 10 slots</Chip>}>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {SLOTS.map((slot) => {
            const uid = state.equipped[slot.id];
            const owned = uid ? findOwned(state, uid) : undefined;
            const def = owned ? EQUIP_MAP[owned.defId] : undefined;
            return (
              <div key={slot.id} className="slot-card p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">{slot.icon} {slot.label}</span>
                  {owned && owned.enhance > 0 && <span className="mono text-[0.7rem] text-[var(--gold)]">+{owned.enhance}</span>}
                </div>
                {def && owned ? (
                  <>
                    <Hint content={<EquipTooltip owned={owned} />}>
                      <span className="mt-1 block cursor-help text-[0.82rem] leading-tight">
                        <RarityText rarity={def.rarity}>{def.name}</RarityText>
                      </span>
                    </Hint>
                    <button className="btn btn-sm mt-2 w-full" onClick={() => { store.act((s) => unequipItem(s, slot.id)); setMsg(`${def.name} unequipped.`); }}>
                      UNEQUIP
                    </button>
                  </>
                ) : (
                  <p className="mt-2 text-[0.75rem] text-[var(--ink-faint)]">Empty</p>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel
        title="Inventory"
        right={<Chip tone={used > INVENTORY_CAP * 0.9 ? "danger" : "default"}>Slots {used} / {INVENTORY_CAP}</Chip>}
      >
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "weapon", "armor", "accessory", "consumable", "material", "enhance", "quest", "token", "misc"] as Filter[]).map((f) => (
            <button key={f} className={`btn btn-sm ${filter === f ? "btn-gold" : ""}`} onClick={() => setFilter(f)}>
              {f.toUpperCase()}
            </button>
          ))}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            aria-label="Search inventory"
            className="panel-inset ml-auto px-2.5 py-1.5 text-[0.78rem] outline-none placeholder:text-[var(--ink-faint)]"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort inventory"
            className="panel-inset px-2 py-1.5 text-[0.78rem] outline-none"
          >
            <option value="rarity">Sort: Rarity</option>
            <option value="level">Sort: Level</option>
            <option value="value">Sort: Value</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>

        {msg && <p className="panel-inset mt-3 px-3 py-2 text-[0.8rem] text-[var(--gold-soft)]">{msg}</p>}

        {bag.length > 0 && (
          <>
            <h3 className="mt-4 text-[0.7rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">Equipment ({bag.length})</h3>
            <div className="grid-cards mt-2">
              {bag.map((owned) => {
                const def = EQUIP_MAP[owned.defId];
                const equippedUid = state.equipped[def.slot];
                const compare = equippedUid ? findOwned(state, equippedUid) : undefined;
                const canEquip = def.levelReq <= state.character.level;
                return (
                  <div key={owned.uid} className="slot-card p-2.5">
                    <Hint content={<EquipTooltip owned={owned} compareWith={compare} />}>
                      <span className="block cursor-help text-[0.85rem] leading-tight">
                        <RarityText rarity={def.rarity}>{def.name}</RarityText>
                        {owned.enhance > 0 && <span className="text-[var(--gold)]"> +{owned.enhance}</span>}
                      </span>
                    </Hint>
                    <div className="mt-1 text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">
                      {SLOTS.find((s) => s.id === def.slot)?.label} · Lv {def.levelReq} · {RARITY_META[def.rarity].label}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1">
                      <button
                        className="btn btn-sm"
                        disabled={!canEquip}
                        onClick={() => { const r = store.act((s) => equipItem(s, owned.uid)); setMsg(r?.message ?? ""); }}
                      >
                        EQUIP
                      </button>
                      <button className="btn btn-sm" onClick={() => { const g = store.act((s) => sellEquipment(s, owned.uid)); setMsg(`Sold for ${fmt(g ?? 0)} gold.`); }}>
                        SELL
                      </button>
                      <button className="btn btn-sm" onClick={() => { const r = store.act((s) => salvageEquipment(s, owned.uid)); setMsg(`Salvaged for ${r?.shards ?? 0} shards.`); }}>
                        SALVAGE
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {items.length > 0 && (
          <>
            <h3 className="mt-5 text-[0.7rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">Items ({items.length})</h3>
            <div className="grid-cards mt-2">
              {items.map((stack) => {
                const def = ITEM_MAP[stack.id];
                return (
                  <div key={stack.id} className="slot-card p-2.5">
                    <Hint content={<ItemTooltip id={stack.id} qty={stack.qty} />}>
                      <span className="block cursor-help text-[0.85rem] leading-tight">
                        <RarityText rarity={def.rarity}>{def.name}</RarityText>
                        <span className="mono text-[var(--ink-faint)]"> ×{stack.qty}</span>
                      </span>
                    </Hint>
                    <div className="mt-1 text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">{def.category}</div>
                    <div className="mt-2 grid grid-cols-2 gap-1">
                      <button
                        className="btn btn-sm"
                        disabled={!def.use}
                        onClick={() => { const r = store.act((s) => consumeItem(s, stack.id)); setMsg(r?.message ?? ""); }}
                      >
                        USE
                      </button>
                      <button
                        className="btn btn-sm"
                        disabled={def.category === "quest"}
                        onClick={() => { const r = store.act((s) => sellItem(s, stack.id, 1)); setMsg(r?.message ?? ""); }}
                      >
                        SELL
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {bag.length === 0 && items.length === 0 && <Empty>Nothing matches that filter.</Empty>}
      </Panel>
    </div>
  );
}
