"use client";

import Link from "next/link";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { staggered, useRise } from "@/lib/motion";
import { Coin, Jar } from "./Coin";

// First open: says what the app is with one picture, a coin over a jar.
// Tapping the button drops the coin in, then the cause question takes over.
export function Intro({ count, onStart }: { count: number; onStart: () => void }) {
  const reduce = useReducedMotion();
  const rise = useRise();
  const [dropping, setDropping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  function start() {
    if (dropping) return;
    if (reduce) return onStart();
    setDropping(true);
    timer.current = setTimeout(onStart, 620);
  }

  return (
    <m.main
      variants={staggered(0.08, 0.1)}
      initial="hidden"
      animate="show"
      className="flex flex-1 flex-col bg-sun px-6 pt-7 pb-3 sm:rounded-[32px]"
    >
      <p className="text-[17px] font-extrabold">Daily giving</p>

      <div className="flex flex-1 flex-col justify-center">
        <div className="flex flex-col items-center gap-3" aria-hidden="true">
          <m.div
            initial={reduce ? false : { y: -220, rotate: -40 }}
            animate={dropping ? { y: 150, rotate: 20, scale: 0.55, opacity: [1, 1, 0] } : { y: 0, rotate: -12 }}
            transition={dropping ? { duration: 0.42, ease: [0.5, 0, 0.9, 0.6] } : { type: "spring", visualDuration: 0.6, bounce: 0.45, delay: 0.15 }}
            className="relative z-10"
          >
            <m.div
              animate={reduce || dropping ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity, delay: 1 }}
            >
              <Coin size={104} label="$3" />
            </m.div>
          </m.div>
          <m.div
            style={{ originY: 1 }}
            animate={dropping ? { scaleY: [1, 1, 0.93, 1], scaleX: [1, 1, 1.04, 1] } : undefined}
            transition={{ duration: 0.62, times: [0, 0.6, 0.78, 1] }}
          >
            <Jar width={190} coins={5} />
          </m.div>
        </div>

        <m.h1 variants={rise} className="mt-6 text-[52px] leading-[0.95] font-extrabold tracking-[-0.03em] [font-stretch:80%]">
          Drop in a few dollars. Every day.
        </m.h1>
        <m.p variants={rise} className="mt-4 text-lg leading-snug">
          Small gifts add up. All {count} charities here are graded from their own tax returns.
        </m.p>
      </div>

      <m.div variants={rise}>
        <button
          type="button"
          onClick={start}
          className="flex min-h-[60px] w-full items-center justify-center rounded-[18px] bg-give text-xl font-extrabold text-white shadow-[0_5px_0_var(--give-edge)] transition-transform active:translate-y-1 active:shadow-none"
        >
          Pick a cause to start
        </button>
        <p className="mt-1 text-center">
          <Link href="/how-we-grade" className="inline-flex h-11 items-center text-[15px] font-bold underline underline-offset-2">
            How we grade charities
          </Link>
        </p>
      </m.div>
    </m.main>
  );
}
