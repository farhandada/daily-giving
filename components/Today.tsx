"use client";

import { useGreenChrome } from "@/lib/chrome";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { addTransitionType, startTransition, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CharitySummary } from "@/lib/charities";
import { dayKey, getServerSnapshot, getSnapshot, MILESTONES, nextMark, streak, subscribe, update, type Gift } from "@/lib/streak";
import { staggered, useRise } from "@/lib/motion";
import { closeFront, getFront, noFront, openFront, subscribeFront } from "@/lib/front";
import { LAUNCHGOOD_ID, LAUNCHGOOD_NAME } from "@/lib/launchgood";
import { clearCelebrate, getCelebrate, noCelebrate, subscribeCelebrate } from "@/lib/give";
import { money } from "@/lib/money";
import { playClink, primeSound } from "@/lib/sound";
import { Coin, Jar, JAR_HOLDS } from "./Coin";
import { GiveButton } from "./GiveButton";
import { Intro } from "./Intro";
import { ShareStreak } from "./ShareStreak";
import { QUOTES, quoteIndexFor } from "@/lib/quotes";
import { ReminderLink } from "./ReminderLink";
import { TabBar } from "./TabBar";

type Props = { charities: CharitySummary[]; ai?: boolean };

const DAILY_PACE_MAX = 100;
const STARTED_KEY = "daily-giving:started";
const ANSWERS_KEY = "daily-giving:answers";

const sum = (list: Gift[]) => Math.round(list.reduce((s, g) => s + g.amount, 0) * 100) / 100;
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

function shift(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

// Has this visitor already tapped past the intro in this tab?
function alreadyStarted(): boolean {
  try {
    return !!(sessionStorage.getItem(STARTED_KEY) || sessionStorage.getItem(ANSWERS_KEY));
  } catch {
    return false;
  }
}

// For recording the demo video only: /?demo=4 fills in a sample streak of that
// many days ending yesterday, and /?demo=reset clears the device. Nothing links here.
function useDemoLink(charities: CharitySummary[]) {
  useEffect(() => {
    const demo = new URLSearchParams(window.location.search).get("demo");
    if (!demo) return;
    window.history.replaceState(null, "", window.location.pathname);
    if (demo === "reset") {
      try {
        sessionStorage.clear();
      } catch {}
      update({ gifts: [], charityId: null });
      return window.location.replace(window.location.pathname); // start again from the first screen
    }
    const days = Math.floor(Number(demo));
    const best = [...charities].filter((c) => c.donateUrl).sort((a, b) => b.score - a.score || (b.programsPer100 ?? 0) - (a.programsPer100 ?? 0) || a.name.localeCompare(b.name))[0];
    if (!best || !(days >= 1 && days <= 120)) return;
    const now = new Date();
    const gifts = Array.from({ length: days }, (_, i) => ({ date: dayKey(shift(now, i - days)), charityId: best.id, amount: 5 }));
    update({ gifts, charityId: best.id });
  }, [charities]);
}

// How long until midnight on this device, when today's slot closes.
function timeLeft(now: Date): string {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const mins = Math.max(1, Math.ceil((end.getTime() - now.getTime()) / 60_000));
  if (mins < 60) return `${mins} ${mins === 1 ? "minute" : "minutes"} left`;
  const hours = Math.floor(mins / 60);
  return `${hours} ${hours === 1 ? "hour" : "hours"} left`;
}

export function Today({ charities }: Props) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // A first gift of the day confirmed on another screen opens the finale here.
  const celebrateId = useSyncExternalStore(subscribeCelebrate, getCelebrate, noCelebrate);
  const [started, setStarted] = useState(alreadyStarted);
  // The finale can be opened again from Today, without recording anything.
  const [replayId, setReplayId] = useState<string | null>(null);
  // The front page can be opened again from the name at the top of Today.
  const front = useSyncExternalStore(subscribeFront, getFront, noFront);
  const router = useRouter();
  const step = celebrateId || replayId ? "finale" : "idle";
  const heading = useRef<HTMLHeadingElement>(null);
  const backFromFinale = useRef(false);
  useDemoLink(charities);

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
      <main className="flex flex-1 flex-col px-6 pt-10">
        <div className="mt-auto">
          <TabBar current="/" />
        </div>
      </main>
    );
  }

  const { gifts, now } = snap;

  // The front page: one picture of the idea. It shows on a first visit, and
  // again whenever it is opened from the name on Today or from Back on the
  // first cause question. Before the first gift its button goes to the cause
  // question on Find; after that it just returns to Today.
  if (front || (gifts.length === 0 && !started)) {
    return (
      <Intro
        cta={gifts.length === 0 ? "Pick a cause to start" : "Back to today"}
        onStart={() => {
          if (gifts.length > 0) return closeFront();
          try {
            sessionStorage.setItem(STARTED_KEY, "1");
          } catch {}
          // The front page stays up until Find has taken over (Find closes it),
          // so Today does not flash in between.
          startTransition(() => {
            addTransitionType("nav-forward");
            setStarted(true);
            router.push("/find");
          });
        }}
      />
    );
  }

  const byId = (id: string | null) => (id ? charities.find((c) => c.id === id) : undefined);
  const nameOf = (id: string | null) => (id === LAUNCHGOOD_ID ? LAUNCHGOOD_NAME : byId(id)?.name);
  const last = byId(snap.charityId);
  const info = streak(gifts, now);
  const next = nextMark(info.count);
  const todayKey = dayKey(now);
  const todayNames = [...new Set(gifts.filter((g) => g.date === todayKey).map((g) => nameOf(g.charityId) ?? ""))].filter(Boolean);

  if (step === "finale") {
    return (
      <Finale
        gifts={gifts}
        now={now}
        charityName={nameOf(celebrateId ?? replayId) ?? "your charity"}
        onDone={() => {
          backFromFinale.current = true;
          clearCelebrate();
          setReplayId(null);
        }}
      />
    );
  }

  // A week of coin slots: the last four days, today, and the two days ahead.
  const given = new Set(gifts.map((g) => g.date));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = shift(now, i - 4);
    const key = dayKey(d);
    return { key, isToday: i === 4, ahead: i > 4, filled: given.has(key), label: d.toLocaleDateString("en-US", { weekday: "short" }), long: d.toLocaleDateString("en-US", { weekday: "long" }) };
  });
  const monthGifts = gifts.filter((g) => g.date.startsWith(todayKey.slice(0, 7)));
  const monthName = now.toLocaleDateString("en-US", { month: "long" });

  return (
    <main className="flex flex-1 flex-col px-6 pt-7">
      <div className="flex items-start justify-between">
        <h1 ref={heading} tabIndex={-1} className="flex items-end gap-3 outline-none">
          <span className="text-[96px] leading-[0.82] font-extrabold tracking-[-0.04em] text-flame-deep [font-stretch:75%]">{info.count}</span>
          <span className="mb-1.5 text-lg font-extrabold">{plural(info.count, "day", "days")} in a row</span>
        </h1>
        <button type="button" onClick={openFront} aria-label="Home, open the front page" className="-mt-3 -mr-1 inline-flex h-11 shrink-0 items-center gap-1.5 px-1 text-[15px] font-extrabold text-flame-deep underline underline-offset-4">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m3 11 9-8 9 8M5 10v10h14V10" />
          </svg>
          Home
        </button>
      </div>

      <m.ol aria-label="This week" className="mt-[clamp(14px,3dvh,28px)] flex justify-between" variants={staggered(0.05, 0.1)} initial="hidden" animate="show">
        {week.map((d) => (
          <li key={d.key} className="flex flex-col items-center gap-1.5">
            {d.filled ? (
              <m.span variants={reduce ? rise : { hidden: { scale: 0, rotate: -90 }, show: { scale: 1, rotate: 0, transition: { type: "spring", visualDuration: 0.4, bounce: 0.45 } } }}>
                <Coin size={42} />
              </m.span>
            ) : (
              <m.span
                className={`block size-[42px] rounded-full border-2 border-dashed ${d.isToday ? "border-flame-deep" : "border-locked-edge"}`}
                // Today's empty slot breathes until the coin goes in.
                animate={d.isToday && !reduce ? { scale: [1, 1.1, 1], backgroundColor: ["rgba(240,195,90,0)", "rgba(240,195,90,0.35)", "rgba(240,195,90,0)"] } : undefined}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
            <span className={`text-xs font-extrabold ${d.isToday ? "text-flame-deep" : "text-muted"}`} aria-hidden="true">
              {d.isToday ? "Today" : d.label}
            </span>
            <span className="sr-only">
              {d.isToday ? "Today" : d.long}: {d.filled ? "gave" : d.ahead ? "still to come" : d.isToday ? "not yet" : "no gift"}
            </span>
          </li>
        ))}
      </m.ol>
      <p className="mt-4 text-[15px] font-extrabold">
        {next ? `${next.left} more ${plural(next.left, "coin", "coins")} to your ${next.days} day mark` : info.count === 100 ? "You reached the 100 day mark." : "You are past the 100 day mark."}
      </p>

      <div className="flex flex-1 items-center justify-center gap-5 py-3">
        <Jar width={160} coins={monthGifts.length} className="h-[clamp(104px,22dvh,184px)] w-auto" />
        <p>
          <span className="block text-[68px] leading-[0.85] font-extrabold tracking-[-0.03em] [font-stretch:75%]">{money(sum(monthGifts))}</span>
          <span className="mt-2 block text-[15px] leading-snug text-muted">
            in your jar
            <br />
            for {monthName}
          </span>
        </p>
      </div>

      <div>
        {info.givenToday ? (
          <section>
            <p className="text-[17px] font-bold">Today&rsquo;s coin is in.</p>
            <p className="mt-1 text-sm text-muted">It went to {listNames(todayNames)}.</p>
            <p className="mt-1 flex flex-wrap gap-x-6">
              <button
                type="button"
                onClick={() => {
                  primeSound();
                  setReplayId(gifts.findLast((g) => g.date === todayKey)?.charityId ?? snap.charityId);
                }}
                className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge"
              >
                See today&rsquo;s coin drop again
              </button>
              <ReminderLink now={now} className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge" />
              <Link href="/find" className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
                Give to another charity
              </Link>
            </p>
          </section>
        ) : (
          <section>
            <p className="text-[15px] text-muted">
              {info.count > 0 ? (
                <>
                  <strong className="font-extrabold text-ink">{timeLeft(now)}</strong> to drop in today&rsquo;s coin.
                </>
              ) : (
                <>{gifts.length === 0 ? "Drop in your first coin to start your streak." : "Drop in today\u2019s coin to start a new streak."}</>
              )}
            </p>
            {last?.donateUrl ? (
              <>
                <div className="mt-3">
                  <GiveButton charity={last} label={`Give to ${last.name} again`} onGave={() => {}} />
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
                className="mt-3 flex h-[60px] w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white active:scale-[0.98]"
              >
                Pick a cause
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

// Where the little coins fly when the big one lands: [x, y, turn, size].
const BURST = Array.from({ length: 16 }, (_, i) => {
  const angle = (-170 + (i * 160) / 15) * (Math.PI / 180);
  const far = 95 + ((i * 53) % 80);
  return [Math.cos(angle) * far, Math.sin(angle) * far, (i % 2 ? 1 : -1) * (140 + i * 20), 12 + (i % 3) * 5];
});
// Then a few more fall past from the top of the screen: [left %, delay, size].
const RAIN = Array.from({ length: 12 }, (_, i) => [4 + ((i * 37) % 92), 0.15 + ((i * 7) % 10) * 0.07, 14 + (i % 3) * 6]);

function Finale({ gifts, now, charityName, onDone }: { gifts: Gift[]; now: Date; charityName: string; onDone: () => void }) {
  const quote = QUOTES[quoteIndexFor(now)];
  const info = streak(gifts, now);
  const next = nextMark(info.count);
  const monthGifts = gifts.filter((g) => g.date.startsWith(dayKey(now).slice(0, 7)));
  const monthTotal = sum(monthGifts);
  const amount = gifts[gifts.length - 1]?.amount ?? 0; // the gift just confirmed
  const monthName = now.toLocaleDateString("en-US", { month: "long" });
  const reduce = useReducedMotion();
  const rise = useRise();
  const title = useRef<HTMLHeadingElement>(null);
  useGreenChrome();
  // The count ticks up at the moment the coin lands in the jar.
  const [landed, setLanded] = useState(false);
  const still = reduce || landed;

  useEffect(() => {
    title.current?.focus();
    const t = setTimeout(() => {
      setLanded(true);
      playClink();
    }, 680);
    return () => clearTimeout(t);
  }, []);

  const shown = still ? info.count : info.count - 1;
  // The number shares its row with the jar, so longer counts are set smaller.
  const numberSize = info.count < 10 ? "text-[min(250px,58vw,30dvh)] [@media(max-height:720px)]:text-[min(250px,58vw,22dvh)]" : info.count < 100 ? "text-[min(180px,42vw,26dvh)] [@media(max-height:720px)]:text-[min(180px,42vw,20dvh)]" : "text-[min(128px,30vw,20dvh)]";
  const hitMark = MILESTONES.some((x) => x.kind === "days" && x.days === info.count);
  // The jar shows this month's coins; once it is full, the newest still drops in on top.
  const jarCoins = Math.min(monthGifts.length, JAR_HOLDS);

  return (
    <m.main
      variants={staggered(0.09, 0.75)}
      initial="hidden"
      animate="show"
      className="relative flex flex-1 flex-col overflow-hidden bg-flame-deep px-6 pt-[clamp(20px,5dvh,48px)] [@media(max-height:720px)]:pt-[clamp(16px,3dvh,48px)] pb-[clamp(12px,3dvh,28px)] text-white sm:rounded-[32px]"
    >
      {landed && !reduce && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {RAIN.map(([left, delay, size], i) => (
            <m.span
              key={i}
              className="absolute -top-8 block rounded-full border border-[var(--coin-line)] bg-coin"
              style={{ left: `${left}%`, width: size, height: size }}
              initial={{ y: 0, opacity: 0.9 }}
              animate={{ y: "110dvh", rotate: (i % 2 ? 1 : -1) * 300 }}
              transition={{ duration: 1.5 + (i % 4) * 0.2, ease: [0.4, 0, 0.9, 0.6], delay }}
            />
          ))}
        </div>
      )}
      <h1 ref={title} tabIndex={-1} className="text-lg font-bold outline-none">
        {info.count === 1 ? "Your streak has started" : hitMark ? `${info.count} day mark reached` : "You kept it going"}
      </h1>

      <div className="mt-[clamp(8px,2dvh,20px)] flex items-end justify-between gap-2">
        <p className={`relative -my-[0.1em] overflow-hidden py-[0.1em] leading-[0.82] font-extrabold tracking-[-0.04em] tabular-nums [font-stretch:75%] ${numberSize}`}>
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={shown}
              aria-hidden="true"
              className="block"
              initial={reduce ? false : { y: "70%", opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: "-70%", opacity: 0, transition: { duration: 0.16 } }}
              transition={{ type: "spring", visualDuration: 0.45, bounce: 0.55 }}
            >
              {shown}
            </m.span>
          </AnimatePresence>
          <span className="sr-only">{info.count}</span>
        </p>
        <div className="relative mb-1" aria-hidden="true">
          <m.div style={{ originY: 1 }} animate={landed && !reduce ? { scaleY: [1, 0.84, 1.05, 1], scaleX: [1, 1.1, 0.97, 1], rotate: [0, -3, 2, 0] } : undefined} transition={{ duration: 0.5 }}>
            <Jar width={138} coins={jarCoins} tone="dark" drop dropDelay={0.3} className="h-[clamp(96px,20dvh,159px)] w-auto [@media(max-height:720px)]:h-[clamp(88px,16dvh,159px)]" />
          </m.div>
          {landed && !reduce &&
            BURST.map(([x, y, turn, size], i) => (
              <m.span
                key={i}
                className="absolute top-1/3 left-1/2 block rounded-full border border-[var(--coin-line)] bg-coin"
                style={{ width: size, height: size, marginLeft: -size / 2 }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                animate={{ x: [0, x, x * 1.15], y: [0, y, y + 110], opacity: [1, 1, 0], scale: 1, rotate: turn }}
                transition={{ duration: 0.95, ease: "easeOut", times: [0, 0.4, 1], delay: (i % 4) * 0.03 }}
              />
            ))}
        </div>
      </div>
      <m.p variants={rise} className="mt-3 text-[28px] leading-tight font-extrabold">{plural(info.count, "day", "days")} in a row</m.p>
      <m.p variants={rise} className="mt-4 text-lg leading-snug">
        Your {money(amount)} went to {charityName}.
        {/* A yearly pace only makes sense for an everyday amount, not a one-off zakat payment. */}
        {amount <= DAILY_PACE_MAX && <> At {money(amount)} a day, that&rsquo;s {money(amount * 365)} a year.</>}
      </m.p>
      {/* One quiet line a day, shown only after a gift. The source link is padded out to a full tap target. */}
      <m.p variants={rise} className="mt-3 text-[15px] leading-snug text-mist [@media(max-height:720px)]:mt-2 [@media(max-height:600px)]:hidden">
        {quote.text}{" "}
        <a href={quote.href} target="_blank" rel="noreferrer" className="-my-3 inline-block py-3 font-bold whitespace-nowrap underline underline-offset-2">
          {quote.source}
        </a>
      </m.p>

      <m.div variants={rise} className="mt-[clamp(14px,3dvh,28px)] flex gap-9 [@media(max-height:720px)]:mt-3 [@media(max-height:600px)]:hidden">
        <div>
          <p className="text-[52px] leading-[0.85] font-extrabold [font-stretch:75%]">{money(monthTotal)}</p>
          <p className="mt-1.5 text-sm">in your jar for {monthName}</p>
        </div>
        {next && (
          <div>
            <p className="text-[52px] leading-[0.85] font-extrabold [font-stretch:75%]">{next.left}</p>
            <p className="mt-1.5 text-sm">
              {plural(next.left, "coin", "coins")} to your {next.days} day mark
            </p>
          </div>
        )}
      </m.div>

      <m.div variants={rise} className="mt-auto pt-[clamp(10px,3dvh,32px)]">
        <p className="text-center">
          <ReminderLink now={now} className="inline-flex min-h-11 items-center text-[17px] font-bold underline underline-offset-4" />
        </p>
        <p className="mb-2 text-center [@media(max-height:600px)]:hidden">
          <ShareStreak days={info.count} className="inline-flex min-h-11 items-center text-[17px] font-bold underline underline-offset-4" />
        </p>
        <button
          type="button"
          onClick={onDone}
          className="flex h-[60px] w-full items-center justify-center rounded-2xl bg-white text-xl font-extrabold text-flame-deep active:scale-[0.98]"
        >
          Done
        </button>
      </m.div>
    </m.main>
  );
}
