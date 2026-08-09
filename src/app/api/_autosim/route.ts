import { createGame, gainExp, acceptQuest } from "@/game/state";
import { expToLevel, computeStats } from "@/game/formulas";
import { autoHuntStep, autoDescendRift } from "@/game/engine";
import { endCombat } from "@/game/combat";
import type { GameState } from "@/game/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = createGame("AutoSim", "ironsworn");
  state.settings.autoHunt = true;

  // Level up to 21 to unlock auto-hunt.
  while (state.character.level < 21) gainExp(state, expToLevel(state.character.level));
  const hp = computeStats(state).total.hp;
  state.character.hp = hp;
  state.character.mp = computeStats(state).total.mp;

  let wins = 0;
  let deaths = 0;
  let diedAt = -1;
  for (let i = 0; i < 60; i++) {
    if (state.combat?.active) endCombat(state);
    const before = state.stats.monsterKills;
    autoHuntStep(state);
    const after = state.stats.monsterKills;
    if (after > before) wins++;
    if (state.character.hp <= 0) {
      deaths++;
      if (diedAt < 0) diedAt = i;
      // revive for the test loop
      state.character.hp = hp;
    }
    if (!state.settings.autoHunt) break; // death turned it off
  }

  // Amity check
  acceptQuest(state, "q_main_01", true);
  state.quests.q_main_01.status = "complete";
  const beforeAmity = state.amity["npc_arven"] ?? 0;
  const { turnInQuest } = await import("@/game/state");
  turnInQuest(state, "q_main_01");
  const afterAmity = state.amity["npc_arven"] ?? 0;

  // Unique quest gating: q_unique_grave_light requires pending flag
  const { questAvailable } = await import("@/game/state");
  const gated = questAvailable(state, (await import("@/data/quests")).QUEST_MAP["q_unique_grave_light"]);
  state.pendingUniqueQuest = "q_unique_grave_light";
  const ungated = questAvailable(state, (await import("@/data/quests")).QUEST_MAP["q_unique_grave_light"]);

  // Auto-descend check
  const { startRift } = await import("@/game/engine");
  startRift(state, 1);
  state.combat!.autoHunted = true;
  // win the fight quickly
  state.combat!.enemyHp = 1;
  const { playerAct } = await import("@/game/combat");
  playerAct(state, { type: "attack" });
  endCombat(state);
  const descendOk = autoDescendRift(state);
  const fold = state.combat?.rift?.wave;

  return Response.json({
    autoHunt: {
      fightsWon: wins,
      deaths,
      autoHuntOffAfterDeath: !state.settings.autoHunt,
      autoHuntKills: state.stats.autoHuntKillCount,
      level: state.character.level,
    },
    amity: { before: beforeAmity, after: afterAmity, gained: afterAmity - beforeAmity },
    uniqueQuest: { gated, ungated, pending: state.pendingUniqueQuest },
    autoDescend: { ok: descendOk, nextFold: fold },
  });
}
