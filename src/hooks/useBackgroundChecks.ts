import { useEffect, useRef, type MutableRefObject } from "react";
import { useTranslation } from "react-i18next";
import { isDesktopApp, sendDesktopNotification, setTrayLabels } from "../services/desktop";
import { saveSetting } from "../services/db";
import { reminderDateKey, shouldSendReminder, type DesktopSettings } from "../utils/reminders";
import { dueSystemAwards, type SystemQuestAwards } from "../utils/systemQuests";
import {
  computeCategoryBudgets,
  findCategory,
  newlyCrossedBudgets,
  type CategoryBudgetStatus,
  type CategoryDef,
} from "../utils/categories";
import { getLocalTodayISO } from "../utils/dates";
import type { Account, Transaction } from "../types";

interface BackgroundChecksInput {
  /** Nothing runs until stored data has loaded. */
  loading: boolean;
  desktopSettings: DesktopSettings;
  transactions: Transaction[];
  accounts: Account[];
  categories: CategoryDef[];
  /** Date of the last evening reminder; loaded from storage by the app. */
  lastReminderRef: MutableRefObject<string | null>;
  /** Periods already rewarded for system quests; loaded from storage by the app. */
  systemAwardsRef: MutableRefObject<SystemQuestAwards | null>;
  startNewDay: () => void;
  addXp: (xp: number) => void;
  showToast: (message: string, durationMs?: number) => void;
}

/**
 * Everything the app checks on its own while it runs: the evening reminder,
 * tray labels, the daily quest reset, system-quest rewards and category limit alerts.
 */
export function useBackgroundChecks({
  loading,
  desktopSettings,
  transactions,
  accounts,
  categories,
  lastReminderRef,
  systemAwardsRef,
  startNewDay,
  addXp,
  showToast,
}: BackgroundChecksInput) {
  const { t } = useTranslation();

  // Evening reminder: checked every minute while the app runs (including hidden in the tray)
  const reminderStateRef = useRef({ settings: desktopSettings, transactions });
  reminderStateRef.current = { settings: desktopSettings, transactions };
  useEffect(() => {
    if (loading || !isDesktopApp()) return;
    const check = () => {
      const now = new Date();
      const { settings, transactions: current } = reminderStateRef.current;
      if (!shouldSendReminder(now, settings, current, lastReminderRef.current)) return;
      const today = reminderDateKey(now);
      lastReminderRef.current = today;
      void saveSetting("lastReminderDate", today);
      void sendDesktopNotification(t("reminder.title"), t("reminder.body")).catch(console.error);
    };
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [loading, t, lastReminderRef]);

  // Tray menu follows the UI language (t changes identity when the language changes)
  useEffect(() => {
    void setTrayLabels(t("tray.open"), t("tray.quit")).catch(console.error);
  }, [t]);

  // Daily quests restart at local midnight, even when the app stays open overnight
  useEffect(() => {
    if (loading) return;
    const timer = window.setInterval(() => startNewDay(), 60_000);
    return () => window.clearInterval(timer);
  }, [loading, startNewDay]);

  // Data-driven quests: reward a weekly balance check and a month that ended within every limit
  useEffect(() => {
    if (loading || !systemAwardsRef.current) return;
    const { awards, next } = dueSystemAwards(systemAwardsRef.current, accounts, categories, transactions, getLocalTodayISO());
    if (awards.length === 0) return;
    systemAwardsRef.current = next;
    void saveSetting("systemQuestAwards", next);
    awards.forEach((award) => addXp(award.xp));
    showToast(awards.map((award) => t(`quests.system.award.${award.id}`, { xp: award.xp, period: award.period })).join(" · "), 5000);
  }, [loading, accounts, categories, transactions, addXp, showToast, t, systemAwardsRef]);

  // Warn once when a category limit for the current month reaches 80% or 100%
  const budgetStatusRef = useRef<{ month: string; statuses: CategoryBudgetStatus[] } | null>(null);
  useEffect(() => {
    if (loading) return;
    const month = getLocalTodayISO().slice(0, 7);
    const statuses = computeCategoryBudgets(categories, transactions, month);
    const previous = budgetStatusRef.current;
    budgetStatusRef.current = { month, statuses };
    if (!previous || previous.month !== month) return;
    const crossed = newlyCrossedBudgets(previous.statuses, statuses);
    if (crossed.length === 0) return;
    const worst = crossed.find((status) => status.level === "over") ?? crossed[0];
    const def = findCategory(categories, worst.id);
    const name = def.builtIn ? t(`category.${def.id}`) : def.name ?? def.id;
    const limit = worst.limit.toLocaleString();
    showToast(
      worst.level === "over"
        ? t("categories.alertOver", { name, limit })
        : t("categories.alertWarn", { name, limit, percent: Math.round(worst.ratio * 100) }),
      5000
    );
  }, [loading, categories, transactions, t, showToast]);
}
