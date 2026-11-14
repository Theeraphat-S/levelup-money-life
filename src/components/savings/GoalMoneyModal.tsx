import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { ArrowDown, ArrowUp, CheckCircle, Sparkle, X } from "../icons";
import { TactileButton } from "../common/TactileButton";
import { useDialogFocus } from "../../hooks/useDialogFocus";
import { XP_PER_SAVINGS_DEPOSIT } from "../../utils/savingsGoals";
import type { SavingsGoal } from "../../types";

const thb = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const QUICK_DEPOSITS = [500, 1000, 2000, 5000];

interface GoalMoneyModalProps {
  mode: "deposit" | "withdraw";
  /** The goal being paid into or out of; null closes the modal. */
  goal: SavingsGoal | null;
  onClose: () => void;
  onSubmit: (goal: SavingsGoal, amount: number, note: string) => Promise<void> | void;
}

/** Deposit into or withdraw from a savings goal. */
export function GoalMoneyModal({ mode, goal, onClose, onSubmit }: GoalMoneyModalProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [amount, setAmount] = useState<number>(1000);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const isDeposit = mode === "deposit";
  const open = goal !== null;

  useDialogFocus(open, dialogRef);

  // Fresh form for every goal opened.
  useEffect(() => {
    if (!goal) return;
    setAmount(mode === "deposit" ? 1000 : Math.min(1000, goal.currentAmount));
    setNote("");
  }, [goal, mode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, busy, onClose]);

  const invalid = amount <= 0 || (!isDeposit && goal !== null && amount > goal.currentAmount);

  const submit = async () => {
    if (!goal || invalid || busy) return;
    setBusy(true);
    try {
      await onSubmit(goal, amount, note);
    } finally {
      setBusy(false);
    }
  };

  const ring = isDeposit ? "focus:ring-[var(--jade)]/40" : "focus:ring-[var(--amber)]/40";
  const titleId = `goal-${mode}-title`;

  return (
    <AnimatePresence>
      {goal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-md rounded-2xl border border-[var(--color-line)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-diffuse)] overflow-hidden outline-none"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/40 dark:bg-white/10" />
            <div className="flex items-center justify-between pb-3 border-b border-[var(--color-line)]">
              <h3 id={titleId} className="text-base font-bold text-[var(--color-ink)] flex items-center gap-2">
                {isDeposit ? (
                  <ArrowDown size={18} className="text-[var(--jade)]" weight="bold" />
                ) : (
                  <ArrowUp size={18} className="text-[var(--amber)]" weight="bold" />
                )}
                {t(isDeposit ? "savings.depositTitle" : "savings.withdrawTitle", { title: goal.title })}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("common.close")}
                className="rounded-lg p-1 text-[var(--color-ink-soft)] hover:bg-[var(--color-surface-subtle)] active:scale-[0.98] transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor={`${titleId}-amount`} className="text-xs font-semibold text-[var(--color-ink-soft)]">
                    {t("savings.amountLabel")}
                  </label>
                  {!isDeposit && (
                    <span className="font-mono text-xs text-[var(--color-ink-faint)]">
                      {t("savings.maxLabel", { amount: thb.format(goal.currentAmount) })}
                    </span>
                  )}
                </div>
                <input
                  id={`${titleId}-amount`}
                  type="number"
                  min={1}
                  max={isDeposit ? undefined : goal.currentAmount}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    // Without this the same keypress re-clicks the button focus returns to, reopening the modal.
                    e.preventDefault();
                    void submit();
                  }}
                  className={`w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-subtle)] px-3.5 py-2.5 font-mono text-base font-bold text-[var(--color-ink)] focus:outline-hidden focus:ring-2 ${ring}`}
                />
                {isDeposit && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {QUICK_DEPOSITS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setAmount(chip)}
                        className="rounded-lg border border-[var(--color-line)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs text-[var(--color-ink-soft)] hover:bg-[var(--jade-soft)] hover:text-[var(--jade-ink)] active:scale-[0.98] transition"
                      >
                        +฿{thb.format(chip)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor={`${titleId}-note`} className="block text-xs font-semibold text-[var(--color-ink-soft)] mb-1">
                  {t("savings.noteLabel")}
                </label>
                <input
                  id={`${titleId}-note`}
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t(isDeposit ? "savings.notePlaceholderDeposit" : "savings.notePlaceholderWithdraw")}
                  className={`w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-surface-subtle)] px-3.5 py-2 text-xs text-[var(--color-ink)] focus:outline-hidden focus:ring-2 ${ring}`}
                />
              </div>

              {isDeposit && (
                <>
                  <div className="rounded-xl border border-[var(--jade)]/20 bg-[var(--jade-soft)]/30 p-3 text-xs text-[var(--jade-ink)] flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Sparkle size={16} weight="fill" />
                      <span>{t("savings.rewardXpLabel")}</span>
                    </span>
                    <span className="font-mono font-bold">+{XP_PER_SAVINGS_DEPOSIT} XP</span>
                  </div>
                  <div className="text-xs text-[var(--color-ink-faint)] flex items-center gap-1.5">
                    <CheckCircle size={14} className="text-[var(--jade)]" weight="fill" />
                    <span>{t("savings.syncLedger")}</span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <TactileButton
                onClick={onClose}
                className="rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-ink-soft)] hover:bg-[var(--color-surface-subtle)]"
              >
                {t("savings.cancel")}
              </TactileButton>
              <TactileButton
                onClick={() => void submit()}
                disabled={invalid || busy}
                className={
                  isDeposit
                    ? "rounded-xl bg-[#1C5954] px-4 py-2 text-xs font-bold text-[#FEFFFC] shadow-sm hover:brightness-110 dark:bg-[#76AA9D] dark:text-[#071B1A]"
                    : "rounded-xl bg-[var(--amber-ink)] px-4 py-2 text-xs font-bold text-[#FEFFFC] shadow-sm hover:brightness-110"
                }
              >
                {isDeposit ? t("savings.confirmDeposit", { xp: XP_PER_SAVINGS_DEPOSIT }) : t("savings.confirmWithdraw")}
              </TactileButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
