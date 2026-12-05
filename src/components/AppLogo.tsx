import React from "react";
import { motion } from "motion/react";
import { SPRING } from "../constants/motion";
import { useTranslation } from "react-i18next";
import logoUrl from "../assets/logo.png";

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
    <img
      src={logoUrl}
      width={size}
      height={size}
      alt={t("app.logoLabel")}
      draggable={false}
      className={`shrink-0 ${className}`}
    />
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
