import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { AppLogoIcon } from "./AppLogo";
import { DURATION, easeOut } from "../constants/motion";

type StartupScreenProps =
  | { status: "loading" }
  | { status: "failed"; error: string; onRetry: () => void };

/**
 * Shown before the app has data. Loading and failure share one layout, so a failed open
 * reads as the same line stopping and turning rose rather than a new screen jumping in.
 */
export function StartupScreen(props: StartupScreenProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const failed = props.status === "failed";

  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[var(--color-base)] px-6 py-10">
      <div className="w-full max-w-[26rem]" aria-busy={!failed}>
        <AppLogoIcon size={44} />

        <div className="relative mt-6 h-[3px] w-24 overflow-hidden rounded-full bg-[var(--color-line)]">
          {failed ? (
            <motion.span
              key="failed"
              className="absolute inset-0 origin-left rounded-full bg-[var(--color-rose)]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={easeOut(DURATION.overlay)}
            />
          ) : (
            <motion.span
              key="loading"
              className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-[var(--color-jade)]"
              initial={{ x: "-100%" }}
              animate={reduceMotion ? { x: "50%" } : { x: ["-100%", "200%"] }}
              transition={reduceMotion ? { duration: 0 } : { duration: 1.4, ease: "easeInOut", repeat: Infinity }}
            />
          )}
        </div>

        {props.status === "loading" ? (
          <p role="status" className="mt-5 text-sm text-[var(--color-ink-soft)]">
            {t("app.loading")}
          </p>
        ) : (
          <div role="alert" className="mt-5">
            <h1 className="text-lg font-semibold tracking-tight text-[var(--color-ink)]">
              {t("app.loadFailedTitle")}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">
              {t("app.loadFailed")}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-soft)]">
              {t("app.loadFailedHint")}
            </p>

            <button
              type="button"
              onClick={props.onRetry}
              autoFocus
              className="mt-6 inline-flex items-center rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-contrast)] shadow-sm transition hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:shadow-[var(--ring-accent)]"
            >
              {t("app.retry")}
            </button>

            {props.error && (
              <details className="mt-6 text-xs text-[var(--color-ink-faint)]">
                <summary className="cursor-pointer select-none rounded hover:text-[var(--color-ink-soft)] focus-visible:outline-none focus-visible:shadow-[var(--ring-accent)]">
                  {t("app.errorDetails")}
                </summary>
                <p className="mt-2 break-words rounded-lg bg-[var(--color-surface-subtle)] px-3 py-2 font-mono text-[var(--color-ink-soft)]">
                  {props.error}
                </p>
              </details>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
