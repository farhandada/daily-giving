"use client";

import { LAUNCHGOOD_ID } from "@/lib/launchgood";
import Link from "next/link";
import { money } from "@/lib/money";
import { Coin, Jar } from "./Coin";
import { CountUp, RevealBar } from "./MotionBits";
import { ShareStreak } from "./ShareStreak";
import { useSyncExternalStore } from "react";
import { dayKey, getServerSnapshot, getSnapshot, milestoneViews, streak, subscribe } from "@/lib/streak";

type Props = { names: Record<string, string> };

const longDate = (k: string) =>
  new Date(`${k}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric" });

export function MyGiving({ names }: Props) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!snap) return null;

  const { gifts, now } = snap;

  if (gifts.length === 0) {
    return (
      <section className="mt-8">
        <div className="flex justify-center" aria-hidden="true">
          <Jar width={132} coins={0} />
        </div>
        <p className="mt-6 text-[22px] font-bold">Your jar is empty.</p>
        <Link
          href="/"
          className="mt-6 flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white active:scale-[0.98]"
        >
          Drop in your first coin
        </Link>
      </section>
    );
  }

  const total = Math.round(gifts.reduce((s, g) => s + g.amount, 0) * 100) / 100;
  const first = [...gifts].sort((a, b) => a.date.localeCompare(b.date))[0].date;
  const info = streak(gifts, now);
  const marks = milestoneViews(info, gifts, now);
  const upNext = marks.find((m) => m.state === "next" && m.sub);

  // The last seven days, today included, against the seven before them.
  const daysAgo = (n: number) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const sumBetween = (from: string, to: string) =>
    Math.round(gifts.filter((g) => g.date >= from && g.date <= to).reduce((s, g) => s + g.amount, 0) * 100) / 100;
  const thisWeek = sumBetween(daysAgo(6), daysAgo(0));
  const lastWeek = sumBetween(daysAgo(13), daysAgo(7));

  const byCharity = new Map<string, { amount: number; count: number }>();
  for (const g of gifts) {
    const row = byCharity.get(g.charityId) ?? { amount: 0, count: 0 };
    row.amount += g.amount;
    row.count += 1;
    byCharity.set(g.charityId, row);
  }
  const rows = [...byCharity.entries()].sort((a, b) => b[1].amount - a[1].amount);
  const top = rows[0][1].amount;

  return (
    <>
      <div className="mt-6 flex items-center gap-5">
        <Jar width={104} coins={gifts.length} />
        <div>
          <p className="text-[15px] text-muted">Given since {longDate(first)}</p>
          <p className="text-[76px] leading-[0.9] font-extrabold tracking-[-0.03em] text-flame-deep [font-stretch:75%]">
            <CountUp value={total} format="money" />
          </p>
          <p className="mt-1 text-[15px] font-bold">
            {gifts.length} {gifts.length === 1 ? "gift" : "gifts"}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 border-y-2 border-hairline py-3">
        {[
          ["Last 7 days", thisWeek],
          ["The 7 days before", lastWeek],
        ].map(([label, sum]) => (
          <div key={label}>
            <dt className="text-[13px] text-muted">{label}</dt>
            <dd className="text-[28px] leading-tight font-extrabold [font-stretch:75%]">{money(sum as number)}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-9">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">Streak milestones</h2>
          {info.count > 0 && <ShareStreak days={info.count} className="-my-2 inline-flex h-11 shrink-0 items-center text-[15px] font-semibold text-give-edge" />}
        </div>
        <ol className="mt-4 grid grid-cols-6">
          {marks.map((m) => (
            <li key={m.key} className="flex flex-col items-center gap-1.5 text-center">
              {m.state === "done" ? (
                <Coin size={44} />
              ) : (
                <span className={`block size-11 rounded-full border-2 border-dashed ${m.state === "next" ? "border-flame-deep" : "border-locked-edge"}`} aria-hidden="true" />
              )}
              <span className={`text-[11px] leading-tight font-extrabold ${m.state === "locked" ? "text-muted" : ""}`}>{m.label}</span>
              <span className="sr-only">{m.state === "done" ? m.sub : m.state === "next" ? "Up next" : "Not reached yet"}</span>
            </li>
          ))}
        </ol>
        {upNext && (
          <p className="mt-3 text-[15px] text-muted">
            Next: {upNext.label}. {upNext.sub.replace(/^./, (ch) => ch.toUpperCase())}.
          </p>
        )}
      </section>

      <section className="mt-9">
        <h2 className="text-lg font-extrabold">Where it went</h2>
        <ul className="mt-2">
          {rows.map(([id, r]) => (
            <li key={id} className="border-b-2 border-hairline py-3">
              <div className="flex items-baseline justify-between gap-4">
                {names[id] ? (
                  <Link href={`/charity/${id}`} transitionTypes={["nav-forward"]} className="text-[15px] font-bold underline-offset-2 hover:underline">
                    {names[id]}
                  </Link>
                ) : id === LAUNCHGOOD_ID ? (
                  <span className="text-[15px] font-bold">LaunchGood campaigns</span>
                ) : (
                  <span className="text-[15px] font-bold">A charity no longer in our list</span>
                )}
                <span className="shrink-0 text-[22px] leading-none font-extrabold [font-stretch:75%]">{money(r.amount)}</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-hairline" aria-hidden="true">
                <RevealBar className="h-2.5 rounded-full bg-give" style={{ width: `${(r.amount / top) * 100}%` }} delay={0.25} />
              </div>
              <p className="mt-1 text-[13px] text-muted">
                {r.count} {r.count === 1 ? "gift" : "gifts"}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-6 text-[13px] text-muted">
        Saved only on this device. Your receipts come from each charity.
      </p>
    </>
  );
}
