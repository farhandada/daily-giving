"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { DAILY_AMOUNT } from "@/lib/streak";
import { rise, staggered } from "@/lib/motion";

const STEPS = [
  "Give to a charity we graded from its public tax filings.",
  "Pay on the charity's own site, then tap Yes, I gave. We never see your payment.",
  "Come back tomorrow. One missed day a week won't break your streak.",
];

export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <motion.main
      variants={staggered(0.08)}
      initial="hidden"
      animate="show"
      className="flex flex-1 flex-col px-6 pt-12 pb-7"
    >
      <motion.p variants={rise} className="text-flame-deep">
        <span className="block text-[120px] leading-[0.82] font-extrabold tracking-[-0.03em] [font-stretch:75%]">
          ${DAILY_AMOUNT}
        </span>
        <span className="mt-1 block text-[22px] font-bold text-ink">a day</span>
      </motion.p>

      <motion.h1 variants={rise} className="mt-8 text-[30px] leading-[1.1] font-extrabold tracking-[-0.01em]">
        Build a daily giving habit, one small gift at a time.
      </motion.h1>

      <ol className="mt-8 space-y-5">
        {STEPS.map((s, i) => (
          <motion.li key={i} variants={rise} className="flex gap-4">
            <span aria-hidden="true" className="w-5 shrink-0 text-[22px] leading-none font-extrabold text-flame-deep [font-stretch:75%]">
              {i + 1}
            </span>
            <span className="text-base leading-snug">{s}</span>
          </motion.li>
        ))}
      </ol>

      <motion.div variants={rise} className="mt-auto pt-10">
        <p className="mb-3.5 text-center text-sm text-muted">Saved on this phone. No account needed.</p>
        <button
          type="button"
          onClick={onStart}
          className="flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
        >
          Start my streak
        </button>
        <p className="mt-1 text-center">
          <Link href="/how-we-grade" className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
            How we grade charities
          </Link>
        </p>
      </motion.div>
    </motion.main>
  );
}
