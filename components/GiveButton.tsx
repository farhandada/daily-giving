"use client";

import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { recordGift } from "@/lib/give";
import { EASE } from "@/lib/motion";
import { DAILY_AMOUNT } from "@/lib/streak";

type Props = {
  charity: { id: string; name: string; donateUrl: string | null };
  label?: string;
  // Called after the gift is recorded. Without it, the person is taken to Today.
  onGave?: (firstToday: boolean) => void;
};

const primary =
  "flex min-h-14 w-full items-center justify-center rounded-2xl bg-give px-4 py-3 text-center text-xl leading-tight font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] transition-transform active:translate-y-1 active:shadow-none";

// Opens the charity's own donation page in a new tab, then asks whether the
// person gave. Nothing is counted until they say yes.
export function GiveButton({ charity, label, onGave }: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [asking, setAsking] = useState(false);
  const done = useRef(false);

  if (!charity.donateUrl) {
    return (
      <p className="text-[15px] text-muted">
        We have not confirmed {charity.name}&rsquo;s donation page yet, so you can&rsquo;t give to it here for now.
      </p>
    );
  }

  function open() {
    window.open(charity.donateUrl!, "_blank", "noopener,noreferrer");
    setAsking(true);
  }

  function confirm() {
    if (done.current) return; // a double tap records one gift
    done.current = true;
    const { firstToday } = recordGift(charity.id);
    if (onGave) onGave(firstToday);
    else router.push("/");
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {asking ? (
        <m.div
          key="ask"
          aria-live="polite"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          <p className="text-[17px] font-bold">Did you give to {charity.name}?</p>
          <p className="mt-1 text-sm text-muted">We only count it when you say so. We never see your payment.</p>
          <button type="button" onClick={confirm} autoFocus className={`mt-4 ${primary}`}>
            Yes, I gave ${DAILY_AMOUNT}
          </button>
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="mt-2 h-12 w-full text-[15px] font-semibold text-give-edge"
          >
            Not yet
          </button>
        </m.div>
      ) : (
        <m.div key="give" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <button type="button" onClick={open} className={primary}>
            {label ?? `Give to ${charity.name}`}
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
