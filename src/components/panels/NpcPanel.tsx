"use client";

import { useState } from "react";
import { npcsInRegion, NPC_MAP } from "@/data/npcs";
import { REGION_MAP } from "@/data/regions";
import { ITEM_MAP } from "@/data/items";
import { EQUIP_MAP, equipmentByTier, RARITY_META } from "@/data/equipment";
import { RECIPES } from "@/data/achievements";
import { REGION_TIER } from "@/data/loot";
import { QUEST_MAP } from "@/data/quests";
import { fmt } from "@/game/formulas";
import { acceptQuest, addEquipment, amityDiscount, amityLevel, amityOf, availableQuests, countItem, findOwned, interactWithNpc, isEquipped, MAX_ACTIVE_QUESTS, notify, turnInQuest } from "@/game/state";
import { buyItem, craft, enhance, enhancePreview, healAtNpc, reforge, repairAll, sellItem, shopEquipmentStock } from "@/game/engine";
import { store } from "@/game/store";
import type { GameState, NpcDef } from "@/game/types";
import { Chip, Empty, EquipTooltip, Hint, ItemTooltip, Panel, RarityText } from "../ui";
import { NpcPortrait } from "../Ascii";

export default function NpcPanel({ state }: { state: GameState }) {
  const region = REGION_MAP[state.world.currentRegion];
  const npcs = npcsInRegion(region.id);
  const [selectedId, setSelectedId] = useState<string>(npcs[0]?.id ?? "");
  const npc = NPC_MAP[selectedId] ?? npcs[0];
  const [msg, setMsg] = useState("");

  if (!npc) return <Empty>Nobody here will speak to you.</Empty>;

  const amityScore = amityOf(state, npc.id);
  const amityLvl = amityLevel(amityScore);
  const discount = amityDiscount(state, npc.id);

  const selectNpc = (id: string) => {
    setSelectedId(id);
    setMsg("");
    // Interacting (opening a conversation) earns a little amity, throttled.
    store.act((s) => { interactWithNpc(s, id); });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <Panel title={`${region.town ?? region.name} — Residents`}>
        <div className="space-y-1.5">
          {npcs.map((n) => {
            const offers = availableQuests(state, n.id).length;
            const ready = Object.values(state.quests).filter((q) => q.status === "complete" && QUEST_MAP[q.id]?.npc === n.id).length;
            const a = amityLevel(amityOf(state, n.id)).tier;
            return (
              <button
                key={n.id}
                onClick={() => selectNpc(n.id)}
                className={`nav-item ${n.id === npc.id ? "active" : ""}`}
              >
                <span className="flex-1 text-left">
                  <span className="block text-[0.85rem]">{n.name}</span>
                  <span className="block text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">{n.role} · ♥{a}</span>
                </span>
                {(offers > 0 || ready > 0) && <span className="badge">{ready > 0 ? "!" : offers}</span>}
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="space-y-4">
        <Panel title={`${npc.name} — ${npc.epithet}`} gold theme="gold">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="mono text-[0.66rem] uppercase tracking-[0.25em] text-[var(--ink-faint)]">
              Amity: <span className="text-[var(--gold-soft)]">{amityScore}/100</span>
              <span className="text-[var(--violet)]"> · {amityLvl.label}</span>
              {discount > 0 && <span className="text-[var(--teal)]"> · {Math.round(discount * 100)}% discount</span>}
            </div>
            <button
              className="btn btn-sm"
              onClick={() => setMsg(store.act((s) => interactWithNpc(s, npc.id) ? "You spend time with them, sharing stories." : "You've already spoken at length recently.") ?? "")}
            >
              CHAT
            </button>
          </div>
          <div className="bar mt-2" style={{ height: 6 }}>
            <span
              style={{
                width: `${amityScore}%`,
                background: "linear-gradient(90deg,#7c5cff,#f0cd82)",
                boxShadow: "0 0 10px rgba(217,164,65,.4)",
              }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-start gap-4">
            <NpcPortrait role={npc.role} scale={1} />
          <div className="min-w-[220px] flex-1 space-y-1.5">
            {npc.dialogue.map((line, i) => (
              <p key={i} className="text-[0.86rem] italic leading-relaxed text-[var(--ink-dim)]">&ldquo;{line}&rdquo;</p>
            ))}
          </div>
          </div>
          <p className="mt-2 text-[0.7rem] text-[var(--ink-faint)]">
            Talking earns +2 amity (once per minute); completing their quests earns +8. Higher amity unlocks discounts
            and friendlier service.
          </p>
          {msg && <p className="panel-inset mt-3 px-3 py-2 text-[0.82rem] text-[var(--gold-soft)]">{msg}</p>}
          {npc.services?.includes("heal") && (
            <button className="btn btn-gold btn-sm mt-3" onClick={() => setMsg(store.act((s) => healAtNpc(s)) ?? "")}>
              REST AND RECOVER
            </button>
          )}
        </Panel>

        <NpcQuests npc={npc} state={state} setMsg={setMsg} />
        {npc.role === "merchant" && <ShopSection npc={npc} state={state} setMsg={setMsg} />}
        {npc.role === "blacksmith" && <SmithSection state={state} setMsg={setMsg} />}
        {(npc.role === "crafter" || npc.services?.includes("craft")) && <CraftSection state={state} setMsg={setMsg} />}
        {npc.role === "guild" && <BrokerSection state={state} setMsg={setMsg} />}
        {npc.role === "trainer" && (
          <Panel title="Training Ground">
            <p className="text-[0.84rem] text-[var(--ink-dim)]">
              {npc.name} drills you until the movement is boring. Open the <strong className="text-[var(--gold-soft)]">Skills</strong> tab
              to spend skill points and training shards — you currently hold {state.character.skillPoints} point(s) and {state.currencies.shards} shard(s).
            </p>
          </Panel>
        )}
      </div>
    </div>
  );
}

function NpcQuests({ npc, state, setMsg }: { npc: NpcDef; state: GameState; setMsg: (s: string) => void }) {
  const offers = availableQuests(state, npc.id);
  const ready = Object.values(state.quests)
    .filter((q) => q.status === "complete" && QUEST_MAP[q.id]?.npc === npc.id)
    .map((q) => QUEST_MAP[q.id]);
  if (!offers.length && !ready.length) return null;

  return (
    <Panel title="Business">
      <div className="space-y-2">
        {ready.map((q) => (
          <div key={q.id} className="slot-card p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[0.92rem] text-[var(--gold-soft)]">{q.title}</span>
              <button className="btn btn-gold btn-sm" onClick={() => { const r = store.act((s) => turnInQuest(s, q.id)); setMsg(r?.message ?? ""); }}>
                HAND IN
              </button>
            </div>
          </div>
        ))}
        {offers.map((q) => (
          <div key={q.id} className="slot-card p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-display text-[0.92rem] text-[var(--ink)]">{q.title}</span>
                <div className="mt-1 flex gap-1.5">
                  <Chip tone={q.type === "main" ? "gold" : "default"}>{q.repeat ?? q.type}</Chip>
                  <Chip>Lv {q.levelReq}+</Chip>
                </div>
              </div>
              <button
                className="btn btn-sm"
                onClick={() => {
                  const ok = store.act((s) => acceptQuest(s, q.id));
                  setMsg(ok ? `Accepted: ${q.title}` : `Quest log full (${MAX_ACTIVE_QUESTS} max) — hand in or abandon one first.`);
                }}
              >
                ACCEPT
              </button>
            </div>
            <p className="mt-2 text-[0.78rem] italic text-[var(--ink-dim)]">&ldquo;{q.brief}&rdquo;</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function ShopSection({ npc, state, setMsg }: { npc: NpcDef; state: GameState; setMsg: (s: string) => void }) {
  const [mode, setMode] = useState<"buy" | "sell">("buy");
  const gear = shopEquipmentStock(state.world.currentRegion);
  const discount = amityDiscount(state, npc.id);

  return (
    <Panel
      title={`${npc.name}'s Stock`}
      right={
        <div className="flex items-center gap-2">
          {discount > 0 && <Chip tone="good">{Math.round(discount * 100)}% off</Chip>}
          <div className="flex gap-1">
            <button className={`btn btn-sm ${mode === "buy" ? "btn-gold" : ""}`} onClick={() => setMode("buy")}>BUY</button>
            <button className={`btn btn-sm ${mode === "sell" ? "btn-gold" : ""}`} onClick={() => setMode("sell")}>SELL</button>
          </div>
        </div>
      }
    >
      {mode === "buy" ? (
        <>
          <div className="grid-cards">
            {(npc.shop ?? []).map((id) => {
              const item = ITEM_MAP[id];
              if (!item) return null;
              const price = Math.round(item.value * 1.35 * (1 - discount));
              return (
                <div key={id} className="slot-card p-2.5">
                  <Hint content={<ItemTooltip id={id} qty={countItem(state, id)} />}>
                    <span className="block cursor-help text-[0.85rem]"><RarityText rarity={item.rarity}>{item.name}</RarityText></span>
                  </Hint>
                  <div className="mono mt-1 text-[0.72rem] text-[var(--gold-soft)]">
                    {fmt(price)} gold
                    {discount > 0 && <span className="text-[var(--ink-faint)]"> <s>{fmt(Math.round(item.value * 1.35))}</s></span>}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1">
                    <button className="btn btn-sm" disabled={state.currencies.gold < price} onClick={() => setMsg(store.act((s) => buyItem(s, id, 1, discount))?.message ?? "")}>×1</button>
                    <button className="btn btn-sm" disabled={state.currencies.gold < price * 5} onClick={() => setMsg(store.act((s) => buyItem(s, id, 5, discount))?.message ?? "")}>×5</button>
                  </div>
                </div>
              );
            })}
          </div>
          <h3 className="mt-4 text-[0.7rem] uppercase tracking-[0.2em] text-[var(--ink-faint)]">Equipment consignment (rotates daily)</h3>
          <div className="grid-cards mt-2">
            {gear.map((id) => {
              const def = EQUIP_MAP[id];
              if (!def) return null;
              const price = Math.round(def.value * 1.5 * (1 - discount));
              return (
                <div key={id} className="slot-card p-2.5">
                  <Hint content={<EquipTooltip owned={{ uid: "preview", defId: id, enhance: 0, durability: 100 }} />}>
                    <span className="block cursor-help text-[0.85rem]"><RarityText rarity={def.rarity}>{def.name}</RarityText></span>
                  </Hint>
                  <div className="text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">
                    {def.slot} · Lv {def.levelReq} · {RARITY_META[def.rarity].label}
                  </div>
                  <div className="mono mt-1 text-[0.72rem] text-[var(--gold-soft)]">{fmt(price)} gold</div>
                  <button className="btn btn-sm mt-2 w-full" disabled={state.currencies.gold < price} onClick={() => setMsg(store.act((s) => buyItem(s, id, 1, discount))?.message ?? "")}>
                    BUY
                  </button>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="grid-cards">
          {state.inventory.filter((i) => ITEM_MAP[i.id]?.category !== "quest").map((stack) => {
            const item = ITEM_MAP[stack.id];
            const price = Math.max(1, Math.round(item.value * 0.55));
            return (
              <div key={stack.id} className="slot-card p-2.5">
                <span className="block text-[0.85rem]"><RarityText rarity={item.rarity}>{item.name}</RarityText> <span className="mono text-[var(--ink-faint)]">×{stack.qty}</span></span>
                <div className="mono mt-1 text-[0.72rem] text-[var(--gold-soft)]">{fmt(price)} gold each</div>
                <div className="mt-2 grid grid-cols-2 gap-1">
                  <button className="btn btn-sm" onClick={() => setMsg(store.act((s) => sellItem(s, stack.id, 1))?.message ?? "")}>SELL 1</button>
                  <button className="btn btn-sm" onClick={() => setMsg(store.act((s) => sellItem(s, stack.id, stack.qty))?.message ?? "")}>ALL</button>
                </div>
              </div>
            );
          })}
          {state.inventory.length === 0 && <Empty>Nothing to sell.</Empty>}
        </div>
      )}
    </Panel>
  );
}

function SmithSection({ state, setMsg }: { state: GameState; setMsg: (s: string) => void }) {
  const [uid, setUid] = useState<string>(Object.values(state.equipped)[0] ?? state.bag[0]?.uid ?? "");
  const [charm, setCharm] = useState(false);
  const owned = findOwned(state, uid) ?? state.bag[0];
  const preview = owned ? enhancePreview(state, owned.uid) : null;
  const def = owned ? EQUIP_MAP[owned.defId] : null;

  return (
    <Panel title="Forge — Enhancement, Reforging & Repair">
      <div className="grid gap-3 lg:grid-cols-[240px_1fr]">
        <div className="scroll-area max-h-[300px] space-y-1 pr-1">
          {state.bag.map((b) => {
            const d = EQUIP_MAP[b.defId];
            if (!d) return null;
            return (
              <button key={b.uid} onClick={() => setUid(b.uid)} className={`slot-card w-full px-2.5 py-1.5 text-left ${b.uid === owned?.uid ? "panel-gold" : ""}`}>
                <span className="block text-[0.78rem]">
                  <RarityText rarity={d.rarity}>{d.name}</RarityText>
                  {b.enhance > 0 && <span className="text-[var(--gold)]"> +{b.enhance}</span>}
                </span>
                <span className="text-[0.64rem] uppercase tracking-wider text-[var(--ink-faint)]">
                  {d.slot}{isEquipped(state, b.uid) ? " · equipped" : ""}
                </span>
              </button>
            );
          })}
          {state.bag.length === 0 && <Empty>No equipment.</Empty>}
        </div>

        <div>
          {owned && def && preview ? (
            <div className="panel-inset p-3">
              <div className="font-display text-[1rem]">
                <RarityText rarity={def.rarity}>{def.name}</RarityText>
                <span className="text-[var(--gold)]"> +{owned.enhance}</span>
              </div>
              <div className="mt-1 text-[0.7rem] uppercase tracking-wider text-[var(--ink-faint)]">
                Tier {def.tier} · Requires Lv {def.levelReq}
              </div>
              <div className="gold-rule my-2" />
              <div className="grid gap-1 text-[0.8rem] sm:grid-cols-2">
                <div className="flex justify-between"><span className="text-[var(--ink-dim)]">Current bonus</span><span className="mono">×{preview.current.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-[var(--ink-dim)]">After +{owned.enhance + 1}</span><span className="mono text-[var(--teal)]">×{preview.next.toFixed(2)}</span></div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-dim)]">Success chance</span>
                  <span className="mono text-[var(--gold-soft)]">
                    {Math.round(preview.chance * 100)}%
                    {preview.pity > 0 && <span className="text-[var(--teal)]"> (base {Math.round(preview.baseChance * 100)}% +{Math.round((preview.chance - preview.baseChance) * 100)}% momentum)</span>}
                  </span>
                </div>
                <div className="flex justify-between"><span className="text-[var(--ink-dim)]">Gold cost</span><span className="mono">{fmt(preview.cost.gold)}</span></div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink-dim)]">{ITEM_MAP[preview.stone].name}</span>
                  <span className="mono">{preview.cost.stones} (held {countItem(state, preview.stone)})</span>
                </div>
                <div className="flex justify-between"><span className="text-[var(--ink-dim)]">On failure</span><span className="mono text-[var(--danger)]">−1 level, +odds next</span></div>
              </div>

              <label className="mt-3 flex items-center gap-2 text-[0.78rem] text-[var(--ink-dim)]">
                <input type="checkbox" checked={charm} onChange={(e) => setCharm(e.target.checked)} />
                Use a Preservation Charm ({countItem(state, "charm_preserve")} held) — prevents level loss on failure
              </label>

              <div className="mt-3 flex flex-wrap gap-2">
                <button className="btn btn-gold" onClick={() => setMsg(store.act((s) => enhance(s, owned.uid, charm))?.message ?? "")}>
                  ENHANCE → +{owned.enhance + 1}
                </button>
                <button className="btn" onClick={() => setMsg(store.act((s) => reforge(s, owned.uid))?.message ?? "")}>
                  REFORGE (1 dust)
                </button>
                <button className="btn" onClick={() => setMsg(store.act((s) => repairAll(s))?.message ?? "")}>REPAIR ALL</button>
              </div>
              {owned.rolled && (
                <p className="mono mt-2 text-[0.72rem] text-[var(--teal)]">
                  Reforged: {Object.entries(owned.rolled).map(([k, v]) => `+${v} ${k}`).join(" · ")}
                </p>
              )}
            </div>
          ) : (
            <Empty>Select a piece of equipment.</Empty>
          )}
        </div>
      </div>
    </Panel>
  );
}

function CraftSection({ state, setMsg }: { state: GameState; setMsg: (s: string) => void }) {
  const [cat, setCat] = useState<string>("all");
  const recipes = RECIPES.filter((r) => cat === "all" || r.category === cat);
  return (
    <Panel
      title="Crafting"
      right={
        <div className="flex flex-wrap gap-1">
          {["all", "potion", "material", "weapon", "armor", "accessory"].map((c) => (
            <button key={c} className={`btn btn-sm ${cat === c ? "btn-gold" : ""}`} onClick={() => setCat(c)}>{c.toUpperCase()}</button>
          ))}
        </div>
      }
    >
      <div className="grid-cards">
        {recipes.map((r) => {
          const canLevel = state.character.level >= r.levelReq;
          const hasMats = r.materials.every((m) => countItem(state, m.id) >= m.qty);
          const hasGold = state.currencies.gold >= r.gold;
          return (
            <div key={r.id} className="slot-card p-2.5">
              <div className="font-display text-[0.88rem] text-[var(--ink)]">{r.name}</div>
              <div className="text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">{r.category} · Lv {r.levelReq}</div>
              <p className="mt-1 text-[0.74rem] italic text-[var(--ink-dim)]">{r.description}</p>
              <div className="mt-2 space-y-0.5 text-[0.72rem]">
                {r.materials.map((m) => (
                  <div key={m.id} className="flex justify-between">
                    <span className="text-[var(--ink-dim)]">{ITEM_MAP[m.id]?.name ?? m.id}</span>
                    <span className={`mono ${countItem(state, m.id) >= m.qty ? "text-[var(--teal)]" : "text-[var(--danger)]"}`}>
                      {countItem(state, m.id)}/{m.qty}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between">
                  <span className="text-[var(--ink-dim)]">Gold</span>
                  <span className={`mono ${hasGold ? "text-[var(--teal)]" : "text-[var(--danger)]"}`}>{fmt(r.gold)}</span>
                </div>
              </div>
              <button
                className="btn btn-sm mt-2 w-full"
                disabled={!canLevel || !hasMats || !hasGold}
                onClick={() => setMsg(store.act((s) => craft(s, r.id))?.message ?? "")}
              >
                CRAFT
              </button>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function BrokerSection({ state, setMsg }: { state: GameState; setMsg: (s: string) => void }) {
  const tier = REGION_TIER[state.world.currentRegion] ?? 1;
  const exchange = (cost: number, rarity: "rare" | "epic" | "legendary") => {
    if (state.currencies.tokens < cost) {
      setMsg(`You need ${cost} Boss Seals.`);
      return;
    }
    store.act((s) => {
      s.currencies.tokens -= cost;
      const pool = equipmentByTier(tier, rarity);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (!pick) return;
      addEquipment(s, pick.id);
      notify("Trophy Exchange", `${pick.name} acquired.`, "loot");
      setMsg(`The broker hands over ${pick.name}.`);
    });
  };

  return (
    <Panel title="Trophy Exchange" right={<Chip tone="gold">{state.currencies.tokens} Boss Seals</Chip>}>
      <p className="text-[0.82rem] text-[var(--ink-dim)]">
        Seals drop from elites and wardens. The broker trades them for gear of the current region&apos;s tier — no gambling with
        gold, just proof of who you have already beaten.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn" onClick={() => exchange(4, "rare")}>4 Seals → Rare</button>
        <button className="btn" onClick={() => exchange(10, "epic")}>10 Seals → Epic</button>
        <button className="btn btn-gold" onClick={() => exchange(30, "legendary")}>30 Seals → Legendary</button>
      </div>
    </Panel>
  );
}
