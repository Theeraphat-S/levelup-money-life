import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { SPRING, DURATION, easeOut } from "../constants/motion";
import {
  CaretLeft,
  CaretRight,
  Wallet,
  Desktop,
  Flame,
  Moon,
  Plus,
  Receipt,
  Sun,
} from "./icons";
import { useTranslation } from "react-i18next";
import { AppLogo } from "./AppLogo";
import { AnimatedCounter } from "./common/AnimatedCounter";
import { TactileButton } from "./common/TactileButton";
import { ToolsMenu } from "./ToolsMenu";
import type { GamificationState, ThemeMode, ViewTab } from "../types";
import { getLocalTodayISO } from "../utils/dates";

interface HeaderCommandDeckProps {
  gamification: GamificationState;
  activeMonth: string; // "YYYY-MM"
  setActiveMonth: (month: string) => void;
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  onOpenQuickAdd: () => void;
  onOpenScanSlip: () => void;
  onOpenDataManager: () => void;
  onOpenAccounts: () => void;
  onOpenSettings: () => void;
  onOpenCategories: () => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

export const HeaderCommandDeck: React.FC<HeaderCommandDeckProps> = ({
  gamification,
  activeMonth,
  setActiveMonth,
  activeTab,
  setActiveTab,
  onOpenQuickAdd,
  onOpenScanSlip,
  onOpenDataManager,
  onOpenAccounts,
  onOpenSettings,
  onOpenCategories,
  themeMode,
  setThemeMode,
}) => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const currentLang = i18n.language?.startsWith("th") ? "th" : "en";
  const currentMonthISO = getLocalTodayISO().slice(0, 7);

  const prevMonth = () => {
    const [yearStr, monthStr] = activeMonth.split("-");
    let y = parseInt(yearStr, 10);
    let m = parseInt(monthStr, 10) - 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    setActiveMonth(`${y}-${String(m).padStart(2, "0")}`);
  };

  const nextMonth = () => {
    const [yearStr, monthStr] = activeMonth.split("-");
    let y = parseInt(yearStr, 10);
    let m = parseInt(monthStr, 10) + 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    setActiveMonth(`${y}-${String(m).padStart(2, "0")}`);
  };

  // Format Month Year nicely for display
  const monthDate = new Date(`${activeMonth}-01T00:00:00`);
  const formattedMonth = monthDate.toLocaleDateString(currentLang === "th" ? "th-TH" : "en-US", {
    month: "long",
    year: "numeric",
  });

  const levelProgressPct = Math.min(
    100,
    Math.round((gamification.currentLevelXp / Math.max(1, gamification.xpForNextLevel)) * 100)
  );

  const tabs: { id: ViewTab; label: string }[] = [
    { id: "dashboard", label: t("tabs.dashboard") },
    { id: "ledger", label: t("tabs.ledger") },
    { id: "budget", label: t("tabs.budget") },
    { id: "savings", label: t("tabs.savings") },
    { id: "analytics", label: t("tabs.analytics") },
    { id: "quests", label: t("tabs.quests") },
  ];

  const themeOptions: { mode: ThemeMode; icon: React.ReactNode; label: string }[] = [
    { mode: "light", icon: <Sun size={15} weight="bold" />, label: t("theme.light") },
    { mode: "dark", icon: <Moon size={15} weight="bold" />, label: t("theme.dark") },
    { mode: "system", icon: <Desktop size={15} weight="bold" />, label: t("theme.system") },
  ];

  return (
    <header className="mb-8">
      {/* Masthead: printed straight on the page, no card */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between pb-5">
        {/* Left: Branding & Level Gamification Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <AppLogo size="md" variant="full" animated={false} />

          <div className="hidden sm:block h-8 w-px bg-[var(--color-line)]" />

          {/* Gamification Level & Streak Quick Badge */}
          <button
            type="button"
            onClick={() => setActiveTab("quests")}
            className="flex flex-col justify-center gap-1.5 min-w-[210px] text-left cursor-pointer group lg:w-[250px] lg:min-w-[250px]"
            title={t("tabs.quests")}
          >
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[var(--amber-soft)] px-2.5 py-0.5 font-[family-name:var(--font-display)] font-semibold text-[var(--amber-ink)] group-hover:underline">
                  {t("header.levelBadge", { level: gamification.level, rank: t(gamification.titleRankKey) })}
                </span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap px-1 py-0.5 font-semibold text-[var(--amber-ink)]">
                  <Flame size={12} weight="fill" className="text-[var(--amber)]" />
                  {t("header.streakBadge", { days: gamification.streakDays })}
                </span>
              </div>
              <span className="font-mono text-[var(--amber-ink)] font-semibold flex shrink-0 items-center gap-1 whitespace-nowrap">
                <AnimatedCounter
                  value={gamification.currentLevelXp}
                  className="font-bold text-[var(--amber-ink)]"
                  duration={0.3}
                />
                <span className="text-[var(--color-ink-soft)]">/ {gamification.xpForNextLevel} XP</span>
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-line)]">
              <motion.div
                className="h-full w-full origin-left rounded-full bg-[var(--color-amber)]"
                initial={shouldReduceMotion ? { scaleX: levelProgressPct / 100 } : { scaleX: 0 }}
                animate={{ scaleX: levelProgressPct / 100 }}
                transition={shouldReduceMotion ? { duration: 0 } : easeOut(DURATION.focal)}
              />
            </div>
          </button>
        </div>

        {/* Right: Month Selector, Theme Switcher, Quick Actions & Language */}
        <div className="flex flex-wrap items-center justify-end gap-2 sm:self-end xl:self-center">
          {/* Month Switcher */}
          <div className="flex items-center rounded-md border border-[var(--color-line)] bg-[var(--color-surface-subtle)] p-1">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-md p-1.5 text-[var(--color-ink-soft)] transition hover:bg-[var(--color-surface)] hover:text-[var(--color-ink)] active:scale-[0.98] cursor-pointer"
              aria-label={t("header.previousMonth")}
            >
              <CaretLeft size={16} weight="bold" />
            </button>

            <span className="w-[124px] shrink-0 whitespace-nowrap text-center text-xs font-semibold text-[var(--color-ink)] px-2">
              {formattedMonth}
            </span>

            <button
              type="button"
              onClick={nextMonth}
              className="rounded-md p-1.5 text-[var(--color-ink-soft)] transition hover:bg-[var(--color-surface)] hover:text-[var(--color-ink)] active:scale-[0.98] cursor-pointer"
              aria-label={t("header.nextMonth")}
            >
              <CaretRight size={16} weight="bold" />
            </button>

            {activeMonth !== currentMonthISO && (
              <button
                type="button"
                onClick={() => setActiveMonth(currentMonthISO)}
                className="ml-1 rounded-md bg-[var(--color-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--primary-ink)] border border-[var(--color-line)] hover:bg-[var(--primary-soft)] active:scale-[0.98] cursor-pointer"
              >
                {t("header.currentMonth")}
              </button>
            )}
          </div>

          {/* Theme Switcher Segmented Pill */}
          <div
            className="inline-flex items-center rounded-md border border-[var(--color-line)] bg-[var(--color-surface-subtle)] p-0.5"
            role="radiogroup"
            aria-label={t("theme.title")}
          >
            {themeOptions.map((opt) => {
              const isSelected = themeMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => setThemeMode(opt.mode)}
                  title={`${t("theme.title")}: ${opt.label}`}
                  aria-label={`${t("theme.title")}: ${opt.label}`}
                  aria-checked={isSelected}
                  role="radio"
                  className={`relative flex items-center justify-center rounded-md p-1.5 text-xs transition-colors duration-200 cursor-pointer ${
                    isSelected
                      ? "text-[var(--color-ink)] font-bold"
                      : "text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="themePillIndicator"
                      className="absolute inset-0 rounded-md bg-[var(--color-surface)] border border-[var(--color-line)]"
                      transition={SPRING.state}
                    />
                  )}
                  <span className="relative z-10">{opt.icon}</span>
                </button>
              );
            })}
          </div>

          {/* Language Switcher */}
          <div className="inline-flex rounded-md border border-[var(--color-line)] bg-[var(--color-surface-subtle)] p-0.5">
            {(["en", "th"] as const).map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => i18n.changeLanguage(lng)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition active:scale-[0.98] cursor-pointer ${
                  currentLang === lng
                    ? "bg-[var(--color-primary)] text-[var(--color-primary-contrast)]"
                    : "text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
                }`}
              >
                {t(`lang.${lng}`)}
              </button>
            ))}
          </div>

          <ToolsMenu
            onOpenTax={() => setActiveTab("tax")}
            onOpenCategories={onOpenCategories}
            onOpenDataManager={onOpenDataManager}
            onOpenSettings={onOpenSettings}
          />

          {/* Accounts Trigger */}
          <TactileButton
            type="button"
            onClick={onOpenAccounts}
            title={t("accounts.title")}
            aria-label={t("accounts.title")}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-line)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface)]"
          >
            <Wallet size={15} weight="duotone" />
            <span className="hidden 2xl:inline whitespace-nowrap">{t("accounts.open")}</span>
          </TactileButton>

          {/* Scan Slip Button */}
          <TactileButton
            type="button"
            onClick={onOpenScanSlip}
            title={t("header.scanSlipTip")}
            aria-label={t("header.scanSlip")}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--primary)]/30 bg-[var(--primary-soft)] px-3 py-2 text-xs font-semibold text-[var(--primary-ink)] transition hover:opacity-90"
          >
            <Receipt size={15} weight="duotone" className="text-[var(--primary)]" />
            <span className="hidden 2xl:inline whitespace-nowrap">{t("header.scanSlip")}</span>
            <span className="hidden 2xl:inline-flex items-center whitespace-nowrap text-xs font-semibold text-[var(--amber-ink)]">
              +25 XP
            </span>
          </TactileButton>

          {/* Quick Add: the one primary action in the masthead */}
          <TactileButton
            type="button"
            onClick={onOpenQuickAdd}
            title={t("header.quickAdd")}
            aria-label={t("header.quickAdd")}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] text-[var(--color-primary-contrast)] px-3.5 py-2 text-xs font-semibold transition hover:opacity-90"
          >
            <Plus size={15} weight="bold" />
            <span className="hidden 2xl:inline whitespace-nowrap">{t("header.quickAdd")}</span>
          </TactileButton>
        </div>
      </div>

      {/* Section index: tabs printed along one ruled line, the open one underlined in stamp ink */}
      <nav className="flex gap-6 overflow-x-auto overflow-y-hidden border-b-[1.5px] border-[var(--color-ink)] no-scrollbar" aria-label={t("tabs.navigation")}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative -mb-[1.5px] shrink-0 whitespace-nowrap border-b-[3px] pb-2.5 pt-1 font-[family-name:var(--font-display)] text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "border-[var(--color-primary)] text-[var(--color-ink)]"
                  : "border-transparent text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
        {activeTab === "tax" && (
          <span
            aria-current="page"
            className="relative -mb-[1.5px] shrink-0 whitespace-nowrap border-b-[3px] border-[var(--color-primary)] pb-2.5 pt-1 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--color-ink)]"
          >
            {t("tools.tax")}
          </span>
        )}
      </nav>
    </header>
  );
};
