import type { Quest } from "../types";

/** Quests without a category are stored as "daily" (see db.saveAllQuests). */
export function isDailyQuest(quest: Quest): boolean {
  return !quest.category || quest.category === "daily";
}

/**
 * Starts a new day for daily quests: any daily quest dated before `today` is
 * un-ticked and re-dated. Habit and milestone quests are left alone.
 * Returns the same array when nothing changed so callers can skip a save.
 */
export function rolloverDailyQuests(quests: Quest[], today: string): Quest[] {
  let changed = false;
  const next = quests.map((q) => {
    if (!isDailyQuest(q) || q.date >= today) return q;
    changed = true;
    return { ...q, date: today, done: false };
  });
  return changed ? next : quests;
}
