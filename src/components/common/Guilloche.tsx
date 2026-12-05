import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT_EXPO } from "../../constants/motion";

// Interleaved sine bands like the engraving on a banknote. Computed once: the pattern never changes.
const WIDTH = 600;
const HEIGHT = 160;
const PATHS = Array.from({ length: 16 }, (_, k) => {
  let d = "";
  for (let x = 0; x <= WIDTH; x += 5) {
    const y = HEIGHT / 2 + Math.sin(x / 36 + k * 0.42) * (24 + k * 2.1) * Math.cos(x / 160 + k * 0.18);
    d += `${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`;
  }
  return d;
});

// The draw-in is the app's one entrance moment: play it the first time, not on every return to the tab.
let hasDrawn = false;

/** Decorative banknote engraving; the page's one signature mark, drawn in once per app session. */
export function Guilloche({ className = "" }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  // Read the flag once per mount and set it after commit, so StrictMode's double render still animates
  const [firstTime] = useState(() => !hasDrawn);
  useEffect(() => {
    hasDrawn = true;
  }, []);
  const animateIn = firstTime && !reduceMotion;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      {PATHS.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          fill="none"
          stroke="var(--guilloche)"
          strokeWidth={0.7}
          vectorEffect="non-scaling-stroke"
          initial={animateIn ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: DURATION.focal * 2, ease: EASE_OUT_EXPO, delay: i * 0.02 }}
        />
      ))}
    </svg>
  );
}
