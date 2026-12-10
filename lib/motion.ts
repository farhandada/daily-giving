import { stagger, type Variants } from "motion/react";

export const EASE = [0.2, 0.8, 0.2, 1] as const;

// Short, one-time entrances. MotionConfig (reducedMotion "user") drops the movement for people who ask for less.
export const rise: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE } },
};

export const staggered = (gap: number, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { delayChildren: stagger(gap, { startDelay: delay }) } },
});
