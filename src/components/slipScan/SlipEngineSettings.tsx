import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import { Check, Lightning } from "../icons";

interface SlipEngineSettingsProps {
  open: boolean;
  /** The saved Gemini key ("" when none). */
  apiKey: string;
  /** Persist a new key; "" removes it. */
  onSave: (key: string) => Promise<void>;
  /** Called shortly after a save so the parent can close the drawer. */
  onDone: () => void;
}

/** Drawer for the optional Gemini key used by the slip scanner. */
export function SlipEngineSettings({ open, apiKey, onSave, onDone }: SlipEngineSettingsProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(apiKey);
  const [savedNotice, setSavedNotice] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Show the stored key whenever the drawer opens or the key loads.
  useEffect(() => {
    if (open) setDraft(apiKey);
  }, [open, apiKey]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const commit = async (key: string) => {
    await onSave(key);
    setDraft(key);
    setSavedNotice(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setSavedNotice(false);
      onDone();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden border-b border-[var(--color-line)] bg-[var(--color-surface-subtle)]/70 px-5 sm:px-6 py-4"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightning size={16} weight="fill" className="text-[var(--amber)]" />
                <span className="text-xs font-bold text-[var(--color-ink)]">{t("slipScanner.geminiKeyLabel")}</span>
              </div>
              <span className="text-xs font-mono text-[var(--color-ink-soft)]">
                {apiKey ? t("slipScanner.keyActive", { prefix: apiKey.slice(0, 6) }) : t("slipScanner.useLocalOnly")}
              </span>
            </div>
            <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">{t("slipScanner.geminiKeyHint")}</p>
            <div className="flex gap-2">
              <input
                type="password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t("slipScanner.geminiKeyPlaceholder")}
                aria-label={t("slipScanner.geminiKeyLabel")}
                className="flex-1 rounded-md border border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
              />
              <button
                type="button"
                onClick={() => void commit(draft.trim())}
                className="rounded-md bg-[var(--color-primary)] text-[var(--color-primary-contrast)] px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-90 active:scale-[0.98]"
              >
                {t("slipScanner.saveKey")}
              </button>
              {apiKey && (
                <button
                  type="button"
                  onClick={() => void commit("")}
                  className="rounded-md border border-[var(--rose)]/30 bg-[var(--rose-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--rose-ink)] hover:opacity-90"
                >
                  {t("slipScanner.removeKey")}
                </button>
              )}
            </div>
            {savedNotice && <p className="flex items-center gap-1 text-xs font-semibold text-[var(--jade-ink)]"><Check size={12} weight="bold" aria-hidden />{t("slipScanner.keySaved")}</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
