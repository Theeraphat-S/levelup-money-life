import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Check, CheckCircle, Plus, Trash, Warning, WarningCircle } from "../icons";
import type { SlipQueueItem } from "../SlipScanModal";

interface SlipQueueStripProps {
  queue: SlipQueueItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onRemove: (index: number) => void;
  onAddFiles: (files: File[]) => void;
}

/** Thumbnail row of queued slips with per-slip status and an "add more" button. */
export function SlipQueueStrip({ queue, activeIndex, onSelect, onRemove, onAddFiles }: SlipQueueStripProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-center gap-2 overflow-x-auto border-b border-[var(--color-line)] bg-[var(--color-surface-subtle)]/40 px-5 sm:px-6 py-2.5 shrink-0 no-scrollbar">
      <span className="text-xs font-bold text-[var(--color-ink-soft)] shrink-0 mr-1">{t("slipScanner.queueTitle")}:</span>

      {queue.map((item, idx) => {
        const isCurrent = idx === activeIndex;
        return (
          <div
            key={item.id}
            onClick={() => onSelect(idx)}
            className={`group relative flex items-center gap-2 rounded-md border p-1.5 transition-all cursor-pointer shrink-0 ${
              isCurrent
                ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                : "border-[var(--color-line)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-subtle)]"
            }`}
          >
            <div className="h-9 w-7 rounded-md overflow-hidden bg-[#10162B]/10 shrink-0 flex items-center justify-center">
              <img src={item.previewUrl} alt="" className="h-full w-full object-cover" />
            </div>

            <div className="text-left pr-1 min-w-[75px] max-w-[130px]">
              <p className="text-xs font-bold text-[var(--color-ink)] truncate">
                {item.amountStr ? `฿${item.amountStr}` : t("slipScanner.slipNumber", { n: idx + 1 })}
              </p>
              <div className="flex items-center gap-1">
                {item.status === "analyzing" && (
                  <span className="text-xs text-[var(--amber-ink)] font-mono animate-pulse">{item.progress}%</span>
                )}
                {item.status === "ready" && !item.hasDetectedDate && (
                  <span className="text-xs text-[var(--amber-ink)] font-semibold flex items-center gap-0.5" title={t("slipScanner.dateNotDetected")}>
                    <Warning size={10} weight="fill" /> {t("slipScanner.dateWarningBadge")}
                  </span>
                )}
                {item.status === "ready" && item.hasDetectedDate && (
                  <span className="text-xs text-[var(--jade-ink)] font-semibold flex items-center gap-0.5">
                    <Check size={10} weight="bold" /> {t("slipScanner.statusReady")}
                  </span>
                )}
                {item.status === "saved" && (
                  <span className="text-xs text-[var(--jade)] font-semibold flex items-center gap-0.5">
                    <CheckCircle size={11} weight="fill" /> {t("slipScanner.statusSaved")}
                  </span>
                )}
                {item.status === "error" && (
                  <span className="text-xs text-[var(--rose-ink)] font-semibold flex items-center gap-0.5">
                    <WarningCircle size={11} weight="bold" /> {t("slipScanner.statusReview")}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(idx);
              }}
              title={t("slipScanner.removeSlip")}
              aria-label={t("slipScanner.removeSlip")}
              className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 rounded-md p-1 text-[var(--color-ink-soft)] hover:bg-rose-500/10 hover:text-rose-500 transition"
            >
              <Trash size={12} />
            </button>
          </div>
        );
      })}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          if (e.target.files?.length) onAddFiles(Array.from(e.target.files));
          e.target.value = "";
        }}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1 rounded-md border border-dashed border-[var(--color-line)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-ink-soft)] hover:border-[var(--primary)] hover:text-[var(--primary-ink)] transition shrink-0"
      >
        <Plus size={14} weight="bold" />
        <span>{t("slipScanner.addMore")}</span>
      </button>
    </div>
  );
}
