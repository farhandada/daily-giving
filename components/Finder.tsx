"use client";

import Link from "next/link";
import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, ViewTransition } from "react";
import type { CharitySummary } from "@/lib/charities";
import { closeFront, openFront } from "@/lib/front";
import { LAUNCHGOOD_ID, LAUNCHGOOD_NAME, launchgoodLabel, launchgoodUrl } from "@/lib/launchgood";
import { EASE } from "@/lib/motion";
import { REGIONS, regionLabel } from "@/lib/regions";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/streak";
import { Coin, GradeCoin, Jar } from "./Coin";
import { GiveButton } from "./GiveButton";
import { Steps } from "./Steps";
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

// The causes offered as buttons: each is a cause tag in the charity table,
// shown under a plainer name. A tag no charity carries is left out.
const TILES = [
  { tag: "food", label: "Food" },
  { tag: "water", label: "Clean water" },
  { tag: "medical", label: "Medical care" },
  { tag: "housing", label: "Shelter" },
  { tag: "orphans", label: "Orphans" },
  { tag: "children", label: "Children" },
  { tag: "education", label: "Education" },
  { tag: "refugees", label: "Refugees" },
];
// Gaza is a place, so it is offered with the places. It filters on the
// charity table's own Gaza tag, not on a region from the tax return.
const GAZA = "gaza";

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

// Two questions, then the answer: the cause, the place, the best match.
// Zakat is a filter on the results.
type Step = "what" | "where" | "results";
const ORDER: Step[] = ["what", "where", "results"];

function filterBy(list: CharitySummary[], q: string, region: string | null, zakat: boolean | null) {
  const causes = new Set(list.flatMap((c) => c.causes));
  // A charity's own name wins over the cause words inside it: "Islamic Relief
  // USA" should find that charity, not every charity tagged relief or US.
  // A plain cause word such as "water" or "relief" still searches by cause.
  const isCauseWord = [...causes].some((x) => norm(x) === q || (WORDS[norm(x)] ?? []).includes(q));
  const byName = q.length >= 3 && !isCauseWord ? list.filter((c) => norm(c.name).includes(q)) : [];
  const hit = q && byName.length === 0 ? [...causes].filter((x) => causeMatches(x, q)) : [];
  return {
    hit,
    list: (byName.length > 0 ? byName : list)
      .filter((c) => !q || byName.length > 0 || c.causes.some((x) => hit.includes(x)) || norm(c.name).includes(q))
      .filter((c) => !region || (region === GAZA ? c.causes.includes("Gaza") : c.regions.includes(region)))
      .filter((c) => !zakat || takesZakat(c.zakatStatus))
      .sort(rank),
  };
}

type AiPick = { id: string; why: string | null };
type Answers = { step: Step; query: string; tile?: string | null; region: string | null; zakat: boolean | null; ai?: AiPick[] | null };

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
    if (!a || !ORDER.includes(a.step) || typeof a.query !== "string") return null;
    // A place this app does not offer would leave the results empty with no way to clear it.
    if (a.region != null && a.region !== GAZA && !REGIONS.some((r) => r.key === a.region)) return null;
    if (a.ai != null && !Array.isArray(a.ai)) return null;
    return a;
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
  // Passed to the give button. Without it, a confirmed gift goes to Today.
  onGave?: (firstToday: boolean) => void;
};

export function Finder({ charities, ai: aiOn = false, onGave }: FinderProps) {
  const router = useRouter();
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // Back on the cause question returns to the front page, before and after the first gift.
  const onHome = snap
    ? () => {
        openFront();
        router.push("/", { transitionTypes: ["nav-back"] });
      }
    : undefined;
  const reduce = useReducedMotion();
  const [step, setStep] = useState<Step>("what");
  const [dir, setDir] = useState(1);
  const [query, setQuery] = useState("");
  // A cause picked by tapping a button. Kept apart from what was typed, so
  // going back shows the buttons again with an empty search box.
  const [tile, setTile] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [zakat, setZakat] = useState<boolean | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<Step>("what");
  const inputId = useId();
  const q = norm(tile ?? query);
  const [epoch, setEpoch] = useState(0);
  const [ai, setAi] = useState<AiPick[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [missed, setMissed] = useState(false);
  const restored = useRef(false);
  // Which give step is open on the results, so the other button steps aside.
  const [askingFor, setAskingFor] = useState<"pick" | "launchgood" | null>(null);

  // Bring back the answers after a trip to a charity page, without replaying the slide.
  useLayoutEffect(() => {
    const saved = readAnswers();
    restored.current = true;
    if (!saved) return;
    // Session storage only exists in the browser, so this has to wait until after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuery(saved.query);
    setTile(saved.tile ?? null);
    setRegion(saved.region);
    setZakat(saved.zakat);
    setAi(saved.ai ?? null);
    setStep(saved.step);
    shown.current = saved.step;
    setEpoch((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    saveAnswers(step === "what" && !query ? null : { step, query, tile, region, zakat, ai });
  }, [step, query, tile, region, zakat, ai]);

  // Arriving here from the front page: Find has taken over, so close it.
  useEffect(() => closeFront(), []);

  // Move focus to each new question so keyboard and screen reader users follow along.
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    heading.current?.focus();
  }, [step]);

  const tiles = useMemo(() => TILES.filter((t) => charities.some((c) => c.causes.some((x) => norm(x) === t.tag))), [charities]);

  const byCause = useMemo(() => filterBy(charities, q, null, null).list, [charities, q]);
  const { hit, list: matches } = useMemo(() => filterBy(charities, q, region, zakat), [charities, q, region, zakat]);

  function go(next: Step) {
    setDir(ORDER.indexOf(next) >= ORDER.indexOf(step) ? 1 : -1);
    setStep(next);
  }
  // Only offer places that some charity for this cause reports working in.
  const placesFor = (cause: string) => {
    const forCause = filterBy(charities, cause, null, null).list;
    return [
      ...(forCause.some((c) => c.causes.includes("Gaza")) ? [{ key: GAZA, label: "Gaza" }] : []),
      ...REGIONS.filter((r) => forCause.some((c) => c.regions.includes(r.key))),
    ];
  };
  const places: { key: string; label: string }[] = placesFor(q);
  // The place question is asked for a picked or typed cause. AI results and
  // "Show every charity" skip it.
  const askedWhere = !ai && !!q && places.length > 1;
  const back = () => {
    setAskingFor(null);
    if (step === "results" && askedWhere) return go("where");
    setTile(null);
    setRegion(null);
    go("what");
  };
  const clearFilters = () => {
    setRegion(null);
    setZakat(null);
  };

  // AI picks keep the model's order (best fit first); keyword results are best grade first.
  const shownList = ai
    ? ai.map((p) => charities.find((c) => c.id === p.id)).filter((c): c is CharitySummary => !!c)
    : matches;
  const why = (id: string) => ai?.find((p) => p.id === id)?.why ?? null;
  // The top spot goes to the best one you can give to from here. If none has a
  // confirmed donation page, the best match still shows, and its give button says so.
  const pick = shownList.find((c) => c.donateUrl) ?? shownList[0] ?? null;
  const passedOver = pick !== null && pick !== shownList[0];
  const rest = shownList.filter((c) => c !== pick);

  async function submitWhat() {
    if (!q) return go("results");
    if (!aiOn) {
      if (byCause.length > 0) go(places.length > 1 ? "where" : "results");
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
      go(places.length > 1 ? "where" : "results");
    } else {
      setMissed(true);
    }
  }
  const tileLabel = TILES.find((t) => t.tag === tile)?.label ?? null;
  const placeName = (r: string) => (r === GAZA ? "Gaza" : `${["us", "middle-east"].includes(r) ? "the " : ""}${regionLabel(r)}`);
  const causeWords = tileLabel ? tileLabel : !q ? "any cause" : hit.length === 1 && pick?.causes.includes(hit[0]) ? hit[0] : `“${query.trim()}”`;
  const summary = ai
    ? `“${query.trim()}”`
    : [q ? causeWords : "Every cause", region ? `in ${placeName(region)}` : ""].filter(Boolean).join(" ") + (zakat ? ", for zakat" : "");

  const slide = reduce ? 0 : 24;
  const titleCls = "text-[28px] leading-tight font-bold tracking-[-0.02em] outline-none";
  const tileCls =
    "flex min-h-[60px] w-full items-center rounded-2xl border-[1.5px] border-ink bg-page px-4 text-left text-[17px] leading-tight font-bold transition-colors hover:bg-desk active:bg-mist";

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex h-11 items-center justify-between">
        {step !== "what" || onHome ? (
          <button type="button" onClick={step !== "what" ? back : onHome} className="-ml-1 inline-flex h-11 items-center gap-1 px-1 text-[15px] font-semibold text-give-edge">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            {step === "what" ? "Home" : "Back"}
          </button>
        ) : (
          <span />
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
          {askingFor === null && <Steps at={step === "what" ? 1 : step === "where" ? 2 : 3} />}
          {step === "what" && (
            <form
              className="flex flex-1 flex-col"
              onSubmit={(e) => {
                e.preventDefault();
                if (!searching) submitWhat();
              }}
            >
              <h1 ref={heading} tabIndex={-1} className={titleCls}>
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
                  placeholder={aiOn ? "Ask AI: orphans in Gaza" : "Medicine, water, orphans"}
                  autoComplete="off"
                  enterKeyHint={aiOn ? "search" : "next"}
                  className="h-13 w-full rounded-xl border-[1.5px] border-ink bg-page pr-3 pl-11 text-[17px] font-bold placeholder:font-normal placeholder:text-muted focus:border-flame-deep"
                />
              </div>
              {q && (
                <p className="mt-2 text-sm text-muted" aria-live="polite">
                  {missed
                    ? "Nothing in our list matches that yet. Try a cause like water or orphans."
                    : byCause.length === 0 && !aiOn
                    ? "Nothing in our list matches that yet. Try a cause like water or orphans."
                    : aiOn
                    ? "AI picks the best fit from our graded charities. It never writes a number."
                    : `${byCause.length} ${byCause.length === 1 ? "charity matches" : "charities match"}`}
                </p>
              )}
              {!q && (
                <m.ul
                  className="mt-5 grid grid-cols-2 gap-3"
                  aria-label="Causes"
                  initial="hidden"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.03, delayChildren: 0.03 } } }}
                >
                  {tiles.map((t) => (
                    <m.li
                      key={t.tag}
                      variants={{
                        hidden: { opacity: 0, y: reduce ? 0 : 10 },
                        show: { opacity: 1, y: 0, transition: { type: "spring", visualDuration: 0.28, bounce: 0.2 } },
                      }}
                    >
                      <m.button
                        type="button"
                        whileTap={reduce ? undefined : { scale: 0.95 }}
                        transition={{ type: "spring", visualDuration: 0.18, bounce: 0.3 }}
                        onClick={() => {
                          setTile(t.tag);
                          setAi(null);
                          clearFilters();
                          go(placesFor(t.tag).length > 1 ? "where" : "results");
                        }}
                        className={tileCls}
                      >
                        {t.label}
                      </m.button>
                    </m.li>
                  ))}
                </m.ul>
              )}
              {q ? (
                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={searching || (!aiOn && byCause.length === 0)}
                    aria-busy={searching}
                    className="flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white active:scale-[0.98] disabled:bg-locked-edge"
                  >
                    {searching ? "Finding your match" : aiOn ? "Find my match" : "Next"}
                  </button>
                </div>
              ) : (
                <button type="submit" className="mt-4 mb-2 inline-flex h-11 w-fit items-center text-[15px] font-semibold text-give-edge">
                  Show every charity
                </button>
              )}
            </form>
          )}

          {step === "where" && (
            <>
              <h1 ref={heading} tabIndex={-1} className={titleCls}>
                Where should it help?
              </h1>
              <p className="mt-1 text-sm font-bold text-muted first-letter:uppercase">{causeWords}</p>
              <ul className="mt-5 grid grid-cols-2 gap-3" aria-label="Places">
                {[{ key: "", label: "Anywhere" }, ...places].map((p) => (
                  <li key={p.key} className={p.label.length > 20 ? "col-span-2" : undefined}>
                    <m.button
                      type="button"
                      whileTap={reduce ? undefined : { scale: 0.95 }}
                      transition={{ type: "spring", visualDuration: 0.18, bounce: 0.3 }}
                      onClick={() => {
                        setRegion(p.key || null);
                        go("results");
                      }}
                      className={tileCls}
                    >
                      {p.label}
                    </m.button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {step === "results" && (
            <>
              <p className="text-sm font-bold text-muted first-letter:uppercase">{summary}</p>
              {!ai && (
                <div className="mt-3 flex items-center gap-3">
                  <label className="flex h-11 flex-1 cursor-pointer items-center gap-2.5 text-[15px] font-bold">
                    <input
                      type="checkbox"
                      checked={!!zakat}
                      onChange={(e) => setZakat(e.target.checked ? true : null)}
                      className="size-6 shrink-0 accent-[var(--flame-deep)]"
                    />
                    Zakat only
                  </label>
                  {places.length > 1 && !askedWhere && (
                    <select
                      aria-label="Where it helps"
                      value={region ?? ""}
                      onChange={(e) => setRegion(e.target.value || null)}
                      className="h-11 max-w-[58%] min-w-0 flex-1 rounded-xl border-[1.5px] border-ink bg-page px-2 text-[15px] font-bold"
                    >
                      <option value="">Anywhere</option>
                      {places.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
              {pick ? (
                <>
                  <p className="mt-3 text-sm font-bold text-flame-deep">{ai ? (passedOver ? "A good fit, picked by AI" : "Best fit, picked by AI") : passedOver ? "Best grade you can give to here" : "Best grade"}</p>
                  <h1 ref={heading} tabIndex={-1} className={`mt-1 ${titleCls}`}>
                    {pick.name}
                  </h1>
                  {why(pick.id) && <p className="mt-2 text-[17px] leading-snug">{why(pick.id)}</p>}
                  <div className="mt-4 flex items-center gap-5">
                    <ViewTransition name={`grade-${pick.id}`} share="coin" default="none">
                      <span className="block">
                        <GradeCoin letter={pick.letter} size={104} />
                      </span>
                    </ViewTransition>
                    <div>
                      <p className="text-[64px] leading-[0.85] font-extrabold tracking-[-0.03em] [font-stretch:75%]">
                        {pick.programsPer100 === null ? <span className="text-[28px] leading-tight tracking-normal">Not available</span> : <CountUp value={pick.programsPer100} format="percent" delay={0.25} />}
                      </p>
                      <p className="mt-1.5 text-[15px] text-muted">spent on programs</p>
                    </div>
                  </div>
                  <p className="mt-3 text-[13px] text-muted">
                    Tax return, {pick.fiscalYear}.{" "}
                    <Link href={`/charity/${pick.id}`} transitionTypes={["nav-forward"]} className="font-semibold text-give-edge underline underline-offset-2">
                      Full breakdown
                    </Link>
                  </p>
                  {zakat && (
                    <p className="mt-2 text-[15px]">
                      {pick.zakatStatus === "policy" ? "Publishes a zakat policy." : "Says on its website that it accepts zakat."}
                      {pick.zakatLimit && <span className="font-bold"> {pick.zakatLimit}</span>}
                    </p>
                  )}
                  {askingFor !== "launchgood" && (
                    <div className="mt-5">
                      <GiveButton key={pick.id} bare charity={pick} label={`Give to ${pick.name}`} onGave={onGave} onAsking={(on) => setAskingFor(on ? "pick" : null)} />
                    </div>
                  )}
                  {!zakat && askingFor !== "pick" && (
                    <div className="mt-3">
                      <GiveButton
                        quiet
                        charity={{ id: LAUNCHGOOD_ID, name: LAUNCHGOOD_NAME, donateUrl: launchgoodUrl(tile) }}
                        label={launchgoodLabel(tile)}
                        onGave={onGave}
                        onAsking={(on) => setAskingFor(on ? "launchgood" : null)}
                      />
                      {askingFor === null && <p className="mt-1.5 text-center text-[13px] text-muted">LaunchGood campaigns are not graded here.</p>}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="mt-6 flex justify-center" aria-hidden="true">
                    <Jar width={112} coins={0} />
                  </div>
                  <h1 ref={heading} tabIndex={-1} className={`mt-5 ${titleCls}`}>
                    No match yet
                  </h1>
                  <p className="mt-2 text-[15px]">None of our graded charities fit this cause with those filters.</p>
                  <button
                    type="button"
                    onClick={() => (region || zakat ? clearFilters() : go("what"))}
                    className="mt-4 inline-flex h-11 w-fit items-center text-[15px] font-semibold text-give-edge underline underline-offset-2"
                  >
                    {region || zakat ? "Clear the filters" : "Pick another cause"}
                  </button>
                </>
              )}

              {rest.length > 0 && (
                <section className="mt-8">
                  <div className="flex items-end justify-between gap-4 border-b-2 border-hairline pb-1 text-sm font-bold text-muted">
                    <h2>{ai ? "Also a good fit" : `${rest.length} more, best grade first`}</h2>
                    <p className="shrink-0 text-[12px]" aria-hidden="true">
                      Programs<span className="mr-6 ml-3 inline-block w-10 text-center">Grade</span>
                    </p>
                  </div>
                  <m.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.03 } } }}>
                    {rest.map((c) => (
                      <m.li
                        key={c.id}
                        variants={{ hidden: { opacity: 0, y: reduce ? 0 : 6 }, show: { opacity: 1, y: 0 } }}
                        className="border-b-2 border-hairline"
                      >
                        <Link href={`/charity/${c.id}`} transitionTypes={["nav-forward"]} className="flex min-h-[60px] items-center gap-3 py-2.5 transition-colors hover:bg-desk active:bg-mist sm:-mx-3 sm:px-3">
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-bold">{c.name}</span>
                            {why(c.id) && <span className="block text-[13px] text-muted">{why(c.id)}</span>}
                          </span>
                          <span className="shrink-0 text-[15px] font-semibold tabular-nums text-muted">
                            {c.programsPer100 === null ? "Not available" : <><span className="sr-only">Programs </span>{c.programsPer100}%</>}
                          </span>
                          <span className="flex w-10 shrink-0 justify-center">
                            <ViewTransition name={`grade-${c.id}`} share="coin" default="none">
                              <span className="block">
                                <Coin size={38} label={c.letter} labelSize={c.letter.length > 1 ? 36 : 44} />
                              </span>
                            </ViewTransition>
                            <span className="sr-only">Grade {c.letter}</span>
                          </span>
                          <svg className="-mr-1 shrink-0 text-give-edge" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </Link>
                      </m.li>
                    ))}
                  </m.ul>
                  <Link href="/how-we-grade" transitionTypes={["nav-forward"]} className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-give-edge underline underline-offset-2">
                    How we grade
                  </Link>
                </section>
              )}

              <p className="mt-4 mb-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setTile(null);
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
