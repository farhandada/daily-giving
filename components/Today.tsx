"use client";

import Link from "next/link";
import { animate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CharitySummary } from "@/lib/charities";
import {
  DAILY_AMOUNT,
  dayKey,
  getServerSnapshot,
  getSnapshot,
  milestoneViews,
  nextMark,
  streak,
  subscribe,
  update,
  type Gift,
} from "@/lib/streak";
import { EASE, staggered, useRise } from "@/lib/motion";
import { getServerWelcomed, getWelcomed, markWelcomed, subscribeWelcome } from "@/lib/welcome";
import { TabBar } from "./TabBar";
import { Welcome } from "./Welcome";

type Props = { charities: CharitySummary[]; defaultId: string };

// Zigzag offsets for the milestone path, from the picked design.
const OFFSETS = [0, 72, 116, 72, 0, 52];
const NODE = 52;
const ROW = 64;

// A smooth line through the node centers, drawn behind the nodes.
function pathThrough(n: number) {
  const pts = OFFSETS.slice(0, n).map((x, i) => [x + NODE / 2, i * ROW + NODE / 2]);
  return pts
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const [px, py] = pts[i - 1];
      const my = (py + y) / 2;
      return `C${px} ${my} ${x} ${my} ${x} ${y}`;
    })
    .join(" ");
}

export function Today({ charities, defaultId }: Props) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [step, setStep] = useState<"idle" | "confirm" | "finale">("idle");
  const heading = useRef<HTMLHeadingElement>(null);
  const backFromFinale = useRef(false);

  // The finale replaces the whole screen, so put focus back on the streak when it closes.
  useEffect(() => {
    if (step === "idle" && backFromFinale.current) {
      backFromFinale.current = false;
      heading.current?.focus();
    }
  }, [step]);
  const reduce = useReducedMotion();
  const rise = useRise();
  const welcomed = useSyncExternalStore(subscribeWelcome, getWelcomed, getServerWelcomed);

  // Server render and first paint: an empty shell, filled once the device state loads.
  if (!snap) {
    return (
      <main className="flex flex-1 flex-col px-6 pt-10 pb-2">
        <div className="mt-auto">
          <TabBar current="/" />
        </div>
      </main>
    );
  }

  const { gifts, now } = snap;

  if (!welcomed && gifts.length === 0) {
    return <Welcome onStart={markWelcomed} />;
  }
  const saved = snap.charityId ? charities.find((c) => c.id === snap.charityId && c.donateUrl) : undefined;
  const charity = saved ?? charities.find((c) => c.id === defaultId)!;
  const info = streak(gifts, now);
  const marks = milestoneViews(info, gifts, now);

  function give() {
    if (!charity.donateUrl) return;
    window.open(charity.donateUrl, "_blank", "noopener,noreferrer");
    setStep("confirm");
  }

  function confirmGave() {
    const today = dayKey(now);
    const next = gifts.some((g) => g.date === today)
      ? gifts
      : [...gifts, { date: today, charityId: charity.id, amount: DAILY_AMOUNT }];
    update({ gifts: next, charityId: charity.id });
    setStep("finale");
  }

  if (step === "finale") {
    return (
      <Finale
        gifts={gifts}
        now={now}
        charityName={charity.name}
        onDone={() => {
          backFromFinale.current = true;
          setStep("idle");
        }}
      />
    );
  }

  return (
    <main className="flex flex-1 flex-col px-6 pt-7 pb-1">
      <header className="flex items-start justify-between">
        <h1 ref={heading} tabIndex={-1} className="text-flame-deep outline-none">
          <span className="block text-[88px] leading-[0.85] font-extrabold tracking-[-0.03em] [font-stretch:75%]">{info.count}</span>{" "}
          <span className="mt-1 block text-[17px] font-bold text-ink">{info.count === 1 ? "day" : "days"} in a row</span>
        </h1>
        <p className="mt-2 text-base font-bold">${DAILY_AMOUNT} a day</p>
      </header>

      <div className="relative mt-6" style={{ height: (marks.length - 1) * ROW + NODE }}>
        <svg className="absolute inset-0 overflow-visible" width="100%" height="100%" aria-hidden="true">
          <path d={pathThrough(marks.length)} fill="none" stroke="var(--hairline)" strokeWidth="6" strokeLinecap="round" />
          {marks.filter((mark) => mark.state === "done").length > 0 && (
            <m.path
              d={pathThrough(marks.findIndex((mark) => mark.state !== "done") === -1 ? marks.length : marks.findIndex((mark) => mark.state !== "done") + 1)}
              fill="none" stroke="var(--give)" strokeWidth="6" strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: 0.12, ease: "easeInOut" }}
            />
          )}
        </svg>
        <m.ol className="relative" aria-label="Milestones" variants={staggered(0.045)} initial="hidden" animate="show">
          {marks.map((mark, i) => (
            <m.li key={mark.key} variants={rise} className="absolute flex items-center gap-3" style={{ left: OFFSETS[i], top: i * ROW }}>
              <m.span
                initial={mark.state === "next" ? { scale: 0.6 } : false}
                animate={{ scale: 1 }}
                transition={{ type: "spring", visualDuration: 0.35, bounce: 0.3, delay: i * 0.045 + 0.25 }}
                className={`flex shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${
                  mark.state === "done"
                    ? "bg-give text-white"
                    : mark.state === "next"
                      ? "bg-flame-deep text-white"
                      : "border-2 border-locked-edge bg-page text-muted"
                }`}
                style={{ width: NODE, height: NODE }}
                aria-hidden="true"
              >
                {mark.state === "done" ? <Check /> : mark.short === "R" ? <Crescent small /> : mark.short}
              </m.span>
              <span>
                <span className={`block text-base font-bold ${mark.state === "locked" ? "text-muted" : ""}`}>{mark.label}</span>
                {mark.sub && <span className="block text-[13px] text-muted">{mark.sub}</span>}
                {mark.state === "locked" && <span className="sr-only">Not reached yet</span>}
              </span>
            </m.li>
          ))}
        </m.ol>
      </div>

      <div className="mt-auto pt-6">
        {step === "confirm" ? (
          <m.section
            aria-live="polite"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <p className="text-[17px] font-bold">Did you give ${DAILY_AMOUNT} to {charity.name}?</p>
            <p className="mt-1 text-sm text-muted">We only count it when you say so. Only you can see your streak.</p>
            <button
              type="button"
              onClick={confirmGave}
              autoFocus
              className="mt-4 flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
            >
              Yes, I gave ${DAILY_AMOUNT}
            </button>
            <button
              type="button"
              onClick={() => setStep("idle")}
              className="mt-2 h-12 w-full text-[15px] font-semibold text-give-edge"
            >
              Not yet
            </button>
          </m.section>
        ) : info.givenToday ? (
          <section>
            <p className="text-[17px] font-bold">You gave today.</p>
            <p className="mt-1 text-sm text-muted">Come back tomorrow to keep your streak going.</p>
          </section>
        ) : (
          <section>
            <p className="text-[15px] text-muted">
              Today goes to <span className="font-bold text-ink">{charity.name}</span>, grade {charity.letter}
            </p>
            <button
              type="button"
              onClick={give}
              className="mt-3 flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
            >
              Give ${DAILY_AMOUNT} now
            </button>
            <p className="mt-1 text-center">
              <Link href="/find" className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
                Change charity
              </Link>
            </p>
          </section>
        )}
        <TabBar current="/" />
      </div>
    </main>
  );
}

function Finale({ gifts, now, charityName, onDone }: { gifts: Gift[]; now: Date; charityName: string; onDone: () => void }) {
  const info = streak(gifts, now);
  const next = nextMark(info.count);
  const monthPrefix = dayKey(now).slice(0, 7);
  const monthTotal = gifts.filter((g) => g.date.startsWith(monthPrefix)).reduce((s, g) => s + g.amount, 0);
  const monthName = now.toLocaleDateString("en-US", { month: "long" });
  const progress = next ? Math.round(((next.days - next.left) / next.days) * 100) : 100;
  const reduce = useReducedMotion();
  const rise = useRise();
  const count = useMotionValue(reduce ? info.count : 0);
  const shown = useTransform(() => Math.round(count.get()));
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus();
  }, []);

  useEffect(() => {
    if (reduce) {
      count.set(info.count);
      return;
    }
    const controls = animate(count, info.count, { duration: 0.9, delay: 0.15, ease: EASE });
    return () => controls.stop();
  }, [count, info.count, reduce]);

  return (
    <m.main
      variants={staggered(0.1)}
      initial="hidden"
      animate="show"
      className="flex flex-1 flex-col bg-flame-deep px-6 pt-14 pb-7 text-white sm:rounded-[32px]"
    >
      <m.h1 ref={title} tabIndex={-1} variants={rise} className="flex items-center gap-2 text-lg font-bold outline-none">
        <Crescent white /> {info.count === 1 ? "Your streak has started" : "You kept it going"}
      </m.h1>
      <p className="mt-4 text-[min(280px,62vw)] leading-[0.82] font-extrabold tracking-[-0.04em] tabular-nums [font-stretch:75%]">
        <m.span aria-hidden="true">{shown}</m.span>
        <span className="sr-only">{info.count}</span>
      </p>
      <m.p variants={rise} className="mt-2 text-[26px] font-bold">{info.count === 1 ? "day" : "days"} in a row</m.p>
      <m.p variants={rise} className="mt-5 text-lg">Your ${DAILY_AMOUNT} went to {charityName}.</m.p>

      {next && (
        <m.div variants={rise} className="mt-7">
          <div className="mb-2.5 flex justify-between text-[15px] font-bold">
            <span>Next mark: {next.days} days</span>
            <span>{next.left} to go</span>
          </div>
          <div className="h-3.5 overflow-hidden rounded-full bg-flame-dark" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress to ${next.days} days`}>
            <m.div
              className="h-3.5 w-full rounded-full bg-white"
              initial={reduce ? false : { x: "-100%" }}
              animate={{ x: `${progress - 100}%` }}
              transition={{ duration: 0.5, delay: 0.5, ease: EASE }}
            />
          </div>
        </m.div>
      )}

      <m.div variants={rise} className="mt-6 flex gap-8">
        <div>
          <p className="text-[40px] leading-none font-extrabold [font-stretch:75%]">${monthTotal}</p>
          <p className="mt-1 text-sm">{monthName}</p>
        </div>
        <div>
          <p className="text-[40px] leading-none font-extrabold [font-stretch:75%]">${(DAILY_AMOUNT * 365).toLocaleString("en-US")}</p>
          <p className="mt-1 text-sm">a year at this pace</p>
        </div>
      </m.div>

      <m.div variants={rise} className="mt-auto pt-8">
        <p className="mb-3.5 text-center text-sm">Only you can see your streak.</p>
        <button
          type="button"
          onClick={onDone}
          className="flex h-[60px] w-full items-center justify-center rounded-2xl bg-white text-xl font-extrabold text-ink shadow-[0_4px_0_var(--flame-dark)] active:translate-y-1 active:shadow-none"
        >
          Done
        </button>
      </m.div>
    </m.main>
  );
}

function Crescent({ small, white }: { small?: boolean; white?: boolean }) {
  const s = small ? 24 : 26;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"
      fill={white ? "#fff" : small ? "currentColor" : "var(--flame)"}
      stroke={white || small ? "none" : "var(--flame-deep)"} strokeWidth="2" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function Check() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
