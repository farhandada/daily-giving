"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import type { CharitySummary } from "@/lib/charities";
import { DAILY_AMOUNT, getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/streak";

type Props = { charities: CharitySummary[]; defaultId: string };

// Everyday words people type, mapped to the causes in the charity table.
const WORDS: Record<string, string[]> = {
  gaza: ["gaza", "palestine", "palestinian", "palestinians"],
  food: ["food", "hunger", "hungry", "meals", "feed", "feeding"],
  water: ["water", "wells", "well", "clean water", "thirst"],
  orphans: ["orphans", "orphan", "sponsor"],
  children: ["children", "child", "kids", "kid", "babies"],
  medical: ["medical", "health", "doctors", "doctor", "medicine", "hospital", "hospitals"],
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

export function FindList({ charities, defaultId }: Props) {
  const router = useRouter();
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const currentId = snap?.charityId ?? defaultId;
  const [query, setQuery] = useState("");
  const [zakat, setZakat] = useState(false);
  const inputId = useId();
  const q = norm(query);

  // Causes, most common first, from the charity table.
  const causes = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of charities) for (const x of c.causes) n.set(x, (n.get(x) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([x]) => x);
  }, [charities]);

  // Causes the search words point to, and charities whose name matches.
  const hitCauses = useMemo(() => (q ? causes.filter((x) => causeMatches(x, q)) : []), [causes, q]);

  const matches = useMemo(
    () =>
      charities
        .filter((c) => !q || c.causes.some((x) => hitCauses.includes(x)) || norm(c.name).includes(q))
        .filter((c) => !zakat || takesZakat(c.zakatStatus))
        .sort(rank),
    [charities, q, hitCauses, zakat],
  );

  const pick = matches.find((c) => c.donateUrl) ?? null;
  const rest = matches.filter((c) => c !== pick);
  // Only name the cause when the top pick is really tagged with it; otherwise quote the search.
  const causeWords = !q
    ? "any cause"
    : hitCauses.length === 1 && pick?.causes.includes(hitCauses[0])
      ? hitCauses[0]
      : `\u201c${query.trim()}\u201d`;

  function choose(id: string) {
    if (!snap) return;
    update({ gifts: snap.gifts, charityId: id });
    router.push("/");
  }

  return (
    <>
      <h1 className="text-[28px] leading-tight font-extrabold">Find a charity</h1>
      <label htmlFor={inputId} className="mt-4 block text-[17px] font-bold">
        What do you want to give to?
      </label>
      <div className="relative mt-2">
        <svg className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try Gaza, water or orphans"
          autoComplete="off"
          enterKeyHint="search"
          className="h-13 w-full rounded-xl border-2 border-locked-edge bg-page pr-3 pl-11 text-[17px] placeholder:text-muted focus:border-flame-deep"
        />
      </div>
      {!q && (
        <p className="mt-2 flex flex-wrap items-center gap-x-4 text-[15px]">
          <span className="text-muted">Popular</span>
          {causes.slice(0, 4).map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => setQuery(x)}
              className="min-h-11 font-semibold text-give-edge underline underline-offset-2 first-letter:uppercase"
            >
              {x}
            </button>
          ))}
        </p>
      )}
      <label className="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-3 text-[15px]">
        <input type="checkbox" checked={zakat} onChange={(e) => setZakat(e.target.checked)} className="size-5 accent-[var(--give)]" />
        This is my zakat
      </label>

      {pick ? (
        <section className="mt-6" aria-live="polite">
          <p className="text-sm font-bold text-muted">Best grade for {causeWords}</p>
          <h2 className="mt-1 text-[28px] leading-tight font-extrabold">{pick.name}</h2>
          <div className="mt-3 flex gap-8">
            <div>
              <p className="text-[56px] leading-[0.9] font-extrabold text-flame-deep [font-stretch:75%]">{pick.letter}</p>
              <p className="mt-1 text-[13px] text-muted">grade</p>
            </div>
            <div>
              <p className="text-[56px] leading-[0.9] font-extrabold [font-stretch:75%]">
                {pick.programsPer100 === null ? "Not available" : `${pick.programsPer100}%`}
              </p>
              <p className="mt-1 text-[13px] text-muted">spent on programs</p>
            </div>
          </div>
          <p className="mt-3 text-[13px] text-muted">
            From its tax return for the {pick.fiscalYear}.{" "}
            <Link href="/how-we-grade" className="font-semibold text-give-edge underline underline-offset-2">
              How we grade
            </Link>
          </p>
          {zakat && (
            <p className="mt-2 text-[15px]">
              {pick.zakatStatus === "policy" ? "Publishes a zakat policy." : "Says on its website that it accepts zakat."}
              {pick.zakatLimit && <span className="font-bold"> {pick.zakatLimit}</span>}
            </p>
          )}
          {pick.id === currentId ? (
            <p className="mt-5 flex min-h-14 items-center text-[15px] font-bold">This is your daily charity.</p>
          ) : (
            <button
              type="button"
              onClick={() => choose(pick.id)}
              className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
            >
              Give ${DAILY_AMOUNT} a day here
            </button>
          )}
          <p className="mt-1 text-center">
            <Link href={`/charity/${pick.id}`} className="inline-flex h-11 items-center text-[15px] font-semibold text-give-edge">
              See the full breakdown
            </Link>
          </p>
        </section>
      ) : (
        <p className="mt-8 text-[15px]">Nothing in our list matches that yet. Try a cause like water, food or orphans.</p>
      )}

      {rest.length > 0 && (
        <section className="mt-6">
          <div className="flex items-end justify-between gap-4 border-b-2 border-hairline pb-1 text-sm font-bold text-muted">
            <h2>{!q ? "All other charities" : "Other matches"}, best grade first</h2>
            <p className="shrink-0 text-[12px]" aria-hidden="true">Programs<span className="ml-4 inline-block w-9 text-right">Grade</span></p>
          </div>
          <ul>
            {rest.map((c) => (
              <li key={c.id} className="border-b-2 border-hairline">
                <Link href={`/charity/${c.id}`} className="flex min-h-14 items-center gap-4 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-bold">{c.name}</span>
                    {c.id === currentId && <span className="block text-[13px] font-bold text-flame-deep">Your daily charity</span>}
                  </span>
                  <span className="shrink-0 text-[15px] text-muted">
                    {c.programsPer100 === null ? "" : <><span className="sr-only">Programs </span>{c.programsPer100}%</>}
                  </span>
                  <span className="w-9 shrink-0 text-right text-[22px] leading-none font-extrabold [font-stretch:75%]">
                    <span className="sr-only">Grade </span>
                    {c.letter}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
