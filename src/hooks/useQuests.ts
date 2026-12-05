import { useState, useCallback } from "react";
import { saveAllQuests } from "../services/db";
import type { Quest } from "../types";
import { rolloverDailyQuests } from "../utils/dailyQuests";
import { getLocalTodayISO } from "../utils/safeToSpend";

export function useQuests() {
  const [quests, setQuestsState] = useState<Quest[]>([]);

  const setQuests = useCallback(
    (value: Quest[] | ((prev: Quest[]) => Quest[])) => {
      setQuestsState((prev) => {
        const next = typeof value === "function" ? value(prev) : value;
        saveAllQuests(next).catch(console.error);
        return next;
      });
    },
    []
  );

  const toggleQuest = useCallback(
    (id: string, onAwardXp?: (xp: number) => void) => {
      setQuests((prev) =>
        prev.map((q) => {
          if (q.id === id) {
            const nextDone = !q.done;
            if (nextDone && onAwardXp) {
              onAwardXp(q.xp);
            }
            return { ...q, done: nextDone };
          }
          return q;
        })
      );
    },
    [setQuests]
  );

  const autoCompleteLoggingQuest = useCallback(
    (onAwardXp?: (xp: number) => void) => {
      setQuests((prev) =>
        prev.map((q) => {
          if (q.id === "q1" && !q.done) {
            if (onAwardXp) {
              onAwardXp(q.xp);
            }
            return { ...q, done: true };
          }
          return q;
        })
      );
    },
    [setQuests]
  );

  const initQuests = useCallback((initialQuests: Quest[], today: string = getLocalTodayISO()) => {
    const rolled = rolloverDailyQuests(initialQuests, today);
    if (rolled !== initialQuests) saveAllQuests(rolled).catch(console.error);
    setQuestsState(rolled);
  }, []);

  /** Call when the date may have changed (e.g. app left open past midnight). */
  const startNewDay = useCallback((today: string = getLocalTodayISO()) => {
    setQuestsState((prev) => {
      const rolled = rolloverDailyQuests(prev, today);
      if (rolled !== prev) saveAllQuests(rolled).catch(console.error);
      return rolled;
    });
  }, []);

  return {
    quests,
    setQuests,
    setQuestsState,
    toggleQuest,
    autoCompleteLoggingQuest,
    initQuests,
    startNewDay,
  };
}
