import React from "react";
import { AnimatedCounter } from "./AnimatedCounter";

interface MetricTileProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  numericValue?: number;
  prefix?: string;
  suffix?: string;
  showSign?: boolean;
  subtext?: string;
  tone?: "jade" | "emerald" | "teal" | "rose" | "indigo" | "amber" | "moss" | "neutral";
  className?: string;
}

const TONE_STYLES = {
  jade: {
    iconBg: "bg-[var(--jade-soft)] text-[var(--jade-ink)] border-[var(--jade)]/25",
    valueText: "text-[var(--jade-ink)]",
  },
  emerald: {
    iconBg: "bg-[var(--jade-soft)] text-[var(--jade-ink)] border-[var(--jade)]/25",
    valueText: "text-[var(--jade-ink)]",
  },
  teal: {
    iconBg: "bg-[var(--primary-soft)] text-[var(--primary-ink)] border-[var(--primary)]/25",
    valueText: "text-[var(--primary-ink)]",
  },
  rose: {
    iconBg: "bg-[var(--rose-soft)] text-[var(--rose-ink)] border-[var(--rose)]/25",
    valueText: "text-[var(--rose-ink)]",
  },
  amber: {
    iconBg: "bg-[var(--amber-soft)] text-[var(--amber-ink)] border-[var(--amber)]/25",
    valueText: "text-[var(--amber-ink)]",
  },
  moss: {
    iconBg: "bg-[var(--moss-soft)] text-[var(--moss-ink)] border-[var(--moss)]/25",
    valueText: "text-[var(--moss-ink)]",
  },
  indigo: {
    iconBg: "bg-[var(--moss-soft)] text-[var(--moss-ink)] border-[var(--moss)]/25",
    valueText: "text-[var(--moss-ink)]",
  },
  neutral: {
    iconBg: "bg-[var(--color-surface-subtle)] text-[var(--color-ink-soft)] border-[var(--color-line)]",
    valueText: "text-[var(--color-ink)]",
  },
};

export const MetricTile: React.FC<MetricTileProps> = ({
  icon,
  label,
  value,
  numericValue,
  prefix,
  suffix,
  showSign,
  subtext,
  tone = "neutral",
  className = "",
}) => {
  const styles = TONE_STYLES[tone];
  // A figure printed on the page: flat, no hover lift
  return (
    <div className={`rounded-md border border-[var(--color-line)] bg-[var(--color-surface)] p-4 sm:p-4.5 ${className}`}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--color-ink-soft)]">
            {label}
          </span>
          <div
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-md border text-sm ${styles.iconBg}`}
          >
            {icon}
          </div>
        </div>

        <div className={`mt-2 font-mono text-xl sm:text-2xl font-bold tracking-tight ${styles.valueText}`}>
          {numericValue !== undefined ? (
            <AnimatedCounter
              value={numericValue}
              prefix={prefix}
              suffix={suffix}
              showSign={showSign}
            />
          ) : (
            value
          )}
        </div>

        {subtext && (
          <div className="mt-1 text-xs font-medium text-[var(--color-ink-faint)]">
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};
