"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { useAnimateIn } from "@/lib/motion";

// The app's one picture: a coin, and the jar the coins land in.

type CoinProps = { size: number; label?: string; fill?: string; className?: string; labelSize?: number };

export function Coin({ size, label, fill = "var(--flame)", className, labelSize = 36 }: CoinProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className={`shrink-0 ${className ?? ""}`}>
      <circle cx="50" cy="50" r="45" fill={fill} stroke="var(--ink)" strokeWidth={300 / size + 3} />
      <circle cx="50" cy="50" r="33" fill="none" stroke="var(--ink)" strokeWidth={150 / size + 1.2} strokeDasharray="2 7" strokeLinecap="round" />
      {label && (
        <text x="50" y="51" textAnchor="middle" dominantBaseline="central" fontSize={labelSize} fontWeight="800" fill="var(--ink)">
          {label}
        </text>
      )}
    </svg>
  );
}

// A charity's letter grade, struck on a gold coin that spins into place.
export function GradeCoin({ letter, size = 96 }: { letter: string; size?: number }) {
  const reduce = useReducedMotion();
  const animateIn = useAnimateIn();
  return (
    <m.div
      className="shrink-0"
      initial={reduce || !animateIn ? false : { scale: 0.3, rotate: -220, opacity: 0 }}
      animate={{ scale: 1, rotate: -8, opacity: 1 }}
      transition={{ type: "spring", visualDuration: 0.55, bounce: 0.4, delay: 0.1 }}
    >
      <Coin size={size} label={letter} fill="var(--sun)" labelSize={letter.length > 1 ? 38 : 46} />
      <span className="sr-only">Grade {letter}</span>
    </m.div>
  );
}

// Where coins come to rest, bottom row first.
const SPOTS = [
  [52, 196], [100, 200], [148, 196], [76, 164], [126, 166],
  [100, 132], [52, 134], [148, 134], [76, 102], [126, 104],
];
export const JAR_HOLDS = SPOTS.length;

type JarProps = {
  width: number;
  coins: number;
  glass?: string;
  stroke?: string;
  coinFill?: string;
  // Drops the newest coin in from above instead of showing it at rest.
  drop?: boolean;
  dropDelay?: number;
};

export function Jar({ width, coins, glass = "#fff", stroke = "var(--ink)", coinFill = "var(--flame)", drop = false, dropDelay = 0.25 }: JarProps) {
  const reduce = useReducedMotion();
  const n = Math.max(0, Math.min(coins, SPOTS.length));
  return (
    <svg width={width} height={width * 1.15} viewBox="0 0 200 230" aria-hidden="true" className="shrink-0 overflow-visible">
      <path
        d="M48 14h104v26c22 8 34 26 34 50v100c0 16-12 28-28 28H42c-16 0-28-12-28-28V90c0-24 12-42 34-50Z"
        fill={glass} stroke={stroke} strokeWidth="6" strokeLinejoin="round"
      />
      {SPOTS.slice(0, n).map(([x, y], i) => {
        const falling = drop && i === n - 1 && !reduce;
        return (
          <m.ellipse
            key={i} cx={x} cy={y} rx="26" ry="20" fill={coinFill} stroke={stroke} strokeWidth="4"
            initial={falling ? { y: -300 } : false}
            animate={{ y: 0 }}
            transition={{ type: "spring", visualDuration: 0.5, bounce: 0.4, delay: dropDelay }}
          />
        );
      })}
      <path d="M40 14h120" stroke={stroke} strokeWidth="10" strokeLinecap="round" />
    </svg>
  );
}
