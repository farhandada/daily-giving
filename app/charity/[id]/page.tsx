import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GiveButton } from "@/components/GiveButton";
import { CountUp, RevealBar } from "@/components/MotionBits";
import { charities, charityDetail } from "@/lib/charities";

export function generateStaticParams() {
  return charities.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = charityDetail(id);
  return { title: c ? `${c.name} | Daily giving` : "Daily giving" };
}

function zakatText(status: string): string {
  switch (status) {
    case "policy":
      return "Publishes a zakat policy on its website.";
    case "accepts":
      return "Says on its website that it accepts zakat.";
    case "none_found":
      return "We did not find a zakat statement on its website. Ask the charity before giving zakat here.";
    case "unclear":
      return "Its website mentions zakat but does not say clearly how it is used. Ask the charity before giving zakat here.";
    default:
      return "Not available.";
  }
}

export default function CharityPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex flex-1 flex-col px-6 pt-3">
      <Link href="/find" className="-ml-1 inline-flex h-11 w-fit items-center gap-1 px-1 text-[15px] font-semibold text-give-edge">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Find
      </Link>
      <Suspense fallback={<DetailsFallback />}>
        <CharityDetails params={params} />
      </Suspense>
    </main>
  );
}

// Same footprint as the title and grade, so nothing jumps when the details arrive.
function DetailsFallback() {
  return (
    <div aria-busy="true" aria-label="Loading charity">
      <div className="mt-3 h-8 w-3/4 rounded-lg bg-hairline" />
      <div className="mt-2 h-4 w-1/2 rounded bg-hairline" />
      <div className="mt-6 h-[77px] w-32 rounded-lg bg-hairline" />
    </div>
  );
}

async function CharityDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = charityDetail(id);
  if (!c) notFound();

  const parts = c.per100
    ? [
        { key: "programs", label: "Programs", value: c.per100.programs, color: "bg-give" },
        { key: "management", label: "Admin", value: c.per100.management, color: "bg-ink" },
        { key: "fundraising", label: "Fundraising", value: c.per100.fundraising, color: "bg-flame" },
      ]
    : null;

  return (
    <>
      <h1 className="mt-2 text-[30px] leading-tight font-extrabold">{c.name}</h1>
      <p className="mt-1 text-[15px] text-muted first-letter:uppercase">{c.causes.join(", ")}</p>

      <div className="mt-6 flex items-end gap-4">
        <p className="text-[96px] leading-[0.8] font-extrabold tracking-[-0.03em] text-flame-deep [font-stretch:75%]">
          <span className="sr-only">Grade </span>
          {c.letter}
        </p>
        <p className="pb-1 text-[15px]">
          <span className="block font-bold">
            <CountUp value={c.score} /> out of 100
          </span>
          <span className="block text-muted">Tax return for the {c.fiscalYear}</span>
        </p>
      </div>

      <section className="mt-9">
        <h2 className="text-lg font-extrabold">Where the money went</h2>
        {parts ? (
          <>
            <RevealBar className="mt-3 flex h-4 gap-0.5 overflow-hidden rounded-full">
              {parts.map((p) => (
                <div key={p.key} className={p.color} style={{ width: `${p.value}%` }} />
              ))}
            </RevealBar>
            <dl className="mt-3 grid grid-cols-3 gap-2">
              {parts.map((p) => (
                <div key={p.key}>
                  <dt className="flex items-center gap-1.5 text-[13px] text-muted">
                    <span className={`size-2.5 shrink-0 rounded-full ${p.color}`} aria-hidden="true" />
                    {p.label}
                  </dt>
                  <dd className="mt-0.5 text-[26px] leading-none font-extrabold [font-stretch:75%]">
                    <CountUp value={p.value} format="percent" delay={0.2} />
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="mt-2 text-[15px]">Not available.</p>
        )}
        <p className="mt-3 text-[13px] text-muted">
          From Part IX of its IRS return for the {c.fiscalYear}.{" "}
          <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-give-edge underline underline-offset-2">
            See the filing
          </a>
        </p>
      </section>

      <section className="mt-9">
        <h2 className="text-lg font-extrabold">How the grade adds up</h2>
        <ul className="mt-2">
          {c.factors.map((f) => (
            <li key={f.key} className="flex items-baseline justify-between gap-4 border-b-2 border-hairline py-2.5 text-[15px]">
              <span>{f.label}</span>
              <span className="shrink-0 font-bold">
                {f.points === null ? <span className="font-normal text-muted">Not available</span> : `${f.points} of ${f.weight}`}
              </span>
            </li>
          ))}
        </ul>
        {c.factors.some((f) => f.points === null) && (
          <p className="mt-2 text-[13px] text-muted">Parts marked Not available are left out, and the score is out of the rest.</p>
        )}
        <Link href="/how-we-grade" className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-give-edge underline underline-offset-2">
          How we grade
        </Link>
      </section>

      <section className="mt-9">
        <h2 className="text-lg font-extrabold">Zakat</h2>
        <p className="mt-2 text-[15px]">{zakatText(c.zakat.status)}</p>
        {c.zakat.limit && <p className="mt-1 text-[15px] font-bold">{c.zakat.limit}</p>}
        {c.zakat.url && (c.zakat.status === "policy" || c.zakat.status === "accepts") && (
          <a href={c.zakat.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-give-edge underline underline-offset-2">
            Read it on their site
          </a>
        )}
      </section>

      <section className="mt-9">
        <h2 className="text-lg font-extrabold">Where it works</h2>
        {c.where.asFiled.length > 0 ? (
          <>
            <p className="mt-2 text-[15px]">Reports spending outside the US in:</p>
            <ul className="mt-1 list-disc pl-5 text-[15px]">
              {c.where.asFiled.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="mt-1 text-[12px] text-muted">Form 990, Schedule F</p>
          </>
        ) : c.where.outsideUS === false ? (
          <>
            <p className="mt-2 text-[15px]">Its tax return reports no activity outside the US over $10,000.</p>
            <p className="mt-1 text-[12px] text-muted">Form 990, Part IV, line 14b</p>
          </>
        ) : (
          <p className="mt-2 text-[15px]">Not available.</p>
        )}
      </section>

      {c.insights.length > 0 && (
        <section className="mt-9">
          <h2 className="text-lg font-extrabold">Good to know</h2>
          <p className="mt-1 text-[13px] text-muted">Not part of the grade.</p>
          <ul className="mt-2">
            {c.insights.map((i) => (
              <li key={i.key} className="border-b-2 border-hairline py-2.5">
                <span className="block text-[15px]">{i.text}</span>
                <span className="block text-[12px] text-muted">Form 990, {i.source}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="h-9 shrink-0" aria-hidden="true" />
      <div className="sticky bottom-0 -mx-6 mt-auto border-t-2 border-hairline bg-page px-6 pt-4 pb-5">
        <GiveButton charity={{ id: c.id, name: c.name, donateUrl: c.donateUrl }} label="Give on their site" />
      </div>
    </>
  );
}
