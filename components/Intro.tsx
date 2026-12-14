"use client";

import { useGreenChrome } from "@/lib/chrome";
import Link from "next/link";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { staggered, useRise } from "@/lib/motion";
import { QUOTES, quoteIndexFor } from "@/lib/quotes";
import { Coin, Jar } from "./Coin";

const noSubscribe = () => () => {};
const todaysQuote = () => quoteIndexFor(new Date());
const firstQuote = () => 0;

// First open: says what the app is with one picture, a coin over a jar.
// Tapping the button drops the coin in, then the cause question takes over.
export function Intro({ onStart, cta = "Pick a cause to start" }: { onStart: () => void; cta?: string }) {
  const reduce = useReducedMotion();
  useGreenChrome();
  const rise = useRise();
  const [dropping, setDropping] = useState(false);
  // The day's quote depends on this device's date, so the server always renders the first one.
  const quote = QUOTES[useSyncExternalStore(noSubscribe, todaysQuote, firstQuote)];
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
      className="flex flex-1 flex-col bg-flame-deep px-6 pt-[clamp(16px,3.5dvh,28px)] pb-2 text-white sm:rounded-[32px]"
    >
      <p className="text-[17px] font-extrabold">Five a Day</p>

      <div className="flex flex-1 flex-col justify-center">
        <div className="flex flex-col items-center gap-3" aria-hidden="true">
          <m.div
            initial={reduce ? false : { y: -220, rotate: -40 }}
            animate={dropping ? { y: "150%", rotate: 20, scale: 0.55, opacity: [1, 1, 0] } : { y: 0, rotate: -12 }}
            transition={dropping ? { duration: 0.42, ease: [0.5, 0, 0.9, 0.6] } : { type: "spring", visualDuration: 0.6, bounce: 0.45, delay: 0.15 }}
            className="relative z-10"
          >
            <m.div
              animate={reduce || dropping ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity, delay: 1 }}
            >
              <Coin size={96} label="$5" className="h-[clamp(52px,11dvh,100px)] w-auto" />
            </m.div>
          </m.div>
          <m.div
            style={{ originY: 1 }}
            animate={dropping ? { scaleY: [1, 1, 0.93, 1], scaleX: [1, 1, 1.04, 1] } : undefined}
            transition={{ duration: 0.62, times: [0, 0.6, 0.78, 1] }}
          >
            <Jar width={184} coins={5} tone="dark" className="h-[clamp(112px,25dvh,212px)] w-auto [@media(max-height:600px)]:h-[17dvh]" />
          </m.div>
        </div>

        <m.h1 variants={rise} className="mt-[clamp(14px,3.5dvh,28px)] text-[clamp(32px,6dvh,44px)] leading-none font-bold tracking-[-0.025em]">
          Drop in a few dollars. Every day.
        </m.h1>
        <m.figure variants={rise} className="mt-[clamp(10px,2dvh,16px)]">
          <blockquote className="text-[17px] leading-snug text-mist">{quote.text}</blockquote>
          <figcaption className="-mt-2 -mb-1">
            <a
              href={quote.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center text-[14px] font-bold text-mist underline underline-offset-2"
            >
              {quote.source}
            </a>
          </figcaption>
        </m.figure>
      </div>

      <m.div variants={rise}>
        <button
          type="button"
          onClick={start}
          className="flex min-h-[60px] w-full items-center justify-center rounded-2xl bg-white text-xl font-extrabold text-flame-deep transition-transform active:scale-[0.98]"
        >
          {cta}
        </button>
        <p className="mt-1 text-center">
          <Link href="/how-we-grade" transitionTypes={["nav-forward"]} className="inline-flex h-11 items-center text-[15px] font-bold underline underline-offset-2">
            How we grade charities
          </Link>
        </p>
      </m.div>
    </m.main>
  );
}
