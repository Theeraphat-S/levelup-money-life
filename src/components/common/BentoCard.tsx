import React from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { DURATION, easeOut } from "../../constants/motion";

interface BentoCardProps extends HTMLMotionProps<"section"> {
  children: React.ReactNode;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  noPadding?: boolean;
}

/** A printed slip on the passbook page: flat paper, one ruled line, no lift or glow. */
export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  className = "",
  header,
  footer,
  noPadding = false,
  ...motionProps
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : easeOut(DURATION.state)}
      className={`relative overflow-hidden rounded-md border border-[var(--color-line)] bg-[var(--color-surface)] ${className}`}
      {...motionProps}
    >
      {header && (
        <div className="border-b border-[var(--color-line)] px-5 py-3 sm:px-6">
          {header}
        </div>
      )}

      <div className={noPadding ? "" : "p-5 sm:p-6"}>{children}</div>

      {footer && (
        <div className="border-t border-dashed border-[var(--color-line)] px-5 py-3 sm:px-6">
          {footer}
        </div>
      )}
    </motion.section>
  );
};
