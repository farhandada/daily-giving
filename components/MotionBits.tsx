"use client";

import * as m from "motion/react-m";
import { animate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useLayoutEffect, useState } from "react";
import { EASE, isHydrated } from "@/lib/motion";
import { money } from "@/lib/money";

// Reveals a bar from left to right, so the eye reads it as an amount filling up.
type BarProps = { className?: string; style?: React.CSSProperties; delay?: number; children?: React.ReactNode };

export function RevealBar({ className, style, delay = 0.15, children }: BarProps) {
  const reduce = useReducedMotion();
  const [animateIn] = useState(isHydrated);
  return (
    <m.div
      className={className}
      style={style}
      initial={reduce || !animateIn ? false : { clipPath: "inset(0 100% 0 0)" }}
      animate={{ clipPath: "inset(0 0% 0 0)" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      aria-hidden="true"
    >
      {children}
    </m.div>
  );
}

type Format = "int" | "percent" | "money";
const show = (n: number, f: Format) => (f === "money" ? money(n) : f === "percent" ? `${Math.round(n)}%` : String(Math.round(n)));

// Counts up to the real figure. Screen readers get the final value only.
export function CountUp({ value, format = "int", delay = 0.1 }: { value: number; format?: Format; delay?: number }) {
  const reduce = useReducedMotion();
  // Starts at the real value. Counts up only when mounted after the first paint.
  const [countUp] = useState(isHydrated);
  const n = useMotionValue(value);
  const text = useTransform(() => show(format === "money" ? Math.round(n.get() * 100) / 100 : n.get(), format));

  useLayoutEffect(() => {
    if (reduce || !countUp) {
      n.set(value);
      return;
    }
    n.set(0);
    const c = animate(n, value, { duration: 0.7, delay, ease: EASE });
    return () => c.stop();
  }, [n, value, reduce, delay, countUp]);

  return (
    <>
      <m.span aria-hidden="true" className="tabular-nums">
        {text}
      </m.span>
      <span className="sr-only">{show(value, format)}</span>
    </>
  );
}
