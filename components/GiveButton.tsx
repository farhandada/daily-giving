"use client";

import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { lastAmount, recordGift } from "@/lib/give";
import { EASE } from "@/lib/motion";
import { money, parseAmount } from "@/lib/money";
import { primeSound } from "@/lib/sound";
import { Coin } from "./Coin";
import { Steps } from "./Steps";

type Props = {
  charity: { id: string; name: string; donateUrl: string | null };
  label?: string;
  // Called after the gift is recorded. Without it, the person is taken to Today.
  onGave?: (firstToday: boolean) => void;
  // A second, smaller way to give that sits under the main button.
  quiet?: boolean;
  // Leaves out the step bar before the tap, where the screen already shows one.
  bare?: boolean;
  // A small second line inside the button, under the label.
  note?: string;
  // Told when the "did you give?" step opens or closes.
  onAsking?: (asking: boolean) => void;
};

// One tap for the usual amounts; the field still takes any other.
const QUICK = [1, 3, 5, 10];

const primary =
  "flex min-h-14 w-full items-center justify-center rounded-2xl bg-give px-4 py-3 text-center text-xl leading-tight font-extrabold text-white transition-transform active:scale-[0.98]";

// Opens the charity's own donation page in a new tab, then asks whether the
// person gave. Nothing is counted until they say yes.
const secondary =
  "flex min-h-[60px] w-full items-center justify-center rounded-2xl border-[1.5px] border-[var(--coin-rim)] bg-coin px-4 py-2.5 text-center text-[18px] leading-tight font-extrabold text-ink transition-transform active:scale-[0.98]";

export function GiveButton({ charity, label, note, onGave, quiet, bare, onAsking }: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [asking, setAsking] = useState(false);
  // Tell the screen around this button whether the question is open. This runs
  // as an effect so it also says "closed" when the button is taken off the
  // page with the question still open (a different top charity, or coming
  // back to a kept-alive Find), and the screen does not keep its steps hidden.
  const tellAsking = useRef(onAsking);
  useLayoutEffect(() => {
    tellAsking.current = onAsking;
  });
  // A layout effect, so the screen never paints the question and its own steps together.
  useLayoutEffect(() => {
    if (!asking) return;
    tellAsking.current?.(true);
    return () => tellAsking.current?.(false);
  }, [asking]);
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
  // Round-up: the person types what they just spent, and the gift is the
  // change up to the next dollar ($5.62 gives $0.38; a whole dollar gives $1).
  const [rounding, setRounding] = useState(false);
  const [spent, setSpent] = useState("");
  const spentId = useId();
  const spentAmount = parseAmount(spent);
  const nextDollar = spentAmount === null ? null : Math.floor(spentAmount) + 1;
  function roundUp(value: string) {
    setSpent(value);
    const n = parseAmount(value);
    setText(n === null ? "" : (Math.round((Math.floor(n) + 1 - n) * 100) / 100).toFixed(2));
  }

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
    done.current = false; // a new question, so a new gift can be recorded
    setAsking(true);
  }

  function confirm() {
    if (done.current || amount === null) return; // a double tap records one gift
    done.current = true;
    primeSound(); // this tap is what lets the coin clink play in the finale
    const { firstToday } = recordGift(charity.id, amount);
    // Close the question. This screen can stay alive in the background, and
    // it should offer the give button again when the person comes back.
    setAsking(false);
    setRounding(false);
    setSpent("");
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
            <Steps at={5} />
            <p ref={question} tabIndex={-1} className="text-[17px] font-bold outline-none">Did you give to {charity.name}?</p>
            <label htmlFor={amountId} className="mt-1 block text-sm text-muted">
              This only records it here. No money moves.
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
                    onClick={() => {
                      setText(String(n));
                      setSpent(""); // a coin replaces the round-up, so its line should not stay
                    }}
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
              {text !== "" && amount === null ? "Type an amount, like 5 or 0.50." : "Any amount counts, even a few cents."}
            </p>
            {rounding ? (
              <div className="mt-2">
                <label htmlFor={spentId} className="block text-sm font-bold">
                  What did you just spend?
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl font-extrabold text-muted" aria-hidden="true">
                    $
                  </span>
                  <input
                    id={spentId}
                    value={spent}
                    onChange={(e) => roundUp(e.target.value)}
                    inputMode="decimal"
                    autoComplete="off"
                    autoFocus
                    placeholder="5.62"
                    className="h-14 w-full rounded-xl border-2 border-locked-edge bg-page pr-4 pl-9 text-xl font-extrabold tabular-nums placeholder:font-normal placeholder:text-muted focus:border-flame-deep"
                  />
                </div>
                <p className="mt-1 min-h-5 text-[13px] text-muted" aria-live="polite">
                  {spentAmount !== null && nextDollar !== null && amount !== null ? `${money(spentAmount)} rounds up to ${money(nextDollar)}. You give ${money(amount)}.` : "Coming next: link your bank and round up every purchase."}
                </p>
              </div>
            ) : (
              <button type="button" onClick={() => setRounding(true)} className="mt-1 h-11 text-[15px] font-semibold text-give-edge underline underline-offset-2">
                Round up a purchase instead
              </button>
            )}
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
          {!quiet && !bare && <Steps at={4} />}
          <button type="button" onClick={open} className={quiet ? secondary : primary}>
            <span>
              {label ?? `Give to ${charity.name}`}
              {note && <span className="mt-0.5 block text-[13px] leading-tight font-semibold">{note}</span>}
            </span>
            <svg className="ml-2 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
