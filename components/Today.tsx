"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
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
import { TabBar } from "./TabBar";

type Props = { charities: CharitySummary[]; defaultId: string };

// Zigzag offsets for the milestone path, from the picked design.
const OFFSETS = [4, 76, 120, 76, 4, 56];

export function Today({ charities, defaultId }: Props) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [step, setStep] = useState<"idle" | "confirm" | "finale">("idle");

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
    return <Finale gifts={gifts} now={now} charityName={charity.name} onDone={() => setStep("idle")} />;
  }

  return (
    <main className="flex flex-1 flex-col px-6 pt-7 pb-1">
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-[28px] font-extrabold text-flame-deep">
          <Crescent />
          <span>{info.count}</span>
          <span className="sr-only">{info.count === 1 ? "day" : "days"} in your streak</span>
        </h1>
        <p className="text-base font-bold">${DAILY_AMOUNT} a day</p>
      </header>

      <ol className="mt-5 flex flex-col gap-2.5" aria-label="Milestones">
        {marks.map((m, i) => (
          <li key={m.key} className="flex items-center gap-3.5" style={{ marginLeft: OFFSETS[i] }}>
            <span
              className={`flex size-[58px] shrink-0 items-center justify-center rounded-full text-xl font-extrabold ${
                m.state === "done"
                  ? "bg-give text-white shadow-[0_5px_0_var(--give-edge)]"
                  : m.state === "next"
                    ? "bg-flame text-white shadow-[0_5px_0_var(--flame-deep)]"
                    : "bg-hairline text-muted shadow-[0_5px_0_var(--locked-edge)]"
              }`}
              aria-hidden="true"
            >
              {m.state === "done" ? <Check /> : m.short === "R" ? <Crescent small /> : m.short}
            </span>
            <span>
              <span className="block text-[17px] font-bold">{m.label}</span>
              <span className="block text-[13px] text-muted">{m.sub}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-auto pt-6">
        {step === "confirm" ? (
          <section aria-live="polite">
            <p className="text-[17px] font-bold">Did you give ${DAILY_AMOUNT} to {charity.name}?</p>
            <p className="mt-1 text-sm text-muted">We only count it when you say so. Only you can see your streak.</p>
            <button
              type="button"
              onClick={confirmGave}
              className="mt-4 flex h-14 w-full items-center justify-center rounded-2xl bg-give text-lg font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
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
          </section>
        ) : info.givenToday ? (
          <section>
            <p className="text-[17px] font-bold">You gave today.</p>
            <p className="mt-1 text-sm text-muted">Come back tomorrow to keep your streak going.</p>
          </section>
        ) : (
          <section>
            <p className="text-sm text-muted">
              Today goes to <span className="font-bold text-ink">{charity.name}</span>, grade {charity.letter}
            </p>
            {charity.programsPer100 !== null && (
              <p className="mt-1 text-[13px] text-muted">
                ${charity.programsPer100} of every $100 went to programs ({charity.fiscalYear}).{" "}
                <a href={charity.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-give-edge underline underline-offset-2">
                  See the filing
                </a>
              </p>
            )}
            <button
              type="button"
              onClick={give}
              className="mt-3 flex h-14 w-full items-center justify-center rounded-2xl bg-give text-lg font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
            >
              Give ${DAILY_AMOUNT} now
            </button>
            <p className="mt-1 text-center">
              <Link href="/find" className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
                Choose a different charity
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

  return (
    <main className="flex flex-1 flex-col bg-flame-deep px-6 pt-14 pb-7 text-white sm:rounded-[32px]">
      <p className="flex items-center gap-2 text-lg font-bold">
        <Crescent white /> {info.count === 1 ? "Your streak has started" : "You kept it going"}
      </p>
      <p className="mt-4 text-[min(280px,62vw)] leading-[0.82] font-extrabold tracking-[-0.04em] [font-stretch:75%]">
        {info.count}
      </p>
      <p className="mt-2 text-[26px] font-bold">{info.count === 1 ? "day" : "days"} in a row</p>
      <p className="mt-5 text-lg">Your ${DAILY_AMOUNT} went to {charityName}.</p>

      {next && (
        <div className="mt-7">
          <div className="mb-2.5 flex justify-between text-[15px] font-bold">
            <span>Next mark: {next.days} days</span>
            <span>{next.left} to go</span>
          </div>
          <div className="h-3.5 overflow-hidden rounded-full bg-flame-dark" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress to ${next.days} days`}>
            <div className="h-3.5 rounded-full bg-white" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="mt-6 flex gap-8">
        <div>
          <p className="text-[40px] leading-none font-extrabold [font-stretch:75%]">${monthTotal}</p>
          <p className="mt-1 text-sm">{monthName}</p>
        </div>
        <div>
          <p className="text-[40px] leading-none font-extrabold [font-stretch:75%]">${(DAILY_AMOUNT * 365).toLocaleString("en-US")}</p>
          <p className="mt-1 text-sm">a year at this pace</p>
        </div>
      </div>

      <div className="mt-auto pt-8">
        <p className="mb-3.5 text-center text-sm">Only you can see your streak.</p>
        <button
          type="button"
          onClick={onDone}
          className="flex h-[60px] w-full items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-ink shadow-[0_4px_0_var(--flame-dark)] active:translate-y-1 active:shadow-none"
        >
          Done
        </button>
      </div>
    </main>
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
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
