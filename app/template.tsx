"use client";

import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { useEffect, ViewTransition } from "react";
import { EASE } from "@/lib/motion";

// Moving between screens: the browser's view transition slides the old screen
// out and the new one in for links that go deeper or back ("nav-forward" or
// "nav-back"). Everything else, tabs included, switches at once. The classes
// are in globals.css. Browsers without view transitions get a short fade in instead.
// The first screen always paints at once.
let navigated = false;
const BY_TYPE = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" };

export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const fadeIn = navigated && typeof document !== "undefined" && !("startViewTransition" in document);
  useEffect(() => {
    navigated = true;
  }, []);
  return (
    <ViewTransition enter={BY_TYPE} exit={BY_TYPE} default="none">
      <m.div
        className="flex flex-1 flex-col"
        initial={fadeIn ? { opacity: 0, y: reduce ? 0 : 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE }}
      >
        {children}
      </m.div>
    </ViewTransition>
  );
}
