import { BackLink } from "@/components/BackLink";
import { charities } from "@/lib/charities";
import { Coin } from "@/components/Coin";
import { Fold } from "@/components/Fold";

export const metadata = { title: "How we grade | Five a Day" };

const PARTS = [
  {
    name: "Share spent on programs",
    points: 40,
    full: "85% or more of spending goes to programs (70% for charities with under $2 million in revenue).",
    zero: "50% or less.",
    from: "Part IX, the spending table.",
  },
  {
    name: "Cost to raise money",
    points: 20,
    full: "It costs 20 cents or less to raise each $1 of gifts.",
    zero: "50 cents or more.",
    from: "Part IX fundraising costs against Part VIII gifts.",
    note: "Only counted when gifts are over 40% of revenue. When most gifts are donated goods, like medicine, full points need 5 cents or less and zero is at 25 cents.",
  },
  {
    name: "Money in reserve",
    points: 10,
    full: "Net assets cover 6 months of spending (3 months when most gifts are donated goods).",
    zero: "1 month or less.",
    from: "Part I, net assets against total spending.",
  },
  {
    name: "Debts compared to assets",
    points: 10,
    full: "Liabilities are 30% of assets or less (50% for small charities or ones not mainly funded by gifts).",
    zero: "70% or more.",
    from: "Part I, liabilities against assets.",
  },
  {
    name: "Board and policies",
    points: 20,
    full: "Yes to all six: a mostly independent board (5 points), audited financial statements (5), a conflict of interest policy (3), a whistleblower policy (3), a document retention policy (2), and a review of the CEO's pay (2).",
    zero: "No to all six.",
    from: "Part VI and Part XII.",
  },
];

const SCALE = [
  ["A+", "97 and up"], ["A", "93"], ["A-", "90"], ["B+", "87"], ["B", "83"], ["B-", "80"],
  ["C+", "77"], ["C", "73"], ["C-", "70"], ["D", "60 to 69 (D+, D, D-)"], ["F", "under 60"],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-extrabold">{title}</h2>
      <div className="mt-2 space-y-3 text-[15px] leading-relaxed">{children}</div>
    </section>
  );
}

function Detail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Fold title={title}>
      <div className="space-y-3 text-[15px] leading-relaxed">{children}</div>
    </Fold>
  );
}

const ext = "font-semibold text-give-edge underline underline-offset-2";

export default function HowWeGrade() {
  const counts = new Map<string, number>();
  for (const c of charities) {
    const band = c.letter[0];
    counts.set(band, (counts.get(band) ?? 0) + 1);
  }
  const bands = ["A", "B", "C", "D", "F"].filter((b) => counts.get(b));

  return (
    <main className="flex flex-1 flex-col px-6 pt-3 pb-12">
      <BackLink fallback="/find" />

      <div className="mt-3 flex items-center gap-4">
        <Coin size={64} />
        <h1 className="text-[34px] leading-none font-bold tracking-[-0.02em]">How we grade</h1>
      </div>
      <p className="mt-3 text-lg leading-snug">
        Every grade comes from the charity&rsquo;s latest tax return, IRS Form 990. Nobody types the numbers in, and
        the AI never writes one.
      </p>

      <Section title="Five parts, 100 points">
        <ol className="mt-1">
          {PARTS.map((p, i) => (
            <li key={p.name} className="border-b-2 border-hairline py-4 first:border-t-2">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[17px] font-extrabold">
                  <span className="text-muted">{i + 1}. </span>
                  {p.name}
                </h3>
                <span className="shrink-0 self-center">
                  <Coin size={46} label={String(p.points)} labelSize={40} />
                  <span className="sr-only">{p.points} points</span>
                </span>
              </div>
              <dl className="mt-2 space-y-1 text-[15px]">
                <div><dt className="inline font-bold">Full points: </dt><dd className="inline">{p.full}</dd></div>
                <div><dt className="inline font-bold">No points: </dt><dd className="inline">{p.zero}</dd></div>
                <div className="text-[13px] text-muted"><dt className="inline">From </dt><dd className="inline">{p.from}</dd></div>
              </dl>
              {p.note && <p className="mt-2 text-[13px] text-muted">{p.note}</p>}
            </li>
          ))}
        </ol>
        <p>
          Between the two bars, points rise in a straight line. Past the full-points bar there is nothing more to gain,
          so a charity is never rewarded for cutting staff or systems it needs just to look lean.
        </p>
      </Section>

      <div className="mt-10 border-t-2 border-hairline">
      <Detail title="When an answer is missing">
        <p>
          If a part does not apply, or the return leaves a box blank, we leave that part out and grade the charity out
          of the parts that are left. A blank never counts as a No. On a charity&rsquo;s page those parts say
          &ldquo;Not available&rdquo;.
        </p>
      </Detail>

      <Detail title="From points to a letter">
        <p>We use the US school scale.</p>
        <ul className="grid grid-cols-3 gap-x-4 gap-y-1.5">
          {SCALE.map(([l, s]) => (
            <li key={l} className="flex items-baseline gap-2">
              <span className="w-7 text-[20px] font-extrabold [font-stretch:75%]">{l}</span>
              <span className="text-[13px] text-muted">{s}</span>
            </li>
          ))}
        </ul>
      </Detail>

      <Detail title="Where the bars come from">
        <p>
          The bars follow the published rules of{" "}
          <a href="https://www.charitynavigator.org/about-us/our-methodology/" target="_blank" rel="noopener noreferrer" className={ext}>
            Charity Navigator
          </a>{" "}
          and the{" "}
          <a href="https://give.org/donor-landing-page/bbb-standards-for-charity-accountability" target="_blank" rel="noopener noreferrer" className={ext}>
            BBB Wise Giving Alliance standards
          </a>
          . The weights of the five parts, the points inside Board and policies, and the letter scale are our own
          choice. We do not copy anyone&rsquo;s ratings.
        </p>
      </Detail>

      <Detail title="Who makes the list">
        <p>
          A charity must be listed by the IRS as able to receive tax-deductible gifts, must not have lost its tax
          exemption, and must have filed its full Form 990 electronically. Its spending totals must add up, and its
          return must cover a full year. Any return that reports a diversion of assets or an excess benefit
          transaction is held back until a person reads it.
        </p>
        <p>
          Data:{" "}
          <a href="https://www.irs.gov/charities-non-profits/form-990-series-downloads" target="_blank" rel="noopener noreferrer" className={ext}>
            IRS Form 990 e-file data
          </a>{" "}
          and{" "}
          <a href="https://www.irs.gov/charities-non-profits/tax-exempt-organization-search-bulk-data-downloads" target="_blank" rel="noopener noreferrer" className={ext}>
            IRS tax-exempt organization lists
          </a>
          .
        </p>
      </Detail>

      <Detail title="What a grade can't tell you">
        <ul className="list-disc space-y-2 pl-5">
          <li>Whether the programs work. A grade measures money and management, not impact.</li>
          <li>Anything about other years. We use one return per charity, the latest one we could check.</li>
          <li>Cash on hand exactly. Net assets include things like buildings, so reserves can look bigger than the cash.</li>
          <li>Anything the charity did not report. Board and audit answers are as the charity gave them to the IRS.</li>
        </ul>
      </Detail>

      <Detail title={`Our ${charities.length} charities today`}>
        <p>
          {bands.map((b, i) => `${counts.get(b)} in the ${b} range${i < bands.length - 1 ? ", " : "."}`).join("")} Most
          land high because the list starts with well-known, established charities, and because the grade stops adding
          points once a charity clears a good bar. When grades tie, Find picks the one that spends a bigger share on
          programs.
        </p>
      </Detail>
      </div>
    </main>
  );
}
