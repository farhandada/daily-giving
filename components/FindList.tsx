"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import type { CharitySummary } from "@/lib/charities";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/streak";

type Props = { charities: CharitySummary[]; defaultId: string };

const TRY = ["Gaza", "water", "orphans", "medical", "food"];
const takesZakat = (s: string) => s === "policy" || s === "accepts";

export function FindList({ charities, defaultId }: Props) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const currentId = snap?.charityId ?? defaultId;
  const [q, setQ] = useState("");
  const [zakatOnly, setZakatOnly] = useState(false);
  const inputId = useId();

  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return [...charities]
      .filter((c) => !zakatOnly || takesZakat(c.zakatStatus))
      .filter((c) => {
        const hay = `${c.name} ${c.causes.join(" ")}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      })
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }, [charities, q, zakatOnly]);

  return (
    <>
      <label htmlFor={inputId} className="mt-5 block text-[15px] font-bold">
        What do you want to help with?
      </label>
      <input
        id={inputId}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="A cause or a charity name"
        className="mt-2 h-12 w-full rounded-xl border-2 border-hairline bg-page px-4 text-base outline-none placeholder:text-muted focus:border-ink"
      />
      <p className="mt-2 text-sm text-muted">
        Try{" "}
        {TRY.map((t, i) => (
          <span key={t}>
            <button type="button" onClick={() => setQ(t)} className="font-semibold text-give-edge underline underline-offset-2">
              {t}
            </button>
            {i < TRY.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
        <input
          type="checkbox"
          checked={zakatOnly}
          onChange={(e) => setZakatOnly(e.target.checked)}
          className="size-5 accent-[var(--give)]"
        />
        Only charities that say they take zakat
      </label>

      <p className="mt-4 text-[13px] text-muted" aria-live="polite">
        {list.length} {list.length === 1 ? "charity" : "charities"}, best grade first
      </p>
      <ul className="mt-1 border-t-2 border-hairline">
        {list.map((c) => (
          <li key={c.id} className="border-b-2 border-hairline">
            <Link href={`/charity/${c.id}`} className="flex min-h-[68px] items-center gap-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold">{c.name}</span>
                <span className="block text-[13px] text-muted first-letter:uppercase">
                  {c.id === currentId ? <span className="font-bold text-flame-deep">Your daily charity. </span> : null}
                  {c.causes.join(", ")}
                </span>
              </span>
              <span className="w-12 shrink-0 text-right text-[28px] leading-none font-extrabold [font-stretch:75%]" aria-label={`Grade ${c.letter}`}>
                {c.letter}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && (
        <p className="mt-6 text-[15px]">
          No charity in our list matches that. Try a broader word, like &ldquo;relief&rdquo;.
        </p>
      )}
    </>
  );
}
