import { lazy, Suspense, type ComponentType, useEffect, useState, useMemo, useRef } from "react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { SPRING, DURATION, easeOut } from "./constants/motion";
import { CalendarDots, Sparkle } from "./components/icons";
import { useTranslation } from "react-i18next";

// Components & Modals
import { HeaderCommandDeck } from "./components/HeaderCommandDeck";
import { QuickCommandBar } from "./components/QuickCommandBar";
import { GettingStarted } from "./components/GettingStarted";
import { UndoToast } from "./components/UndoToast";
import { QuickAddModal } from "./components/QuickAddModal";
import { DataManagerModal } from "./components/DataManagerModal";
import { AccountManagerModal } from "./components/AccountManagerModal";
import { CategoryManagerModal } from "./components/CategoryManagerModal";
import { SettingsModal } from "./components/SettingsModal";
import { isDesktopApp, sendDesktopNotification, setCloseToTray, setLaunchAtLogin, setTrayLabels } from "./services/desktop";
import {
  DEFAULT_DESKTOP_SETTINGS,
  reminderDateKey,
  sanitizeDesktopSettings,
  shouldSendReminder,
  type DesktopSettings,
} from "./utils/reminders";
import { CategoriesContext } from "./hooks/useCategories";
import { LevelUpCelebration } from "./components/LevelUpCelebration";

// Views
import { DashboardOverview } from "./components/views/DashboardOverview";

// Domain Hooks
import { useTheme } from "./hooks/useTheme";
import { useToast } from "./hooks/useToast";
import { useGamification } from "./hooks/useGamification";
import { useTransactions } from "./hooks/useTransactions";
import { useBudgetAllocations } from "./hooks/useBudgetAllocations";
import { useQuests } from "./hooks/useQuests";
import { useTaxProfile } from "./hooks/useTaxProfile";
import { useBankSlipListener } from "./hooks/useBankSlipListener";
import { useSavingsGoals } from "./hooks/useSavingsGoals";
import { useAccounts } from "./hooks/useAccounts";

// Services, Constants & Types
import {
  getTransactions,
  saveAllTransactions,
  getAllocations,
  saveAllocations,
  getQuests,
  saveAllQuests,
  getSetting,
  saveSetting,
  getTaxProfile as getSavedTaxProfile,
  saveAllSavingsGoals,
  INITIAL_SAVINGS_GOALS,
} from "./services/db";
import { evaluateAchievements } from "./services/gamification";
import { DEFAULT_PRESETS, getStoredPresets, saveStoredPresets } from "./utils/presetManager";
import {
  SAMPLE_TRANSACTIONS,
  SAMPLE_ALLOCATIONS,
  SAMPLE_QUESTS,
  getInitialDates,
} from "./constants/sampleData";
import type { BackupData } from "./services/exportImport";
import type { Account, RecurringBill, RecurringBillPayment, Transaction, Transfer, ViewTab } from "./types";
import { recordBillPayment } from "./utils/recurringBills";
import { getCardBills } from "./utils/cardBills";
import { dueSystemAwards, type SystemQuestAwards } from "./utils/systemQuests";
import {
  BUILT_IN_CATEGORIES,
  computeCategoryBudgets,
  findCategory,
  isCategoryUsed,
  mergeWithBuiltIns,
  newlyCrossedBudgets,
  type CategoryBudgetStatus,
  type CategoryDef,
} from "./utils/categories";
import { normalizeIconKey } from "./utils/iconKeys";
import { getLocalTodayISO } from "./utils/safeToSpend";
import {
  DEFAULT_ACCOUNT_ID,
  assignMissingAccounts,
  createDefaultAccount,
  ensureAccounts,
  resolveDefaultAccountId,
  restoreAccountSnapshot,
  sanitizeTransfers,
} from "./utils/accounts";

// Heavy screens load on first visit so start-up only parses the dashboard.
const named = <K extends string, M extends Record<K, ComponentType<any>>>(load: () => Promise<M>, key: K) =>
  lazy(() => load().then((m) => ({ default: m[key] })));
const TransactionLedger = named(() => import("./components/views/TransactionLedger"), "TransactionLedger");
const BudgetPlanner = named(() => import("./components/views/BudgetPlanner"), "BudgetPlanner");
const SavingsGoalsView = named(() => import("./components/views/SavingsGoalsView"), "SavingsGoalsView");
const TaxPlannerView = named(() => import("./components/views/TaxPlannerView"), "TaxPlannerView");
const AnalyticsHub = named(() => import("./components/views/AnalyticsHub"), "AnalyticsHub");
const QuestsGrowth = named(() => import("./components/views/QuestsGrowth"), "QuestsGrowth");
const SlipScanModal = named(() => import("./components/SlipScanModal"), "SlipScanModal");

const { today, currentMonthISO } = getInitialDates();

export default function App() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const { themeMode, setThemeMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);

  // Navigation & Modals
  const [activeMonth, setActiveMonth] = useState<string>(currentMonthISO);
  const [activeTab, setActiveTab] = useState<ViewTab>("dashboard");
  const [isQuickAddOpen, setIsQuickAddOpen] = useState<boolean>(false);
  const [quickAddType, setQuickAddType] = useState<"expense" | "income">("expense");
  const [isDataManagerOpen, setIsDataManagerOpen] = useState<boolean>(false);
  const [isAccountsOpen, setIsAccountsOpen] = useState<boolean>(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [desktopSettings, setDesktopSettings] = useState<DesktopSettings>(DEFAULT_DESKTOP_SETTINGS);
  const lastReminderRef = useRef<string | null>(null);
  const systemAwardsRef = useRef<SystemQuestAwards | null>(null);
  const [categories, setCategories] = useState<CategoryDef[]>(BUILT_IN_CATEGORIES);
  const [recurringBills, setRecurringBills] = useState<RecurringBill[]>([]);

  // Domain Hooks
  const { toastNotice, showToast } = useToast();
  const {
    isSlipScanOpen,
    setIsSlipScanOpen,
    slipInitialFiles,
    setSlipInitialFiles,
    openSlipScan,
  } = useBankSlipListener();
  // Mount the scanner (and fetch its chunk) on first open, then keep it for exit animations.
  const [slipScanLoaded, setSlipScanLoaded] = useState(false);
  if (isSlipScanOpen && !slipScanLoaded) setSlipScanLoaded(true);

  const {
    gamification,
    levelUpModal,
    addXp,
    checkAchievements,
    setTotalXp,
    setStreakDays,
    setUnlockedAchievementIds,
    closeLevelUpModal,
    initGamification,
    streakDays,
    unlockedAchievementIds,
  } = useGamification();

  const {
    transactions,
    saveStatus,
    setDefaultAccountId: setTransactionsDefaultAccount,
    retrySave,
    setTransactions,
    setTransactionsState,
    presets,
    setPresets,
    setPresetsState,
    lastLoggedTx,
    setLastLoggedTx,
    logQuickTransaction,
    undoTransaction,
    saveQuickTransaction,
    saveSlipTransaction,
    saveBatchSlipTransactions,
    importTransactions,
    initTransactions,
  } = useTransactions();

  const {
    accounts,
    transfers,
    defaultAccountId,
    initAccounts,
    saveAccount,
    setAccountArchived,
    deleteAccount,
    setDefaultAccountId,
    addTransfer,
    deleteTransfer,
    replaceAll: replaceAllAccounts,
  } = useAccounts();

  // New entries without an explicit account follow the user's default account
  useEffect(() => {
    setTransactionsDefaultAccount(defaultAccountId);
  }, [defaultAccountId, setTransactionsDefaultAccount]);

  const {
    allocations,
    setAllocations,
    setAllocationsState,
    income,
    setIncome,
    setIncomeState,
    initAllocations,
  } = useBudgetAllocations();

  const {
    quests,
    setQuests,
    setQuestsState,
    toggleQuest,
    autoCompleteLoggingQuest,
    initQuests,
    startNewDay,
  } = useQuests();

  const {
    taxProfile,
    setTaxProfile,
    initTaxProfile,
  } = useTaxProfile();

  const {
    goals: savingsGoals,
    isLoading: isSavingsLoading,
    totalSaved,
    totalTarget: savingsTotalTarget,
    overallProgress: savingsOverallProgress,
    activeGoalsCount: savingsActiveCount,
    completedGoalsCount: savingsCompletedCount,
    createGoal: handleCreateSavingsGoal,
    updateGoal: handleUpdateSavingsGoal,
    deleteGoal: handleDeleteSavingsGoal,
    depositToGoal: handleDepositToSavingsGoal,
    withdrawFromGoal: handleWithdrawFromSavingsGoal,
    setAllGoals: setSavingsGoals,
  } = useSavingsGoals({
    onAddTransaction: (tx) => {
      const newTx: Transaction = {
        ...tx,
        id: crypto.randomUUID(),
      };
      setTransactions((prev) => {
        const next = [newTx, ...prev];
        checkAchievements(next, quests, allocations, savingsGoals);
        return next;
      });
    },
    onAwardXp: (amount) => {
      addXp(amount);
    },
  });

  const persistCategories = (next: CategoryDef[]) => {
    const merged = mergeWithBuiltIns(next);
    setCategories(merged);
    void saveSetting("categories", merged);
  };

  const handleSetCategoryLimit = (categoryId: string, limit: number | undefined) => {
    persistCategories(categories.map((c) => {
      if (c.id !== categoryId) return c;
      const { monthlyLimit: _previous, ...rest } = c;
      return limit ? { ...rest, monthlyLimit: limit } : rest;
    }));
  };

  // Balance check: add the adjusting entries and remember when this account was last verified
  const handleApplyBalanceCheck = (account: Account, adjustments: Transaction[]) => {
    if (adjustments.length > 0) setTransactions((prev) => [...adjustments, ...prev]);
    saveAccount({ ...account, lastBalanceCheck: getLocalTodayISO() });
    showToast(adjustments.length > 0 ? t("accounts.checkSaved", { count: adjustments.length }) : t("accounts.checkMatched"));
  };

  const handleDesktopSettings = (next: DesktopSettings) => {
    if (next.closeToTray !== desktopSettings.closeToTray) void setCloseToTray(next.closeToTray).catch(console.error);
    if (next.launchAtLogin !== desktopSettings.launchAtLogin) void setLaunchAtLogin(next.launchAtLogin).catch(console.error);
    setDesktopSettings(next);
    void saveSetting("desktop", next);
  };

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
  }, [loading, t]);

  // Tray menu follows the UI language
  useEffect(() => {
    void setTrayLabels(t("tray.open"), t("tray.quit")).catch(console.error);
  }, [t]); // t changes identity when the language changes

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
  }, [loading, accounts, categories, transactions, addXp, showToast, t]);

  const categoryInUse = (categoryId: string) => isCategoryUsed(categoryId, transactions, [...presets, ...recurringBills]);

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

  // Credit card bills due in the selected month (paid by transfer, outside Safe-to-Spend)
  const cardBills = useMemo(
    () => getCardBills(accounts, activeMonth, getLocalTodayISO(), transactions, transfers),
    [accounts, activeMonth, transactions, transfers]
  );

  // Evaluate Active Achievements
  const { allAchievements } = useMemo(() => {
    return evaluateAchievements(
      transactions,
      quests,
      allocations,
      streakDays,
      unlockedAchievementIds,
      savingsGoals
    );
  }, [transactions, quests, allocations, streakDays, unlockedAchievementIds, savingsGoals]);

  // Sync achievements when savings goals or allocations change
  useEffect(() => {
    if (!loading && savingsGoals.length > 0) {
      checkAchievements(transactions, quests, allocations, savingsGoals);
    }
  }, [savingsGoals, loading, checkAchievements, transactions, quests, allocations]);

  // Initial Load from DB / Storage
  useEffect(() => {
    async function loadData() {
      try {
        let txs = await getTransactions();

        let allocs = await getAllocations();
        if (allocs.length === 0) {
          allocs = SAMPLE_ALLOCATIONS;
          await saveAllocations(allocs);
        }

        let qsts = await getQuests();
        if (qsts.length === 0) {
          qsts = SAMPLE_QUESTS.map(quest => ({ ...quest, done: false }));
          await saveAllQuests(qsts);
        }

        const inc = await getSetting<number>("income", 0);
        const savedTax = await getSavedTaxProfile();
        const savedXp = await getSetting<number>("totalXp", 0);
        const savedStreak = await getSetting<number>("streakDays", 1);
        const savedLastDate = await getSetting<string>("lastActiveDate", today);
        const savedAchievements = await getSetting<string[]>("unlockedAchievements", []);
        const savedPresets = await getStoredPresets();
        const savedRecurringBills = await getSetting<RecurringBill[]>("recurringBills", []);
        const setupComplete = await getSetting<boolean>("setupComplete", false);

        // Accounts migration: seed a default account and move legacy rows into it
        const storedAccounts = await getSetting<Account[]>("accounts", []);
        const loadedAccounts = ensureAccounts(storedAccounts, t("accounts.defaultName"));
        if (JSON.stringify(loadedAccounts) !== JSON.stringify(storedAccounts)) await saveSetting("accounts", loadedAccounts);
        const loadedTransfers = sanitizeTransfers(await getSetting<Transfer[]>("transfers", []));
        const savedDefaultAccount = await getSetting<string>("defaultAccountId", DEFAULT_ACCOUNT_ID);
        const fallbackAccount = resolveDefaultAccountId(loadedAccounts, savedDefaultAccount);
        const migratedTxs = assignMissingAccounts(txs, loadedAccounts, fallbackAccount);
        if (migratedTxs !== txs) {
          txs = migratedTxs;
          await saveAllTransactions(txs).catch((err) => console.error("Account migration failed:", err));
        }
        initAccounts(loadedAccounts, loadedTransfers, savedDefaultAccount);
        const storedCategories = await getSetting<CategoryDef[]>("categories", []);
        const loadedCategories = mergeWithBuiltIns(storedCategories);
        setCategories(loadedCategories);
        // Icons saved as Phosphor names are now keys; write the converted list back once.
        if (Array.isArray(storedCategories) && storedCategories.some((c) => c && normalizeIconKey(c.icon) !== c.icon)) {
          void saveSetting("categories", loadedCategories);
        }
        const savedDesktop = sanitizeDesktopSettings(await getSetting<unknown>("desktop", null));
        setDesktopSettings(savedDesktop);
        lastReminderRef.current = await getSetting<string | null>("lastReminderDate", null);
        systemAwardsRef.current = await getSetting<SystemQuestAwards>("systemQuestAwards", {});
        void setCloseToTray(savedDesktop.closeToTray).catch((err) => console.error("Tray setting failed:", err));
        setShowSetup(!setupComplete && txs.length === 0);

        initTransactions(txs, savedPresets);
        initAllocations(allocs, inc);
        initQuests(qsts);
        initTaxProfile(savedTax);
        initGamification(savedXp, savedStreak, savedLastDate, savedAchievements);
        setRecurringBills(savedRecurringBills);
      } catch (err) {
        console.error("Database initialization failed, fallback loaded:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [initTransactions, initAllocations, initQuests, initTaxProfile, initGamification, initAccounts, t]);

  // Handle Quick Command Bar / Preset Transaction Logging
  const handleLogQuickTransaction = (newTx: Transaction) => {
    return logQuickTransaction(newTx, {
      onAwardXp: addXp,
      onAfterLogged: (tx) => {
        autoCompleteLoggingQuest(addXp);
        checkAchievements([tx, ...transactions], quests, allocations, savingsGoals);
        setShowSetup(false);
        void saveSetting("setupComplete", true);
      },
    });
  };

  // Handle Undo Transaction Revert
  const persistRecurringBills = (nextBills: RecurringBill[]) => {
    setRecurringBills(nextBills);
    void saveSetting("recurringBills", nextBills);
  };

  const handleUndoTransaction = (tx: Transaction) => {
    void undoTransaction(tx, {
      onDeductXp: (amount) => setTotalXp((prev) => Math.max(0, prev - amount)),
      onToast: showToast,
      undoNoticeMessage: t("quickBar.toastUndone", { name: tx.name }),
    }).then(() => {
      const nextBills = recurringBills.map((bill) => ({
        ...bill,
        payments: bill.payments.filter((payment) => payment.transactionId !== tx.id),
      }));
      if (nextBills.some((bill, index) => bill.payments.length !== recurringBills[index].payments.length)) {
        persistRecurringBills(nextBills);
      }
    }).catch(() => {});
  };

  const handleSaveRecurringBills = (nextBills: RecurringBill[]) => {
    persistRecurringBills(nextBills);
  };

  const handlePayRecurringBill = async (bill: RecurringBill, payment: RecurringBillPayment, accountId?: string) => {
    const transaction: Transaction = {
      id: payment.transactionId,
      name: bill.name,
      amount: -Math.abs(payment.amount),
      date: payment.paidOn,
      category: bill.category,
      cleared: true,
      ...(accountId ? { accountId } : {}),
    };
    await saveQuickTransaction(transaction, {
      onAwardXp: addXp,
      onAfterLogged: (tx) => {
        autoCompleteLoggingQuest(addXp);
        checkAchievements([tx, ...transactions], quests, allocations, savingsGoals);
      },
    });
    const nextBills = recurringBills.map((item) => item.id === bill.id ? recordBillPayment(item, payment) : item);
    persistRecurringBills(nextBills);
  };

  // Handle Quick Add Save
  const handleSaveQuickTransaction = (newTx: Transaction) => {
    return saveQuickTransaction(newTx, {
      onAwardXp: addXp,
      onAfterLogged: (tx) => {
        checkAchievements([tx, ...transactions], quests, allocations, savingsGoals);
        setShowSetup(false);
        void saveSetting("setupComplete", true);
      },
    });
  };

  // Handle Slip Scan Save
  const handleSaveSlipTransaction = (newTx: Transaction, xpBonus = 25) => {
    return saveSlipTransaction(newTx, xpBonus, {
      onAwardXp: addXp,
      onAfterLogged: (tx) => {
        autoCompleteLoggingQuest(addXp);
        checkAchievements([tx, ...transactions], quests, allocations, savingsGoals);
        setShowSetup(false);
        void saveSetting("setupComplete", true);
      },
      onToast: (msg) => showToast(msg, 4000),
      toastMessage: t("slipScanner.toastSuccess", { xp: xpBonus }),
    });
  };

  // Handle Batch Slip Save
  const handleSaveBatchSlipTransactions = (newTxs: Transaction[], totalXpBonus: number) => {
    if (!newTxs || newTxs.length === 0) return;

    const monthCounts: Record<string, number> = {};
    newTxs.forEach((tx) => {
      const m = tx.date ? tx.date.slice(0, 7) : "";
      if (m) {
        monthCounts[m] = (monthCounts[m] || 0) + 1;
      }
    });

    const monthKeys = Object.keys(monthCounts);
    let monthSummary = "";
    if (monthKeys.length === 1) {
      monthSummary = ` · ${monthKeys[0]}`;
    } else if (monthKeys.length > 1) {
      monthSummary = ` · (${monthKeys.map((m) => `${m}: ${monthCounts[m]}`).join(", ")})`;
    }

    return saveBatchSlipTransactions(newTxs, totalXpBonus, {
      onAwardXp: addXp,
      onAfterLoggedBatch: (txs) => {
        autoCompleteLoggingQuest(addXp);
        checkAchievements([...txs, ...transactions], quests, allocations, savingsGoals);
        setShowSetup(false);
        void saveSetting("setupComplete", true);
      },
      onToast: (msg) => showToast(msg, 5500),
      toastMessage: `${t("slipScanner.batchToastSuccess", { count: newTxs.length, xp: totalXpBonus })}${monthSummary}`,
    });
  };

  // Restore Complete Backup
  const handleRestoreBackup = (backup: BackupData) => {
    const restored = restoreAccountSnapshot(backup, { accounts, transfers, defaultAccountId }, t("accounts.defaultName"));
    replaceAllAccounts(restored.accounts, restored.transfers);
    setDefaultAccountId(restored.defaultAccountId);
    setTransactions(restored.transactions);
    if (backup.allocations) setAllocations(backup.allocations);
    if (backup.quests) setQuests(backup.quests);
    if (typeof backup.income === "number") setIncome(backup.income);
    if (backup.taxProfile) setTaxProfile(backup.taxProfile);
    if (backup.presets) setPresets(backup.presets);
    if (backup.savingsGoals) setSavingsGoals(backup.savingsGoals);
    if (backup.recurringBills) persistRecurringBills(backup.recurringBills);
    if (backup.categories) persistCategories(backup.categories);
    if (backup.gamification?.totalXp) {
      setTotalXp(backup.gamification.totalXp);
    }
  };

  // Reset to Sample Data
  const handleResetData = async () => {
    await saveAllTransactions(SAMPLE_TRANSACTIONS);
    await saveAllocations(SAMPLE_ALLOCATIONS);
    await saveAllQuests(SAMPLE_QUESTS);
    await saveAllSavingsGoals(INITIAL_SAVINGS_GOALS);
    await saveSetting("recurringBills", []);
    await saveSetting("income", 48000);
    await saveSetting("totalXp", 180);
    await saveSetting("streakDays", 1);
    await saveSetting("unlockedAchievements", ["first_log"]);
    await saveStoredPresets(DEFAULT_PRESETS);
    replaceAllAccounts([createDefaultAccount(t("accounts.defaultName"))], []);
    persistCategories(BUILT_IN_CATEGORIES);

    setTransactionsState(SAMPLE_TRANSACTIONS);
    setAllocationsState(SAMPLE_ALLOCATIONS);
    setQuestsState(SAMPLE_QUESTS);
    setSavingsGoals(INITIAL_SAVINGS_GOALS);
    setRecurringBills([]);
    setIncomeState(48000);
    setTotalXp(180);
    setStreakDays(1);
    setUnlockedAchievementIds(["first_log"]);
    setPresetsState(DEFAULT_PRESETS);
  };

  if (loading) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-[var(--color-base)]">
        <div className="text-center font-mono text-sm text-[var(--color-ink-soft)]">
          {t("app.loading")}
        </div>
      </main>
    );
  }

  const viewMotionProps: HTMLMotionProps<"div"> = {
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: shouldReduceMotion ? { duration: 0 } : easeOut(DURATION.overlay),
  };

  return (
    <MotionConfig reducedMotion="user">
    <CategoriesContext.Provider value={categories}>
    <main className="min-h-[100dvh] px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1400px]">
        {/* Top Header Command Deck */}
        <HeaderCommandDeck
          gamification={gamification}
          activeMonth={activeMonth}
          setActiveMonth={setActiveMonth}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenQuickAdd={() => { setQuickAddType("expense"); setIsQuickAddOpen(true); }}
          onOpenScanSlip={() => openSlipScan([])}
          onOpenDataManager={() => setIsDataManagerOpen(true)}
          onOpenAccounts={() => setIsAccountsOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenCategories={() => setIsCategoriesOpen(true)}
          themeMode={themeMode}
          setThemeMode={setThemeMode}
        />

        {showSetup && <GettingStarted
          income={income}
          onIncome={setIncome}
          onBudget={() => setActiveTab("budget")}
          onFirstTransaction={() => { setQuickAddType("expense"); setIsQuickAddOpen(true); }}
          onDismiss={() => { setShowSetup(false); void saveSetting("setupComplete", true); }}
        />}
        {saveStatus !== "idle" && <div role={saveStatus === "failed" ? "alert" : "status"} className={`mb-4 rounded-xl border px-4 py-3 text-sm ${saveStatus === "failed" ? "border-[var(--rose)] text-[var(--rose-ink)]" : "border-[var(--color-line)] text-[var(--color-ink-soft)]"}`}>
          {t(saveStatus === "failed" ? "ux.saveFailed" : saveStatus === "saving" ? "ux.saving" : "ux.saved")}
          {saveStatus === "failed" && <button type="button" onClick={() => { void retrySave().catch(() => {}); }} className="ml-3 underline font-semibold transition active:scale-[0.98] cursor-pointer">{t("ux.retry")}</button>}
        </div>}

        {/* Quick Command Bar & One-Tap Presets System */}
        {(activeTab === "dashboard" || activeTab === "ledger") && <QuickCommandBar
          transactions={transactions}
          allocations={allocations}
          income={income}
          activeMonth={activeMonth}
          recurringBills={recurringBills}
          savingsGoals={savingsGoals}
          presets={presets}
          setPresets={setPresets}
          onLogTransaction={handleLogQuickTransaction}
          accounts={accounts}
          onConfigureBudget={() => setActiveTab("budget")}
        />}

        {/* Dynamic View Transitions */}
        <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div key="dashboard" {...viewMotionProps}>
              <DashboardOverview
                transactions={transactions}
                allocations={allocations}
                quests={quests}
                income={income}
                activeMonth={activeMonth}
                setActiveTab={setActiveTab}
                onToggleQuest={(id) => toggleQuest(id, addXp)}
                onOpenQuickAdd={() => { setQuickAddType("expense"); setIsQuickAddOpen(true); }}
                onOpenIncome={() => { setQuickAddType("income"); setIsQuickAddOpen(true); }}
                savingsGoals={savingsGoals}
                recurringBills={recurringBills}
                cardBills={cardBills}
                accounts={accounts}
                transfers={transfers}
                onOpenAccounts={() => setIsAccountsOpen(true)}
              />
            </motion.div>
          )}

          {activeTab === "ledger" && (
            <motion.div key="ledger" {...viewMotionProps}>
              <TransactionLedger
                transactions={transactions}
                setTransactions={setTransactions}
                activeMonth={activeMonth}
                onOpenQuickAdd={() => setIsQuickAddOpen(true)}
                accounts={accounts}
                transfers={transfers}
                onDeleteTransfer={deleteTransfer}
              />
            </motion.div>
          )}

          {activeTab === "budget" && (
            <motion.div key="budget" {...viewMotionProps}>
              <BudgetPlanner
                income={income}
                setIncome={setIncome}
                allocations={allocations}
                setAllocations={setAllocations}
                transactions={transactions}
                activeMonth={activeMonth}
                recurringBills={recurringBills}
                onSaveBills={handleSaveRecurringBills}
                onPayBill={handlePayRecurringBill}
                cardBills={cardBills}
                accounts={accounts}
                defaultAccountId={defaultAccountId}
                onPayCard={(transfer) => { addTransfer(transfer); showToast(t("accounts.transferSaved")); }}
                onSetCategoryLimit={handleSetCategoryLimit}
                onManageCategories={() => setIsCategoriesOpen(true)}
              />
            </motion.div>
          )}

          {activeTab === "savings" && (
            <motion.div key="savings" {...viewMotionProps}>
              <SavingsGoalsView
                goals={savingsGoals}
                isLoading={isSavingsLoading}
                totalSaved={totalSaved}
                totalTarget={savingsTotalTarget}
                overallProgress={savingsOverallProgress}
                activeGoalsCount={savingsActiveCount}
                completedGoalsCount={savingsCompletedCount}
                onCreateGoal={handleCreateSavingsGoal}
                onUpdateGoal={handleUpdateSavingsGoal}
                onDeleteGoal={handleDeleteSavingsGoal}
                onDeposit={handleDepositToSavingsGoal}
                onWithdraw={handleWithdrawFromSavingsGoal}
                transactions={transactions}
                activeMonth={activeMonth}
                accounts={accounts}
              />
            </motion.div>
          )}

          {activeTab === "tax" && (
            <motion.div key="tax" {...viewMotionProps}>
              <TaxPlannerView
                taxProfile={taxProfile}
                setTaxProfile={setTaxProfile}
                monthlyIncome={income}
                onAwardXp={(xp) => addXp(xp)}
              />
            </motion.div>
          )}

          {activeTab === "analytics" && (
            <motion.div key="analytics" {...viewMotionProps}>
              <AnalyticsHub
                transactions={transactions}
                activeMonth={activeMonth}
              />
            </motion.div>
          )}

          {activeTab === "quests" && (
            <motion.div key="quests" {...viewMotionProps}>
              <QuestsGrowth
                quests={quests}
                setQuests={setQuests}
                gamification={gamification}
                achievements={allAchievements}
                accounts={accounts}
                transactions={transactions}
                onToggleQuest={(id) => toggleQuest(id, addXp)}
              />
            </motion.div>
          )}
        </AnimatePresence>
        </Suspense>

        {/* Footer */}
        <footer className="mt-10 flex flex-wrap items-center justify-between border-t border-[var(--color-line)] pt-4 text-xs text-[var(--color-ink-soft)]">
          <span className="font-mono">LevelUp Money Life · v{__APP_VERSION__} · Local-First (SQLite)</span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <CalendarDots size={14} /> {today}
          </span>
        </footer>

        {/* Modals */}
        <QuickAddModal
          isOpen={isQuickAddOpen}
          onClose={() => setIsQuickAddOpen(false)}
          onSave={handleSaveQuickTransaction}
          onOpenScanSlip={() => openSlipScan([])}
          defaultDate={today}
          defaultType={quickAddType}
          accounts={accounts}
          defaultAccountId={defaultAccountId}
        />

        {slipScanLoaded && (
          <Suspense fallback={null}>
        <SlipScanModal
          isOpen={isSlipScanOpen}
          onClose={() => {
            setIsSlipScanOpen(false);
            setSlipInitialFiles([]);
          }}
          onSave={handleSaveSlipTransaction}
          onSaveBatch={handleSaveBatchSlipTransactions}
          initialFiles={slipInitialFiles}
          accounts={accounts}
        />
          </Suspense>
        )}

        <DataManagerModal
          isOpen={isDataManagerOpen}
          onClose={() => setIsDataManagerOpen(false)}
          transactions={transactions}
          allocations={allocations}
          quests={quests}
          income={income}
          gamification={gamification}
          taxProfile={taxProfile}
          presets={presets}
          savingsGoals={savingsGoals}
          recurringBills={recurringBills}
          accounts={accounts}
          transfers={transfers}
          defaultAccountId={defaultAccountId}
          categories={categories}
          onRestoreBackup={handleRestoreBackup}
          onImportTransactions={(txs) => { void importTransactions(assignMissingAccounts(txs, accounts, defaultAccountId), { onAwardXp: addXp }).catch(() => {}); }}
          onResetData={handleResetData}
        />

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={desktopSettings}
          onChange={handleDesktopSettings}
          isDesktop={isDesktopApp()}
          onTestNotification={() => sendDesktopNotification(t("reminder.title"), t("reminder.body")).catch(() => false)}
        />

        <CategoryManagerModal
          isOpen={isCategoriesOpen}
          onClose={() => setIsCategoriesOpen(false)}
          onSave={persistCategories}
          isUsed={categoryInUse}
        />

        <AccountManagerModal
          isOpen={isAccountsOpen}
          onClose={() => setIsAccountsOpen(false)}
          accounts={accounts}
          transfers={transfers}
          transactions={transactions}
          defaultAccountId={defaultAccountId}
          onSaveAccount={saveAccount}
          onSetArchived={setAccountArchived}
          onDeleteAccount={deleteAccount}
          onSetDefault={setDefaultAccountId}
          onAddTransfer={(transfer) => { addTransfer(transfer); showToast(t("accounts.transferSaved")); }}
          onDeleteTransfer={deleteTransfer}
          onApplyBalanceCheck={handleApplyBalanceCheck}
        />

        <LevelUpCelebration
          isOpen={levelUpModal.isOpen}
          level={levelUpModal.level}
          rankKey={levelUpModal.rankKey}
          onClose={closeLevelUpModal}
        />

        {/* 5-Second Undo Toast for Quick Logging */}
        <UndoToast
          transaction={lastLoggedTx}
          xpAwarded={15}
          onUndo={handleUndoTransaction}
          onDismiss={() => setLastLoggedTx(null)}
          durationMs={5000}
          onView={(tx) => { setActiveMonth(tx.date.slice(0, 7)); setActiveTab("ledger"); setLastLoggedTx(null); }}
        />

        {/* Global Toast Notification */}
        <AnimatePresence>
          {toastNotice.visible && (
            <motion.aside
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={SPRING.overlay}
              className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-[var(--color-surface)] px-4 py-3 shadow-xl backdrop-blur-md"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                <Sparkle size={16} weight="fill" className="text-emerald-500" />
              </div>
              <span className="text-xs font-semibold text-[var(--color-ink)]">
                {toastNotice.message}
              </span>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </main>
    </CategoriesContext.Provider>
    </MotionConfig>
  );
}
