"use client";

import Link from "next/link";
import { animate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CharitySummary } from "@/lib/charities";
import {
  dayKey,
  getServerSnapshot,
  getSnapshot,
  milestoneViews,
  nextMark,
  streak,
  subscribe,
  type Gift,
} from "@/lib/streak";
import { EASE, staggered, useRise } from "@/lib/motion";
import { takeCelebrate } from "@/lib/give";
import { money } from "@/lib/money";
import { Finder } from "./Finder";
import { GiveButton } from "./GiveButton";
import { ReminderLink } from "./ReminderLink";
import { TabBar } from "./TabBar";

type Props = { charities: CharitySummary[]; ai?: boolean };

// Zigzag offsets for the milestone path, from the picked design.
const OFFSETS = [0, 72, 116, 72, 0, 52];
const NODE = 52;
const DAILY_PACE_MAX = 100;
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

export function Today({ charities, ai }: Props) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // A first gift of the day confirmed on another screen opens the finale here.
  const [celebrateId, setCelebrateId] = useState<string | null>(() => takeCelebrate());
  const step = celebrateId ? "finale" : "idle";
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

  // First visit: start by asking what they want to give to.
  if (gifts.length === 0) {
    return (
      <main className="flex flex-1 flex-col px-6 pt-4">
        <Finder charities={charities} ai={ai} intro onGave={() => setCelebrateId(takeCelebrate())} />
        <div className="sticky bottom-0 mt-auto bg-page pt-2">
          <TabBar current="/" />
        </div>
      </main>
    );
  }

  const byId = (id: string | null) => (id ? charities.find((c) => c.id === id) : undefined);
  const last = byId(snap.charityId);
  const info = streak(gifts, now);
  const marks = milestoneViews(info, gifts, now);
  const todayKey = dayKey(now);
  const todayNames = [...new Set(gifts.filter((g) => g.date === todayKey).map((g) => byId(g.charityId)?.name ?? ""))].filter(Boolean);

  if (step === "finale") {
    return (
      <Finale
        gifts={gifts}
        now={now}
        charityName={byId(celebrateId)?.name ?? "your charity"}
        onDone={() => {
          backFromFinale.current = true;
          setCelebrateId(null);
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
        {info.givenToday ? (
          <section>
            <p className="text-[17px] font-bold">You gave today.</p>
            <p className="mt-1 text-sm text-muted">To {listNames(todayNames)}. Come back tomorrow to keep your streak going.</p>
            <p className="mt-1 flex flex-wrap gap-x-6">
              <ReminderLink now={now} className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge" />
              <Link href="/find" className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
                Give to another charity
              </Link>
            </p>
          </section>
        ) : (
          <section>
            <p className="text-[15px] text-muted">Give today to keep your streak going.</p>
            {last?.donateUrl ? (
              <>
                <div className="mt-3">
                  <GiveButton charity={last} label={`Give to ${last.name} again`} onGave={(firstToday) => firstToday && setCelebrateId(last.id)} />
                </div>
                <p className="mt-1 text-center">
                  <Link href="/find" className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
                    Pick a different charity
                  </Link>
                </p>
              </>
            ) : (
              <Link
                href="/find"
                className="mt-3 flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
              >
                Find a charity
              </Link>
            )}
          </section>
        )}
        <TabBar current="/" />
      </div>
    </main>
  );
}

function listNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "a charity";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function Finale({ gifts, now, charityName, onDone }: { gifts: Gift[]; now: Date; charityName: string; onDone: () => void }) {
  const info = streak(gifts, now);
  const next = nextMark(info.count);
  const monthPrefix = dayKey(now).slice(0, 7);
  const sum = (list: Gift[]) => Math.round(list.reduce((s, g) => s + g.amount, 0) * 100) / 100;
  const monthTotal = sum(gifts.filter((g) => g.date.startsWith(monthPrefix)));
  const allTotal = sum(gifts);
  const amount = gifts[gifts.length - 1]?.amount ?? 0; // the gift just confirmed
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
      <m.p variants={rise} className="mt-5 text-lg">
        Your {money(amount)} went to {charityName}.
        {/* A yearly pace only makes sense for an everyday amount, not a one-off zakat payment. */}
        {amount <= DAILY_PACE_MAX && <> At {money(amount)} a day, that&rsquo;s {money(amount * 365)} a year.</>}
      </m.p>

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
          <p className="text-[40px] leading-none font-extrabold [font-stretch:75%]">{money(monthTotal)}</p>
          <p className="mt-1 text-sm">{monthName}</p>
        </div>
        {allTotal !== monthTotal && (
          <div>
            <p className="text-[40px] leading-none font-extrabold [font-stretch:75%]">{money(allTotal)}</p>
            <p className="mt-1 text-sm">given in total</p>
          </div>
        )}
      </m.div>

      <m.div variants={rise} className="mt-auto pt-8">
        <p className="mb-2 text-center">
          <ReminderLink now={now} className="inline-flex min-h-11 items-center text-[17px] font-bold underline underline-offset-4" />
        </p>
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
