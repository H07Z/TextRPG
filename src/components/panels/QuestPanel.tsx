"use client";

import { useState } from "react";
import { QUEST_MAP } from "@/data/quests";
import { NPC_MAP } from "@/data/npcs";
import { REGION_MAP } from "@/data/regions";
import { ITEM_MAP } from "@/data/items";
import { fmt } from "@/game/formulas";
import { acceptQuest, availableQuests, turnInQuest } from "@/game/state";
import { store } from "@/game/store";
import type { GameState, QuestDef } from "@/game/types";
import { Chip, Empty, Panel } from "../ui";

export default function QuestPanel({ state }: { state: GameState }) {
  const [tab, setTab] = useState<"active" | "available" | "done">("active");
  const [msg, setMsg] = useState("");

  const active = Object.values(state.quests)
    .filter((q) => q.status === "active" || q.status === "complete")
    .map((q) => QUEST_MAP[q.id])
    .filter(Boolean);
  const done = Object.values(state.quests)
    .filter((q) => q.status === "turnedIn")
    .map((q) => QUEST_MAP[q.id])
    .filter(Boolean);
  const offers = availableQuests(state);

  const list = tab === "active" ? active : tab === "available" ? offers : done;

  return (
    <div className="space-y-4">
      <Panel
        title="Quest Log"
        gold
        right={
          <div className="flex gap-1">
            {(["active", "available", "done"] as const).map((t) => (
              <button key={t} className={`btn btn-sm ${tab === t ? "btn-gold" : ""}`} onClick={() => setTab(t)}>
                {t.toUpperCase()} {t === "active" ? active.length : t === "available" ? offers.length : done.length}
              </button>
            ))}
          </div>
        }
      >
        <p className="text-[0.82rem] text-[var(--ink-dim)]">
          The main story chain moves you region to region and unlocks new territory. Side contracts, hunting bounties and
          repeatable charters keep the gold and shards flowing.
        </p>
        {msg && <p className="panel-inset mt-3 px-3 py-2 text-[0.8rem] text-[var(--gold-soft)]">{msg}</p>}
      </Panel>

      {list.length === 0 && <Empty>Nothing here. Try another tab, or explore to raise your level and unlock new contracts.</Empty>}

      <div className="grid gap-3 xl:grid-cols-2">
        {list.map((q) => (
          <QuestCard key={q.id} q={q} state={state} tab={tab} setMsg={setMsg} />
        ))}
      </div>
    </div>
  );
}

function QuestCard({ q, state, tab, setMsg }: { q: QuestDef; state: GameState; tab: string; setMsg: (s: string) => void }) {
  const qs = state.quests[q.id];
  const npc = NPC_MAP[q.npc];
  const region = REGION_MAP[q.region];
  const complete = qs?.status === "complete";

  return (
    <div className={`panel p-3.5 ${complete ? "panel-gold" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-[1rem] text-[var(--ink)]">{q.title}</h3>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <Chip tone={q.type === "main" ? "gold" : q.repeat ? "good" : "default"}>{q.repeat ?? q.type}</Chip>
            <Chip>Lv {q.levelReq}+</Chip>
            {region && <Chip>{region.name}</Chip>}
            {npc && <Chip>{npc.name}</Chip>}
          </div>
        </div>
        {complete && <Chip tone="gold">Ready</Chip>}
      </div>

      <p className="mt-2 text-[0.8rem] italic leading-snug text-[var(--ink-dim)]">
        &ldquo;{tab === "done" ? q.completion : q.brief}&rdquo;
      </p>

      {qs && qs.status !== "turnedIn" && (
        <div className="mt-3 space-y-1">
          {q.objectives.map((o, i) => {
            const p = qs.progress[i] ?? 0;
            const ok = p >= o.count;
            return (
              <div key={i} className="flex items-center justify-between gap-2 text-[0.78rem]">
                <span className={ok ? "text-[var(--teal)]" : "text-[var(--ink-dim)]"}>{ok ? "☑" : "☐"} {o.label}</span>
                <span className="mono text-[0.72rem] text-[var(--ink-faint)]">{Math.min(p, o.count)} / {o.count}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="gold-rule my-2.5" />
      <div className="flex flex-wrap items-center gap-2 text-[0.72rem] text-[var(--ink-faint)]">
        <span>Rewards:</span>
        {q.rewards.exp > 0 && <Chip tone="gold">{fmt(q.rewards.exp)} EXP</Chip>}
        {q.rewards.gold > 0 && <Chip tone="gold">{fmt(q.rewards.gold)} Gold</Chip>}
        {q.repeat && <Chip tone="gold">Scaled EXP & Gold</Chip>}
        {q.rewards.shards ? <Chip>{q.rewards.shards} Shards</Chip> : null}
        {q.rewards.tokens ? <Chip>{q.rewards.tokens} Seals</Chip> : null}
        {q.rewards.skillPoint ? <Chip tone="good">{q.rewards.skillPoint} Skill Point</Chip> : null}
        {(q.rewards.items ?? []).map((it) => (
          <Chip key={it.id}>{ITEM_MAP[it.id]?.name ?? it.id} ×{it.qty}</Chip>
        ))}
        {q.rewards.unlockRegion && <Chip tone="good">Unlocks {REGION_MAP[q.rewards.unlockRegion]?.name}</Chip>}
      </div>

      <div className="mt-3 flex gap-2">
        {!qs && (
          <button className="btn btn-gold btn-sm" onClick={() => { store.act((s) => acceptQuest(s, q.id)); setMsg(`Accepted: ${q.title}`); }}>
            ACCEPT
          </button>
        )}
        {qs?.status === "turnedIn" && q.repeat && (
          <button className="btn btn-sm" onClick={() => { store.act((s) => acceptQuest(s, q.id)); setMsg(`Re-accepted: ${q.title}`); }}>
            ACCEPT AGAIN
          </button>
        )}
        {complete && (
          <button
            className="btn btn-gold btn-sm"
            onClick={() => { const r = store.act((s) => turnInQuest(s, q.id)); setMsg(r?.message ?? ""); }}
          >
            HAND IN TO {npc?.name.toUpperCase() ?? "NPC"}
          </button>
        )}
      </div>
    </div>
  );
}
