"use client";

import Link from "next/link";
import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CharitySummary } from "@/lib/charities";
import { EASE } from "@/lib/motion";
import { REGIONS, regionLabel } from "@/lib/regions";
import { GiveButton } from "./GiveButton";
import { CountUp } from "./MotionBits";

// Everyday words people type, mapped to the causes in the charity table.
const WORDS: Record<string, string[]> = {
  gaza: ["gaza", "palestine", "palestinian", "palestinians"],
  food: ["food", "hunger", "hungry", "meals", "feed", "feeding"],
  water: ["water", "wells", "well", "clean water", "thirst"],
  orphans: ["orphans", "orphan", "sponsor"],
  children: ["children", "child", "kids", "kid", "babies"],
  medical: ["medical", "medicine", "health", "doctors", "doctor", "hospital", "hospitals"],
  "emergency relief": ["emergency", "relief", "disaster", "earthquake", "flood", "floods", "war", "crisis"],
  refugees: ["refugees", "refugee", "displaced"],
  education: ["education", "school", "schools", "learning", "literacy", "students"],
  "local us need": ["usa", "us", "america", "american", "local"],
  housing: ["housing", "homeless", "shelter", "homes"],
  poverty: ["poverty", "poor", "cash"],
  women: ["women", "woman", "mothers", "girls"],
  syria: ["syria", "syrian"],
};

const norm = (t: string) => t.toLowerCase().trim().replace(/\s+/g, " ");

function causeMatches(raw: string, q: string): boolean {
  const cause = norm(raw);
  if (cause.startsWith(q) || q.includes(cause)) return true;
  const words = WORDS[cause] ?? [];
  return q.length >= 2 && words.some((w) => w.startsWith(q) || q.split(" ").includes(w));
}

const takesZakat = (s: string) => s === "policy" || s === "accepts";

// Best grade first; among equal grades, the bigger share spent on programs.
const rank = (a: CharitySummary, b: CharitySummary) =>
  b.score - a.score || (b.programsPer100 ?? 0) - (a.programsPer100 ?? 0) || a.name.localeCompare(b.name);

type Step = "what" | "where" | "zakat" | "results";
const ORDER: Step[] = ["what", "where", "zakat", "results"];
const SHORT: Step[] = ["what", "zakat", "results"];

// Causes that already name a place, so asking "where" again adds nothing.
const PLACES = new Set(["gaza", "syria"]);

function filterBy(list: CharitySummary[], q: string, region: string | null, zakat: boolean | null) {
  const causes = new Set(list.flatMap((c) => c.causes));
  const hit = q ? [...causes].filter((x) => causeMatches(x, q)) : [];
  return {
    hit,
    list: list
      .filter((c) => !q || c.causes.some((x) => hit.includes(x)) || norm(c.name).includes(q))
      .filter((c) => !region || c.regions.includes(region))
      .filter((c) => !zakat || takesZakat(c.zakatStatus))
      .sort(rank),
  };
}

// Skip "where" when the cause is a place, or when no region would narrow the list.
function skipsWhere(list: CharitySummary[], q: string): boolean {
  const { hit, list: byCause } = filterBy(list, q, null, null);
  if (hit.length > 0 && hit.every((x) => PLACES.has(norm(x)))) return true;
  return !REGIONS.some((r) => {
    const n = byCause.filter((c) => c.regions.includes(r.key)).length;
    return n > 0 && n < byCause.length;
  });
}

type AiPick = { id: string; why: string | null };
type Answers = { step: Step; query: string; region: string | null; zakat: boolean | null; ai?: AiPick[] | null };

// Asks the server to match what the person typed. Null means "use keyword search".
async function aiMatch(query: string): Promise<{ picks: AiPick[]; zakat: boolean } | null> {
  try {
    const res = await fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return null;
    const out = await res.json();
    return Array.isArray(out?.picks) && out.picks.length > 0 ? out : null;
  } catch {
    return null;
  }
}
const ANSWERS_KEY = "daily-giving:answers";

function readAnswers(): Answers | null {
  try {
    const a = JSON.parse(sessionStorage.getItem(ANSWERS_KEY) ?? "null");
    return a && ORDER.includes(a.step) && typeof a.query === "string" ? a : null;
  } catch {
    return null;
  }
}

function saveAnswers(a: Answers | null) {
  try {
    if (a) sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(a));
    else sessionStorage.removeItem(ANSWERS_KEY);
  } catch {}
}

type FinderProps = {
  charities: CharitySummary[];
  // Whether the server can match free text with AI. Without it, Find uses keywords only.
  ai?: boolean;
  intro?: boolean;
  // Passed to the give button. Without it, a confirmed gift goes to Today.
  onGave?: (firstToday: boolean) => void;
};

export function Finder({ charities, ai: aiOn = false, intro, onGave }: FinderProps) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<Step>("what");
  const [dir, setDir] = useState(1);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<string | null>(null);
  const [zakat, setZakat] = useState<boolean | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<Step>("what");
  const inputId = useId();
  const q = norm(query);
  const [epoch, setEpoch] = useState(0);
  const [ai, setAi] = useState<AiPick[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [missed, setMissed] = useState(false);
  const restored = useRef(false);

  // Bring back the answers after a trip to a charity page, without replaying the slide.
  useLayoutEffect(() => {
    const saved = readAnswers();
    restored.current = true;
    if (!saved) return;
    // Session storage only exists in the browser, so this has to wait until after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(saved.query);
    setRegion(saved.region);
    setZakat(saved.zakat);
    setAi(saved.ai ?? null);
    setStep(saved.step);
    shown.current = saved.step;
    setEpoch((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    saveAnswers(step === "what" && !query ? null : { step, query, region, zakat, ai });
  }, [step, query, region, zakat, ai]);

  // Move focus to each new question so keyboard and screen reader users follow along.
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    heading.current?.focus();
  }, [step]);

  const causes = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of charities) for (const x of c.causes) n.set(x, (n.get(x) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([x]) => x);
  }, [charities]);

  const byCause = useMemo(() => filterBy(charities, q, null, null).list, [charities, q]);
  const { hit, list: matches } = useMemo(() => filterBy(charities, q, region, zakat), [charities, q, region, zakat]);

  const skipWhere = useMemo(() => skipsWhere(charities, q), [charities, q]);
  const flow = skipWhere ? SHORT : ORDER;
  const questions = flow.length - 1;
  const at = Math.max(0, flow.indexOf(step));

  function go(next: Step, forQuery = q) {
    if (next === "where" && skipsWhere(charities, forQuery)) {
      setRegion(null);
      next = "zakat";
    }
    setDir(ORDER.indexOf(next) >= ORDER.indexOf(step) ? 1 : -1);
    setStep(next);
  }
  const back = () => {
    const prev = ai && step === "results" ? "what" : flow[Math.max(0, at - 1)];
    setDir(-1);
    setStep(prev);
  };

  // AI picks keep the model's order (best fit first); keyword results are best grade first.
  const shownList = ai
    ? ai.map((p) => charities.find((c) => c.id === p.id)).filter((c): c is CharitySummary => !!c)
    : matches;
  const why = (id: string) => ai?.find((p) => p.id === id)?.why ?? null;
  const pick = shownList.find((c) => c.donateUrl) ?? null;
  const rest = shownList.filter((c) => c !== pick);

  async function submitWhat() {
    if (!q) return go("where");
    if (!aiOn) {
      if (byCause.length > 0) go("where");
      return;
    }
    setSearching(true);
    const found = await aiMatch(query.trim());
    setSearching(false);
    if (found) {
      setAi(found.picks);
      setRegion(null);
      setZakat(found.zakat ? true : null);
      go("results");
    } else if (byCause.length > 0) {
      setAi(null);
      go("where");
    } else {
      setMissed(true);
    }
  }
  const causeWords = !q ? "any cause" : hit.length === 1 && pick?.causes.includes(hit[0]) ? hit[0] : `“${query.trim()}”`;
  const summary = ai
    ? `“${query.trim()}”`
    : [q ? causeWords : "Every cause", region ? `in ${regionLabel(region)}` : ""].filter(Boolean).join(" ") + (zakat ? ", for zakat" : "");

  const slide = reduce ? 0 : 24;
  const titleCls = "text-[28px] leading-tight font-extrabold outline-none";
  const row =
    "flex min-h-14 w-full items-center justify-between gap-3 border-b-2 border-hairline py-3 text-left text-[17px] font-bold transition-colors hover:bg-desk active:bg-desk sm:-mx-3 sm:px-3";

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex h-11 items-center justify-between">
        {step !== "what" ? (
          <button type="button" onClick={back} className="-ml-1 inline-flex h-11 items-center gap-1 px-1 text-[15px] font-semibold text-give-edge">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back
          </button>
        ) : intro ? (
          <span className="text-[17px] font-extrabold text-flame-deep">Daily giving</span>
        ) : (
          <span />
        )}
        {step !== "results" && (
          <span className="flex gap-1.5" aria-label={`Question ${at + 1} of ${questions}`} role="img">
            {Array.from({ length: questions }, (_, i) => (
              <m.span
                key={i}
                className="h-1.5 rounded-full"
                animate={{ width: i === at ? 22 : 8, backgroundColor: i <= at ? "#c2410c" : "#e6e8eb" }}
                transition={{ duration: 0.25, ease: EASE }}
              />
            ))}
          </span>
        )}
      </div>

      <AnimatePresence key={epoch} mode="wait" initial={false} custom={dir}>
        <m.section
          key={step}
          custom={dir}
          initial={{ opacity: 0, x: dir * slide }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -dir * slide }}
          transition={{ duration: 0.22, ease: EASE }}
          className="mt-3 flex flex-1 flex-col"
        >
          {step === "what" && (
            <form
              className="flex flex-1 flex-col"
              onSubmit={(e) => {
                e.preventDefault();
                if (!searching) submitWhat();
              }}
            >
              {intro && (
                <p className="text-[15px] leading-snug text-muted">
                  Give a few dollars a day and build the habit. All {charities.length} charities here are graded from their own tax returns.
                </p>
              )}
              <h1 ref={heading} tabIndex={-1} className={`${intro ? "mt-2" : ""} ${titleCls}`}>
                <label htmlFor={inputId}>What do you want to give to?</label>
              </h1>
              <div className="relative mt-4">
                <svg className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  id={inputId}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setAi(null);
                    setMissed(false);
                  }}
                  placeholder="Medicine, water, orphans"
                  autoComplete="off"
                  enterKeyHint="next"
                  className="h-13 w-full rounded-xl border-2 border-locked-edge bg-page pr-3 pl-11 text-[17px] placeholder:text-muted focus:border-flame-deep"
                />
              </div>
              {q && (
                <p className="mt-2 text-sm text-muted" aria-live="polite">
                  {missed
                    ? "Nothing in our list matches that yet. Try a cause like water or orphans."
                    : byCause.length === 0 && !aiOn
                    ? "Nothing in our list matches that yet. Try a cause like water or orphans."
                    : byCause.length === 0
                    ? "Describe it in your own words and we\u2019ll look for a fit."
                    : `${byCause.length} ${byCause.length === 1 ? "charity matches" : "charities match"}`}
                </p>
              )}
              {!q && (
                <ul className="mt-5" aria-label="Popular causes">
                  {causes.slice(0, 6).map((x) => (
                    <li key={x}>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery(x);
                          setAi(null);
                          go("where", norm(x));
                        }}
                        className={`${row} first-letter:uppercase`}
                      >
                        <span className="first-letter:uppercase">{x}</span>
                        <svg className="text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {q ? (
                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={searching || (!aiOn && byCause.length === 0)}
                    aria-busy={searching}
                    className="flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none disabled:bg-locked-edge disabled:shadow-none"
                  >
                    {searching ? "Finding matches" : aiOn ? "Find matches" : "Next"}
                  </button>
                </div>
              ) : (
                <button type="submit" className="mt-3 mb-2 inline-flex h-11 w-fit items-center text-[15px] font-semibold text-give-edge">
                  Skip, show every charity
                </button>
              )}
            </form>
          )}

          {step === "where" && (
            <>
              <h1 ref={heading} tabIndex={-1} className={titleCls}>
                Where should it help?
              </h1>
              <p className="mt-2 text-[15px] text-muted">From where each charity reports spending in its tax return.</p>
              <ul className="mt-4">
                {[{ key: null, label: "Anywhere", hint: "Show every match" }, ...REGIONS].map((r) => {
                  const n = r.key ? byCause.filter((c) => c.regions.includes(r.key!)).length : byCause.length;
                  if (n === 0) return null;
                  return (
                    <li key={r.key ?? "any"}>
                      <button
                        type="button"
                        onClick={() => {
                          setRegion(r.key);
                          go("zakat");
                        }}
                        className={row}
                      >
                        <span>
                          <span className="block">{r.label}</span>
                          <span className="block text-[13px] font-normal text-muted">{r.hint}</span>
                        </span>
                        <span className="shrink-0 text-[15px] font-semibold text-muted">{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {step === "zakat" && (
            <>
              <h1 ref={heading} tabIndex={-1} className={titleCls}>
                Is this your zakat?
              </h1>
              <ul className="mt-4">
                {[
                  { v: true, label: "Yes, it's zakat", hint: "Only charities that say they accept zakat" },
                  { v: false, label: "No", hint: "Show every match" },
                ].map((o) => (
                  <li key={String(o.v)}>
                    <button
                      type="button"
                      onClick={() => {
                        setZakat(o.v);
                        go("results");
                      }}
                      className={row}
                    >
                      <span>
                        <span className="block">{o.label}</span>
                        <span className="block text-[13px] font-normal text-muted">{o.hint}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {step === "results" && (
            <>
              <p className="text-sm font-bold text-muted first-letter:uppercase">{summary}</p>
              {pick ? (
                <>
                  <p className="mt-3 text-sm font-bold text-flame-deep">{ai ? "Best fit" : "Best grade"}</p>
                  <h1 ref={heading} tabIndex={-1} className={`mt-1 ${titleCls}`}>
                    {pick.name}
                  </h1>
                  {why(pick.id) && <p className="mt-2 text-[17px] leading-snug">{why(pick.id)}</p>}
                  <div className="mt-3 flex gap-8">
                    <div>
                      <m.p
                        className="origin-bottom-left text-[56px] leading-[0.9] font-extrabold text-flame-deep [font-stretch:75%]"
                        initial={reduce ? false : { scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", visualDuration: 0.35, bounce: 0.3, delay: 0.1 }}
                      >
                        {pick.letter}
                      </m.p>
                      <p className="mt-1 text-[13px] text-muted">grade</p>
                    </div>
                    <div>
                      <p className="text-[56px] leading-[0.9] font-extrabold [font-stretch:75%]">
                        {pick.programsPer100 === null ? "Not available" : <CountUp value={pick.programsPer100} format="percent" delay={0.15} />}
                      </p>
                      <p className="mt-1 text-[13px] text-muted">spent on programs</p>
                    </div>
                  </div>
                  <p className="mt-3 text-[13px] text-muted">
                    From its tax return for the {pick.fiscalYear}.{" "}
                    <Link href={`/charity/${pick.id}`} className="font-semibold text-give-edge underline underline-offset-2">
                      Full breakdown
                    </Link>
                  </p>
                  {zakat && (
                    <p className="mt-2 text-[15px]">
                      {pick.zakatStatus === "policy" ? "Publishes a zakat policy." : "Says on its website that it accepts zakat."}
                      {pick.zakatLimit && <span className="font-bold"> {pick.zakatLimit}</span>}
                    </p>
                  )}
                  <div className="mt-5">
                    <GiveButton charity={pick} label={`Give to ${pick.name}`} onGave={onGave} />
                  </div>
                </>
              ) : (
                <>
                  <h1 ref={heading} tabIndex={-1} className={`mt-2 ${titleCls}`}>
                    No match yet
                  </h1>
                  <p className="mt-2 text-[15px]">None of our graded charities fit all three answers.</p>
                  <button type="button" onClick={() => go("what")} className="mt-4 inline-flex h-11 w-fit items-center text-[15px] font-semibold text-give-edge underline underline-offset-2">
                    Change my answers
                  </button>
                </>
              )}

              {rest.length > 0 && (
                <section className="mt-8">
                  <div className="flex items-end justify-between gap-4 border-b-2 border-hairline pb-1 text-sm font-bold text-muted">
                    <h2>{ai ? "Also a good fit" : "Other matches, best grade first"}</h2>
                    <p className="shrink-0 text-[12px]" aria-hidden="true">
                      Programs<span className="ml-4 inline-block w-9 text-right">Grade</span>
                    </p>
                  </div>
                  <m.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.03 } } }}>
                    {rest.map((c) => (
                      <m.li
                        key={c.id}
                        variants={{ hidden: { opacity: 0, y: reduce ? 0 : 6 }, show: { opacity: 1, y: 0 } }}
                        className="border-b-2 border-hairline"
                      >
                        <Link href={`/charity/${c.id}`} className="flex min-h-14 items-center gap-4 py-2.5 transition-colors hover:bg-desk sm:-mx-3 sm:px-3">
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-bold">{c.name}</span>
                            {why(c.id) && <span className="block text-[13px] text-muted">{why(c.id)}</span>}
                          </span>
                          <span className="shrink-0 text-[15px] text-muted">
                            {c.programsPer100 === null ? "Not available" : <><span className="sr-only">Programs </span>{c.programsPer100}%</>}
                          </span>
                          <span className="w-9 shrink-0 text-right text-[22px] leading-none font-extrabold [font-stretch:75%]">
                            <span className="sr-only">Grade </span>
                            {c.letter}
                          </span>
                        </Link>
                      </m.li>
                    ))}
                  </m.ul>
                  <p className="mt-3 text-[13px] text-muted">
                    A grade counts five things from the tax return, not only the share spent on programs.{" "}
                    <Link href="/how-we-grade" className="font-semibold text-give-edge underline underline-offset-2">
                      How we grade
                    </Link>
                  </p>
                </section>
              )}

              <p className="mt-4 mb-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setRegion(null);
                    setZakat(null);
                    setAi(null);
                    go("what");
                  }}
                  className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge"
                >
                  Start over
                </button>
              </p>
            </>
          )}
        </m.section>
      </AnimatePresence>
    </div>
  );
}
