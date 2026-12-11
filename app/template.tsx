"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { EASE } from "@/lib/motion";

// The first screen paints at once; after that, each screen settles in as you
// move between tabs and pages.
let navigated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const animateIn = navigated;
  useEffect(() => {
    navigated = true;
  }, []);
  return (
    <m.div
      className="flex flex-1 flex-col"
      initial={animateIn ? { opacity: 0, y: reduce ? 0 : 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE }}
    >
      {children}
    </m.div>
  );
}
