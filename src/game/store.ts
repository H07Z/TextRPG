"use client";

import { useSyncExternalStore } from "react";
import { createGame, notificationQueue, SAVE_VERSION, clampVitals, evaluateAchievements } from "./state";
import { CLASS_DEFAULT_APPEARANCE } from "@/data/appearance";
import { combatPower, computeStats } from "./formulas";
import { computeIdle, type IdleReport } from "./engine";
import type { Appearance, Attributes, ClassId, GameState, NotificationItem } from "./types";

const LS_KEY = "texting-now:save:v3";
const LS_SETTINGS = "texting-now:settings";

/**
 * Static builds ship without API routes, so skip the network entirely rather
 * than firing requests that can only 404. Gameplay is unaffected either way.
 */
export const CLOUD_ENABLED = process.env.NEXT_PUBLIC_BUILD_TARGET !== "static";

type Listener = () => void;

class GameStore {
  state: GameState | null = null;
  notifications: NotificationItem[] = [];
  idle: IdleReport | null = null;
  booted = false;
  private listeners = new Set<Listener>();
  private snapshot = { v: 0 };
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private syncTimer: ReturnType<typeof setTimeout> | null = null;

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  getSnapshot = () => this.snapshot;
  getServerSnapshot = () => this.snapshot;

  emit() {
    this.snapshot = { v: this.snapshot.v + 1 };
    this.listeners.forEach((l) => l());
  }

  /** Run a mutation against the live state, then persist + notify. */
  act<T>(fn: (state: GameState) => T): T | undefined {
    if (!this.state) return undefined;
    const result = fn(this.state);
    this.drainNotifications();
    this.queueSave();
    this.emit();
    return result;
  }

  private drainNotifications() {
    while (notificationQueue.length) {
      const n = notificationQueue.shift()!;
      this.notifications = [n, ...this.notifications].slice(0, 6);
      setTimeout(() => {
        this.notifications = this.notifications.filter((x) => x.id !== n.id);
        this.emit();
      }, 6500);
    }
  }

  dismissNotification(id: number) {
    this.notifications = this.notifications.filter((n) => n.id !== id);
    this.emit();
  }

  boot() {
    if (this.booted) return;
    this.booted = true;
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(LS_KEY) : null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as GameState;
        // Saves from any earlier version are migrated forward rather than
        // discarded — nobody loses a character to a schema change.
        if (parsed?.character?.name && parsed.version <= SAVE_VERSION) {
          this.state = parsed;
          if (!this.state.combat?.active) this.state.combat = null;
          if (this.state.lastCombat === undefined) this.state.lastCombat = null;
          if (this.state.amity === undefined) this.state.amity = {};
          if (this.state.amityVisits === undefined) this.state.amityVisits = {};
          if (this.state.pendingUniqueQuest === undefined) this.state.pendingUniqueQuest = null;
          if (this.state.settings.autoHunt === undefined) this.state.settings.autoHunt = false;
          if (this.state.stats.autoHuntKillCount === undefined) this.state.stats.autoHuntKillCount = 0;
          const appRaw = this.state.character.appearance as unknown as Record<string, unknown> | undefined;
          if (!appRaw || !("dress" in (appRaw as object)) || !("face" in (appRaw as object)) || !("weapon" in (appRaw as object))) {
            // Old schema (gender/body/hair/etc). Map outfit->dress if present.
            const old = appRaw as Record<string, string> | undefined;
            const mappedDress = (old?.outfit as Appearance["dress"]) ?? (old?.dress as Appearance["dress"]) ?? CLASS_DEFAULT_APPEARANCE[this.state.character.classId].dress;
            const mappedFace = (old?.face as Appearance["face"]) ?? CLASS_DEFAULT_APPEARANCE[this.state.character.classId].face;
            const mappedWeapon = (old?.weapon as Appearance["weapon"]) ?? CLASS_DEFAULT_APPEARANCE[this.state.character.classId].weapon;
            this.state.character.appearance = { face: mappedFace, dress: mappedDress, weapon: mappedWeapon };
          }
          this.state.version = SAVE_VERSION;
          clampVitals(this.state);
          this.idle = computeIdle(this.state);
          this.state.lastSeen = Date.now();
        }
      } catch {
        /* corrupted save — ignore */
      }
    }
    this.emit();
  }

  newGame(name: string, classId: ClassId, appearance?: Appearance, allocation?: Partial<Attributes>) {
    this.state = createGame(name.trim() || "Nameless", classId, appearance, allocation);
    this.idle = null;
    this.drainNotifications();
    this.saveNow();
    this.emit();
  }

  hasSave(): boolean {
    if (typeof window === "undefined") return false;
    return !!window.localStorage.getItem(LS_KEY);
  }

  deleteSave() {
    if (typeof window !== "undefined") window.localStorage.removeItem(LS_KEY);
    this.state = null;
    this.idle = null;
    this.emit();
  }

  clearIdle() {
    this.idle = null;
    this.emit();
  }

  queueSave() {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.saveNow(), 700);
  }

  saveNow() {
    if (!this.state || typeof window === "undefined") return;
    this.state.lastSeen = Date.now();
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(this.state));
      window.localStorage.setItem(LS_SETTINGS, JSON.stringify(this.state.settings));
    } catch {
      /* quota — ignore */
    }
    this.queueServerSync();
  }

  private queueServerSync() {
    if (!CLOUD_ENABLED) return;
    if (this.syncTimer) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => this.syncServer(), 5000);
  }

  async syncServer(force = false): Promise<boolean> {
    const s = this.state;
    if (!s || typeof window === "undefined" || !CLOUD_ENABLED) return false;
    try {
      const stats = computeStats(s);
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slotKey: s.slotKey,
          characterName: s.character.name,
          classId: s.character.classId,
          level: s.character.level,
          combatPower: combatPower(s, stats.total),
          bossKills: s.stats.bossKills,
          monsterKills: s.stats.monsterKills,
          deepestRegion: s.world.currentRegion,
          title: s.character.titleId ?? "title_novice",
          payload: force ? s : { light: true, level: s.character.level, name: s.character.name },
          full: force,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async loadFromServer(slotKey: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/save?slot=${encodeURIComponent(slotKey)}`);
      if (!res.ok) return false;
      const data = await res.json();
      if (!data?.payload?.character) return false;
      this.state = data.payload as GameState;
      clampVitals(this.state);
      evaluateAchievements(this.state);
      this.saveNow();
      this.emit();
      return true;
    } catch {
      return false;
    }
  }
}

export const store = new GameStore();

export function useGame(): { state: GameState | null; store: GameStore } {
  useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return { state: store.state, store };
}
