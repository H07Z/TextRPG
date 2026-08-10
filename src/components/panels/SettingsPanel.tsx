"use client";

import { useEffect, useState } from "react";
import { store } from "@/game/store";
import { AUTO_HUNT_LEVEL, AUTO_DESCEND_LEVEL } from "@/game/engine";
import { combatPower } from "@/game/formulas";
import { CLASS_MAP } from "@/data/classes";
import { REGION_MAP } from "@/data/regions";
import { TITLE_MAP } from "@/data/achievements";
import type { GameState } from "@/game/types";
import { Chip, Empty, Panel } from "../ui";

interface RenownRow {
  slotKey: string; characterName: string; classId: string; level: number;
  combatPower: number; bossKills: number; deepestRegion: string; title: string;
}
interface ChronicleRow { id: number; characterName: string; message: string; createdAt: string }

export default function SettingsPanel({ state }: { state: GameState }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState("");
  const [board, setBoard] = useState<RenownRow[]>([]);
  const [feed, setFeed] = useState<ChronicleRow[]>([]);

  useEffect(() => {
    let live = true;
    fetch("/api/renown")
      .then((r) => r.json())
      .then((d) => {
        if (!live) return;
        setBoard(d.board ?? []);
        setFeed(d.feed ?? []);
      })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);

  const setSetting = <K extends keyof GameState["settings"]>(key: K, value: GameState["settings"][K]) => {
    store.act((s) => { s.settings[key] = value; });
  };

  return (
    <div className="space-y-4">
      <Panel title="Settings" gold>
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle label="Reduced motion" hint="Disables animations and transitions." value={state.settings.reduceMotion} onChange={(v) => setSetting("reduceMotion", v)} />
          <Toggle label="Sound cues" hint="Short tones on level up, loot and boss phases." value={state.settings.sound} onChange={(v) => setSetting("sound", v)} />
          <Toggle label="Compact activity log" hint="Shows fewer lines in the bottom log." value={state.settings.compactLog} onChange={(v) => setSetting("compactLog", v)} />
          <Toggle label="Tutorial hints" hint="Shows the next-step guidance card." value={state.settings.showTutorial} onChange={(v) => setSetting("showTutorial", v)} />
          {/* Auto Hunt — locked until level 20 */}
          <button
            className="panel-inset flex items-center justify-between gap-3 p-3 text-left disabled:cursor-not-allowed disabled:opacity-50"
            disabled={state.character.level < AUTO_HUNT_LEVEL}
            onClick={() => {
              store.act((s) => { s.settings.autoHunt = !s.settings.autoHunt; });
              setMsg(store.state?.settings.autoHunt ? "Auto Hunt ON — exploring automatically." : "Auto Hunt OFF.");
            }}
            aria-pressed={state.settings.autoHunt}
          >
            <span>
              <span className="block text-[0.8rem] text-[var(--ink)]">
                Auto Hunt {state.character.level < AUTO_HUNT_LEVEL && <span className="text-[var(--ink-faint)]">🔒</span>}
              </span>
              <span className="block text-[0.68rem] text-[var(--ink-faint)]">
                {state.character.level < AUTO_HUNT_LEVEL
                  ? `Locked — unlocks at level ${AUTO_HUNT_LEVEL} (you are ${state.character.level}).`
                  : "Explores and fights automatically. Stops on death."}
              </span>
            </span>
            <span
              className="relative h-5 w-10 shrink-0 rounded-full transition-colors"
              style={{ background: state.settings.autoHunt ? "linear-gradient(90deg,#b0801f,#e0b45e)" : "rgba(255,255,255,0.1)" }}
            >
              <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" style={{ left: state.settings.autoHunt ? 22 : 2 }} />
            </span>
          </button>

          {/* Auto Descend — locked until level 30 */}
          <button
            className="panel-inset flex items-center justify-between gap-3 p-3 text-left disabled:cursor-not-allowed disabled:opacity-50"
            disabled={state.character.level < AUTO_DESCEND_LEVEL}
            onClick={() => {
              store.act((s) => { s.settings.autoDescend = !s.settings.autoDescend; });
              setMsg(store.state?.settings.autoDescend ? "Auto Descend ON — the Rift continues automatically." : "Auto Descend OFF.");
            }}
            aria-pressed={state.settings.autoDescend}
          >
            <span>
              <span className="block text-[0.8rem] text-[var(--ink)]">
                Auto Descend {state.character.level < AUTO_DESCEND_LEVEL && <span className="text-[var(--ink-faint)]">🔒</span>}
              </span>
              <span className="block text-[0.68rem] text-[var(--ink-faint)]">
                {state.character.level < AUTO_DESCEND_LEVEL
                  ? `Locked — unlocks at level ${AUTO_DESCEND_LEVEL} (you are ${state.character.level}).`
                  : "While auto-hunting, descend the Everdark Rift fold after fold."}
              </span>
            </span>
            <span
              className="relative h-5 w-10 shrink-0 rounded-full transition-colors"
              style={{ background: state.settings.autoDescend ? "linear-gradient(90deg,#1f5fb8,#49a7f5)" : "rgba(255,255,255,0.1)" }}
            >
              <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" style={{ left: state.settings.autoDescend ? 22 : 2 }} />
            </span>
          </button>
          <div className="panel-inset p-3">
            <div className="text-[0.8rem] text-[var(--ink)]">Combat speed</div>
            <div className="mt-2 flex gap-1">
              {(["slow", "normal", "fast"] as const).map((sp) => (
                <button key={sp} className={`btn btn-sm flex-1 ${state.settings.combatSpeed === sp ? "btn-gold" : ""}`} onClick={() => setSetting("combatSpeed", sp)}>
                  {sp.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[0.68rem] text-[var(--ink-faint)]">Controls the pacing of combat log reveals.</p>
          </div>
        </div>
      </Panel>

      <Panel title="Save Management">
        <p className="text-[0.82rem] text-[var(--ink-dim)]">
          Your adventure saves automatically to this browser after every action, and syncs a full copy to the world server
          when you press Sync. Slot key: <span className="mono text-[var(--gold-soft)]">{state.slotKey}</span>
        </p>
        {msg && <p className="panel-inset mt-3 px-3 py-2 text-[0.8rem] text-[var(--gold-soft)]">{msg}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn btn-gold" onClick={() => { store.saveNow(); setMsg("Saved locally."); }}>SAVE GAME</button>
          <button
            className="btn"
            onClick={async () => {
              const ok = await store.syncServer(true);
              setMsg(ok ? "Full save uploaded to the world server." : "Server sync failed — local save is intact.");
            }}
          >
            SYNC TO SERVER
          </button>
          <button
            className="btn"
            onClick={async () => {
              const ok = await store.loadFromServer(state.slotKey);
              setMsg(ok ? "Loaded the server copy." : "No server copy found for this slot.");
            }}
          >
            LOAD FROM SERVER
          </button>
          {!confirmReset ? (
            <button className="btn btn-danger" onClick={() => setConfirmReset(true)}>RESET DATA</button>
          ) : (
            <>
              <button className="btn btn-danger" onClick={() => { store.deleteSave(); }}>CONFIRM DELETE — THIS CANNOT BE UNDONE</button>
              <button className="btn" onClick={() => setConfirmReset(false)}>CANCEL</button>
            </>
          )}
        </div>
      </Panel>

      <Panel title="Hall of Renown" right={<Chip tone="gold">Your power: {combatPower(state).toLocaleString()}</Chip>}>
        {board.length === 0 ? (
          <Empty>No adventurers have synced to the world server yet. Press SYNC TO SERVER to claim a place.</Empty>
        ) : (
          <div className="space-y-1.5">
            {board.map((row, i) => (
              <div key={row.slotKey} className={`slot-card flex flex-wrap items-center gap-3 px-3 py-2 ${row.slotKey === state.slotKey ? "panel-gold" : ""}`}>
                <span className="mono w-6 text-[0.8rem] text-[var(--gold-soft)]">{i + 1}</span>
                <span className="flex-1">
                  <span className="block text-[0.88rem] text-[var(--ink)]">{row.characterName}</span>
                  <span className="block text-[0.66rem] uppercase tracking-wider text-[var(--ink-faint)]">
                    {TITLE_MAP[row.title]?.name ?? "Wanderer"} · Lv {row.level} {CLASS_MAP[row.classId]?.name ?? row.classId} · {REGION_MAP[row.deepestRegion]?.name ?? "the Verge"}
                  </span>
                </span>
                <span className="mono text-[0.85rem] text-[var(--gold-soft)]">{row.combatPower.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {feed.length > 0 && (
        <Panel title="World Chronicle">
          <div className="space-y-1">
            {feed.map((f) => (
              <div key={f.id} className="text-[0.78rem] text-[var(--ink-dim)]">
                <span className="mono text-[var(--ink-faint)]">{new Date(f.createdAt).toLocaleDateString()} </span>
                {f.message}
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

function Toggle({ label, hint, value, onChange }: { label: string; hint: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className="panel-inset flex items-center justify-between gap-3 p-3 text-left" onClick={() => onChange(!value)} aria-pressed={value}>
      <span>
        <span className="block text-[0.8rem] text-[var(--ink)]">{label}</span>
        <span className="block text-[0.68rem] text-[var(--ink-faint)]">{hint}</span>
      </span>
      <span
        className="relative h-5 w-10 rounded-full transition-colors"
        style={{ background: value ? "linear-gradient(90deg,#b0801f,#e0b45e)" : "rgba(255,255,255,0.1)" }}
      >
        <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" style={{ left: value ? 22 : 2 }} />
      </span>
    </button>
  );
}
