import React from "react";
import { motion } from "motion/react";
import { SPRING } from "../constants/motion";
import { useTranslation } from "react-i18next";

export interface AppLogoProps {
  variant?: "icon" | "full" | "monogram";
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  animated?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { icon: 28, textClass: "text-lg", subClass: "text-xs" },
  md: { icon: 40, textClass: "text-xl sm:text-2xl", subClass: "text-xs" },
  lg: { icon: 52, textClass: "text-3xl", subClass: "text-sm" },
  xl: { icon: 68, textClass: "text-4xl", subClass: "text-base" },
};

export const AppLogoIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = "",
}) => {
  const { t } = useTranslation();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label={t("app.logoLabel")}
    >
      {/* A bank stamp: double ring of stamp ink, three rising steps for "level up", a gold mark on top */}
      <circle cx="50" cy="50" r="46" fill="var(--color-primary)" />
      <circle cx="50" cy="50" r="39" fill="none" stroke="var(--color-primary-contrast)" strokeWidth="1.5" strokeDasharray="2.2 2.8" opacity="0.7" />
      <rect x="27" y="56" width="12" height="14" rx="1.5" fill="var(--color-primary-contrast)" />
      <rect x="44" y="45" width="12" height="25" rx="1.5" fill="var(--color-primary-contrast)" />
      <rect x="61" y="34" width="12" height="36" rx="1.5" fill="var(--color-primary-contrast)" />
      <circle cx="67" cy="24" r="4.5" fill="var(--color-amber)" />
    </svg>
  );
};

export const AppLogo: React.FC<AppLogoProps> = ({
  variant = "full",
  size = "md",
  showText = true,
  animated = true,
  className = "",
}) => {
  const currentSize = sizeMap[size];
  const shouldShowText = variant !== "icon" && showText;

  const logoIcon = (
    <AppLogoIcon size={currentSize.icon} className="transition-transform duration-200" />
  );

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {animated ? (
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          transition={SPRING.press}
          className="cursor-pointer"
        >
          {logoIcon}
        </motion.div>
      ) : (
        logoIcon
      )}

      {shouldShowText && (
        <span className={`whitespace-nowrap font-[family-name:var(--font-display)] leading-none tracking-tight text-[var(--color-ink)] ${currentSize.textClass}`}>
          <span className="font-bold">LevelUp</span> <span className="font-medium text-[var(--color-ink-soft)]">Money Life</span>
        </span>
      )}
    </div>
  );
};
