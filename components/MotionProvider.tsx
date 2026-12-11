"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import { useEffect } from "react";
import { markHydrated } from "@/lib/motion";

const loadFeatures = () => import("@/lib/motion-features").then((res) => res.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  // Parent effects run after their children's, so CountUps in the first paint never see this as true.
  useEffect(markHydrated, []);
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
