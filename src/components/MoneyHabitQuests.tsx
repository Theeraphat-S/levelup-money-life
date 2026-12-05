import React from "react";
import { CheckCircle, Circle, Scales, Target } from "./icons";
import { LordIcon } from "./common/LordIcon";
import { useTranslation } from "react-i18next";
import { useCategories } from "../hooks/useCategories";
import type { Account, Transaction } from "../types";
import {
  MONTH_LIMITS_XP,
  WEEKLY_CHECK_XP,
  monthWithinLimitsStatus,
  weeklyBalanceCheckStatus,
} from "../utils/systemQuests";
import { getLocalTodayISO, getDaysInMonth } from "../utils/safeToSpend";

interface MoneyHabitQuestsProps {
  accounts: Account[];
  transactions: Transaction[];
  compact?: boolean;
}

/** Quests checked against real data: they complete themselves and cannot be ticked by hand. */
export const MoneyHabitQuests: React.FC<MoneyHabitQuestsProps> = ({ accounts, transactions, compact }) => {
  const { t } = useTranslation();
  const categories = useCategories();
  const today = getLocalTodayISO();
  const month = today.slice(0, 7);
  const weekly = weeklyBalanceCheckStatus(accounts, today);
  const limits = monthWithinLimitsStatus(categories.list, transactions, month);
  const [year, monthNumber] = month.split("-").map(Number);
  const daysLeft = getDaysInMonth(year, monthNumber) - Number(today.slice(8)) + 1;

  const rows = [
    {
      id: "weekly",
      icon: <Scales size={18} weight="duotone" />,
      title: t("quests.system.weeklyTitle"),
      status: weekly.done ? t("quests.system.weeklyDone") : t("quests.system.weeklyTodo"),
      done: weekly.done,
      xp: WEEKLY_CHECK_XP,
      tone: weekly.done ? "jade" : "neutral",
    },
    {
      id: "limits",
      icon: <Target size={18} weight="duotone" />,
      title: t("quests.system.limitsTitle"),
      status: !limits.hasLimits
        ? t("quests.system.limitsNone")
        : limits.overCount > 0
          ? t("quests.system.limitsOver", { count: limits.overCount })
          : t("quests.system.limitsOnTrack", { days: daysLeft }),
      done: false, // Judged when the month ends; the reward arrives at the start of next month
      xp: MONTH_LIMITS_XP,
      tone: !limits.hasLimits ? "neutral" : limits.overCount > 0 ? "rose" : "jade",
    },
  ] as const;

  const toneClass = { jade: "text-[var(--jade-ink)]", rose: "text-[var(--rose-ink)]", neutral: "text-[var(--color-ink-soft)]" };

  return (
    <section aria-label={t("quests.system.title")}>
      {!compact && (
        <div className="mb-2">
          <h4 className="text-xs font-bold text-[var(--color-ink)]">{t("quests.system.title")}</h4>
          <p className="text-xs text-[var(--color-ink-soft)]">{t("quests.system.subtitle")}</p>
        </div>
      )}
      {/* Rules sit between the quest rows only, never around the heading */}
      <div className="divide-y divide-dashed divide-[var(--color-line)] border-t border-dashed border-[var(--color-line)]">
      {rows.map((row) => (
        <div
          key={row.id}
          className="flex items-center justify-between gap-3 py-2.5"
        >
          <div className="flex min-w-0 items-center gap-3">
            {row.done
              ? <span className="shrink-0 text-[var(--jade)]" role="img" aria-label={t("quests.system.completed")}><LordIcon name="medal" size={28} fallback={<CheckCircle size={20} weight="fill" />} /></span>
              : <Circle size={20} weight="duotone" className="shrink-0 text-[var(--color-ink-soft)]" aria-hidden />}
            <span className="shrink-0 text-[var(--primary)]" aria-hidden>{row.icon}</span>
            <div className="min-w-0">
              <span className="block text-sm font-medium text-[var(--color-ink)]">{row.title}</span>
              <span className={`block text-xs ${toneClass[row.tone]}`}>{row.status}</span>
            </div>
          </div>
          <span className="shrink-0 font-mono text-xs font-semibold text-[var(--amber-ink)]">+{row.xp} XP</span>
        </div>
      ))}
      </div>
    </section>
  );
};
