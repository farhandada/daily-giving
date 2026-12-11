import { stagger, useReducedMotion, type Variants } from "motion/react";
import { useState, useSyncExternalStore } from "react";

export const EASE = [0.2, 0.8, 0.2, 1] as const;

// Short, one-time entrances.
const rise: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE } },
};

// For people who ask for less motion: the same timing, no movement, so nothing starts offset and jumps later.
const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.38, ease: EASE } },
};

export function useRise(): Variants {
  return useReducedMotion() ? fade : rise;
}

export const staggered = (gap: number, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { delayChildren: stagger(gap, { startDelay: delay }) } },
});

const noSubscribe = () => () => {};

// False for anything in the server HTML (it shows real values at once), true
// for things mounted later by an in-app tap, which may animate in from zero.
// useSyncExternalStore reads the server snapshot while hydrating, including
// Suspense content that hydrates late; useState keeps the first answer.
export function useAnimateIn(): boolean {
  const hydrating = useSyncExternalStore(noSubscribe, () => false, () => true);
  const [animateIn] = useState(!hydrating);
  return animateIn;
}
