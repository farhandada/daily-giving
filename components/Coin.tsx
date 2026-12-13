"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { useAnimateIn } from "@/lib/motion";

// The app's one picture: a gold coin with a crescent on its face, and the jar
// the coins land in.

type CoinProps = { size: number; label?: string; className?: string; labelSize?: number };

export function Coin({ size, label, className, labelSize = 34 }: CoinProps) {
  return (
    <svg width={size} height={size * 1.04} viewBox="0 0 100 104" aria-hidden="true" className={`shrink-0 ${className ?? ""}`}>
      <circle cx="50" cy="55" r="45" fill="var(--coin-rim)" />
      <circle cx="50" cy="49" r="45" fill="var(--coin)" stroke="var(--coin-line)" strokeWidth={120 / size + 1.2} />
      <circle cx="50" cy="49" r="36" fill="none" stroke="var(--coin-line)" strokeOpacity="0.45" strokeWidth={80 / size + 0.8} />
      {label ? (
        <text x="50" y="51" textAnchor="middle" dominantBaseline="central" fontSize={labelSize} fontWeight="800" fill="var(--coin-line)">
          {label}
        </text>
      ) : (
        <path d="M50 29a20 20 0 1 0 17 30 16 16 0 1 1-17-30Z" fill="var(--coin-line)" />
      )}
    </svg>
  );
}

// A charity's letter grade, struck on a coin that spins into place.
export function GradeCoin({ letter, size = 96 }: { letter: string; size?: number }) {
  const reduce = useReducedMotion();
  const animateIn = useAnimateIn();
  return (
    <m.div
      className="shrink-0"
      initial={reduce || !animateIn ? false : { scale: 0.3, rotate: -220, opacity: 0 }}
      animate={{ scale: 1, rotate: -6, opacity: 1 }}
      transition={{ type: "spring", visualDuration: 0.55, bounce: 0.35, delay: 0.1 }}
    >
      <Coin size={size} label={letter} labelSize={letter.length > 1 ? 36 : 44} />
      <span className="sr-only">Grade {letter}</span>
    </m.div>
  );
}

// Where coins come to rest, bottom row first.
const SPOTS = [
  [52, 194], [100, 198], [148, 194], [76, 170], [126, 172],
  [100, 146], [52, 148], [148, 148], [76, 122], [126, 124],
];
export const JAR_HOLDS = SPOTS.length;

type JarProps = {
  width: number;
  coins: number;
  // "dark" is the jar drawn in white line on the green screens.
  tone?: "light" | "dark";
  // Drops the newest coin in from above instead of showing it at rest.
  drop?: boolean;
  dropDelay?: number;
  // Sizes the jar from CSS instead of `width`, for screens that scale it to the window.
  className?: string;
};

export function Jar({ width, coins, tone = "light", drop = false, dropDelay = 0.25, className }: JarProps) {
  const reduce = useReducedMotion();
  const n = Math.max(0, Math.min(coins, SPOTS.length));
  const glass = tone === "dark" ? "var(--glass-dark)" : "var(--glass)";
  const line = tone === "dark" ? "#fff" : "var(--flame-deep)";
  return (
    <svg width={width} height={width * 1.15} viewBox="0 0 200 230" aria-hidden="true" className={`shrink-0 overflow-visible ${className ?? ""}`}>
      <path
        d="M50 16h100v24c22 8 34 26 34 50v100c0 16-12 28-28 28H44c-16 0-28-12-28-28V90c0-24 12-42 34-50Z"
        fill={glass} stroke={line} strokeWidth="3" strokeLinejoin="round"
      />
      {SPOTS.slice(0, n).map(([x, y], i) => {
        const falling = drop && i === n - 1 && !reduce;
        return (
          <m.g
            key={i}
            initial={falling ? { y: -300 } : false}
            animate={{ y: 0 }}
            transition={{ type: "spring", visualDuration: 0.5, bounce: 0.4, delay: dropDelay }}
          >
            <ellipse cx={x} cy={y + 5} rx="26" ry="15" fill="var(--coin-rim)" />
            <ellipse cx={x} cy={y} rx="26" ry="15" fill="var(--coin)" stroke="var(--coin-line)" strokeWidth="1.6" />
          </m.g>
        );
      })}
      <path d="M34 92c0-16 8-28 22-34" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" />
      <rect x="40" y="6" width="120" height="14" rx="7" fill={glass} stroke={line} strokeWidth="3" />
    </svg>
  );
}
