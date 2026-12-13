"use client";

import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useId, useRef, useState } from "react";
import { lastAmount, recordGift } from "@/lib/give";
import { EASE } from "@/lib/motion";
import { money, parseAmount } from "@/lib/money";
import { primeSound } from "@/lib/sound";
import { Coin } from "./Coin";

type Props = {
  charity: { id: string; name: string; donateUrl: string | null };
  label?: string;
  // Called after the gift is recorded. Without it, the person is taken to Today.
  onGave?: (firstToday: boolean) => void;
  // A second, smaller way to give that sits under the main button.
  quiet?: boolean;
  // Leaves out the step bar before the tap, where another give button above already shows it.
  bare?: boolean;
  // Told when the "did you give?" step opens or closes.
  onAsking?: (asking: boolean) => void;
};

// One tap for the usual amounts; the field still takes any other.
const QUICK = [1, 3, 5, 10];

const primary =
  "flex min-h-14 w-full items-center justify-center rounded-2xl bg-give px-4 py-3 text-center text-xl leading-tight font-extrabold text-white transition-transform active:scale-[0.98]";

// Opens the charity's own donation page in a new tab, then asks whether the
// person gave. Nothing is counted until they say yes.
// Giving is three steps, and none of them moves money in this app: pick a
// charity, give on the charity's own site, then add the gift to the jar here.
const STEPS = ["Pick a charity", "You pay on their site, not here", "Add it to your jar"];

function Steps({ at }: { at: 2 | 3 }) {
  return (
    <div className="mb-3">
      <div className="flex gap-1.5" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full ${i < at ? "bg-give" : "bg-hairline"}`} />
        ))}
      </div>
      <p className="mt-1.5 text-[13px] font-bold text-muted">
        Step {at} of 3: <span className="text-ink">{STEPS[at - 1].toLowerCase()}</span>
      </p>
    </div>
  );
}

const secondary =
  "flex min-h-12 w-full items-center justify-center rounded-2xl border-[1.5px] border-give-edge bg-page px-4 py-2.5 text-center text-[16px] leading-tight font-bold text-give-edge transition-[transform,background-color] active:scale-[0.98] active:bg-mist";

export function GiveButton({ charity, label, onGave, quiet, bare, onAsking }: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [asking, setAskingState] = useState(false);
  const setAsking = (next: boolean) => {
    setAskingState(next);
    onAsking?.(next);
  };
  const [text, setText] = useState("");
  const done = useRef(false);
  const amountId = useId();
  // The give button is gone once the question shows, so move focus to the
  // question when it mounts (after the button's exit animation).
  // Then bring the whole step into view, so the confirm button is not left
  // under the tab bar on a short screen.
  const question = useCallback((el: HTMLParagraphElement | null) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    el.closest("[data-ask]")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);
  const amount = parseAmount(text);

  if (!charity.donateUrl) {
    return (
      <p className="text-[15px] text-muted">
        We have not confirmed {charity.name}&rsquo;s donation page yet, so you can&rsquo;t give to it here for now.
      </p>
    );
  }

  function open() {
    window.open(charity.donateUrl!, "_blank", "noopener,noreferrer");
    primeSound(); // load the coin clink now, so it is ready for the finale
    const prev = lastAmount();
    setText(String(prev ?? 5)); // the first time, start on the suggested $5
    setAsking(true);
  }

  function confirm() {
    if (done.current || amount === null) return; // a double tap records one gift
    done.current = true;
    primeSound(); // this tap is what lets the coin clink play in the finale
    const { firstToday } = recordGift(charity.id, amount);
    if (onGave) onGave(firstToday);
    else router.push("/");
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {asking ? (
        <m.div
          key="ask"
          data-ask
          className="scroll-mt-4 scroll-mb-24"
          aria-live="polite"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              confirm();
            }}
          >
            <Steps at={3} />
            <p ref={question} tabIndex={-1} className="text-[17px] font-bold outline-none">Did you give to {charity.name}?</p>
            <label htmlFor={amountId} className="mt-1 block text-sm text-muted">
              Tap the amount you gave. This only records it here. No money moves.
            </label>
            <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Common amounts">
              {QUICK.map((n) => {
                const on = amount === n;
                return (
                  <m.button
                    key={n}
                    type="button"
                    aria-pressed={on}
                    aria-label={money(n)}
                    onClick={() => setText(String(n))}
                    whileTap={reduce ? undefined : { scale: 0.88 }}
                    animate={{ y: on && !reduce ? -6 : 0, opacity: on || amount === null || !QUICK.includes(amount) ? 1 : 0.75 }}
                    transition={{ type: "spring", visualDuration: 0.25, bounce: 0.45 }}
                    className="flex justify-center rounded-full"
                  >
                    <Coin size={68} label={money(n)} labelSize={n >= 10 ? 28 : 34} />
                  </m.button>
                );
              })}
            </div>
            <div className="relative mt-3">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl font-extrabold text-muted" aria-hidden="true">
                $
              </span>
              <input
                id={amountId}
                value={text}
                onChange={(e) => setText(e.target.value)}
                inputMode="decimal"
                autoComplete="off"
                placeholder="Other"
                aria-invalid={text !== "" && amount === null}
                aria-describedby={`${amountId}-hint`}
                className="h-14 w-full rounded-xl border-2 border-locked-edge bg-page pr-4 pl-9 text-xl font-extrabold tabular-nums focus:border-flame-deep"
              />
            </div>
            <p id={`${amountId}-hint`} className="mt-1 min-h-5 text-[13px] text-muted">
              {text !== "" && amount === null ? "Type an amount, like 5 or 12.50." : "Only you can see this."}
            </p>
            <button type="submit" disabled={amount === null} className={`mt-3 ${primary} disabled:bg-locked-edge`}>
              {amount === null ? "Add it to my jar" : `Yes, add ${money(amount)} to my jar`}
            </button>
          </form>
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="mt-2 h-12 w-full text-[15px] font-semibold text-give-edge"
          >
            I haven&rsquo;t given yet
          </button>
        </m.div>
      ) : (
        <m.div key="give" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          {!quiet && !bare && <Steps at={2} />}
          <button type="button" onClick={open} className={quiet ? secondary : primary}>
            <span>{label ?? `Give to ${charity.name}`}</span>
            <svg className="ml-2 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
