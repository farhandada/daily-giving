"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import type { CharitySummary } from "@/lib/charities";
import { DAILY_AMOUNT, getServerSnapshot, getSnapshot, subscribe, update } from "@/lib/streak";

type Props = { charities: CharitySummary[]; defaultId: string };

const ANY = "";
const takesZakat = (s: string) => s === "policy" || s === "accepts";

// Best grade first; among equal grades, the bigger share spent on programs.
const rank = (a: CharitySummary, b: CharitySummary) =>
  b.score - a.score || (b.programsPer100 ?? 0) - (a.programsPer100 ?? 0) || a.name.localeCompare(b.name);

export function FindList({ charities, defaultId }: Props) {
  const router = useRouter();
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const currentId = snap?.charityId ?? defaultId;
  const [cause, setCause] = useState(ANY);
  const [zakat, setZakat] = useState(false);
  const selectId = useId();

  // Causes, most common first, from the charity table.
  const causes = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of charities) for (const x of c.causes) n.set(x, (n.get(x) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([x]) => x);
  }, [charities]);

  const matches = useMemo(
    () =>
      charities
        .filter((c) => cause === ANY || c.causes.includes(cause))
        .filter((c) => !zakat || takesZakat(c.zakatStatus))
        .sort(rank),
    [charities, cause, zakat],
  );

  const pick = matches.find((c) => c.donateUrl) ?? null;
  const rest = matches.filter((c) => c !== pick);
  const causeWords = cause === ANY ? "any cause" : cause;

  function choose(id: string) {
    if (!snap) return;
    update({ gifts: snap.gifts, charityId: id });
    router.push("/");
  }

  return (
    <>
      <h1 className="sr-only">Find a charity</h1>
      <div className="text-[32px] leading-[1.15] font-extrabold">
        <label htmlFor={selectId}>I want to help with </label>
        <span className="relative inline-flex items-center border-b-[3px] border-flame-deep text-flame-deep">
          <select
            id={selectId}
            value={cause}
            onChange={(e) => setCause(e.target.value)}
            className="cursor-pointer appearance-none bg-transparent pr-7 font-extrabold outline-none first-letter:uppercase"
          >
            <option value={ANY}>any cause</option>
            {causes.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-0" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </div>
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
        <p className="mt-8 text-[15px]">No charity in our list matches that yet. Try another cause.</p>
      )}

      {rest.length > 0 && (
        <section className="mt-6">
          <div className="flex items-end justify-between gap-4 border-b-2 border-hairline pb-1 text-sm font-bold text-muted">
            <h2>{cause === ANY ? "All other charities" : `Also for ${cause}`}, best grade first</h2>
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
