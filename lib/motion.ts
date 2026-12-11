import { stagger, useReducedMotion, type Variants } from "motion/react";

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

// True once the app has hydrated. Anything rendered in the first server HTML
// shows its real value; only things that mount later (in-app navigation)
// animate in from zero, so a slow script never leaves a wrong number on screen.
let hydrated = false;
export const markHydrated = () => {
  hydrated = true;
};
export const isHydrated = () => hydrated;
