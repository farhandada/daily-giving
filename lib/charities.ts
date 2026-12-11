// Server-side access to the verified charity table. Every number the app
// shows about a charity comes from data/charities.json through here.
import data from "../data/charities.json";
import { gradeFiling, type Filing } from "./grade";
import { fiscalYearLabel, insightsFor, type Insight, type InsightFiling } from "./insights";

type Raw = (typeof data.charities)[number];

export type CharitySummary = {
  id: string;
  name: string;
  causes: string[];
  score: number;
  letter: string;
  donateUrl: string | null;
  programsPer100: number | null; // dollars of every $100 spent on programs
  fiscalYear: string; // e.g. "fiscal year ending Jun 2025"
  sourceUrl: string;
  zakatStatus: string;
  zakatLimit: string | null; // the charity's own stated limit, if any
  regions: string[]; // keys from lib/regions.ts
};

// Cause tags are stored lowercase; proper nouns get their capitals back here.
const CAUSE_WORDS: Record<string, string> = { gaza: "Gaza", syria: "Syria", "local us need": "local US need" };
const causeLabel = (c: string) => CAUSE_WORDS[c] ?? c;

// Whole percent, but never rounded up to 100 unless it really is 100.
function share(part: number, total: number): number {
  const p = Math.round((part / total) * 100);
  return p === 100 && part < total ? 99 : p;
}

function summarize(c: Raw): CharitySummary {
  const f = c.filing as unknown as Filing & { fiscalYearEnd: string; sourceUrl: string };
  const g = gradeFiling(f);
  const e = f.expenses;
  return {
    id: c.id,
    name: c.name,
    causes: c.causes.map(causeLabel),
    score: g.score,
    letter: g.letter,
    donateUrl: c.donateUrl ?? null,
    programsPer100: e.programs !== null && e.total ? share(e.programs, e.total) : null,
    fiscalYear: fiscalYearLabel(f.fiscalYearEnd),
    sourceUrl: f.sourceUrl,
    zakatStatus: (c.zakat as { status: string }).status,
    zakatLimit: (c.zakat as { limit?: string | null }).limit ?? null,
    regions: [...c.filing.where.regions, ...(c.causes.includes("local us need") ? ["us"] : [])],
  };
}

export const charities: CharitySummary[] = data.charities.map(summarize);

// Default charity for a new visitor: highest grade, then a published zakat
// policy, then the most recent return. Only charities with a donation page.
export function defaultCharity(): CharitySummary {
  const raw = new Map(data.charities.map((c) => [c.id, c]));
  return [...charities]
    .filter((c) => c.donateUrl)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.zakatStatus === "policy") - Number(a.zakatStatus === "policy") ||
        (raw.get(b.id)!.filing.fiscalYearEnd ?? "").localeCompare(raw.get(a.id)!.filing.fiscalYearEnd ?? ""),
    )[0];
}

// ---------- full detail for one charity's page ----------

export type FactorView = { key: string; label: string; weight: number; points: number | null };

export type CharityDetail = CharitySummary & {
  website: string | null;
  per100: { programs: number; management: number; fundraising: number } | null;
  factors: FactorView[];
  insights: Insight[];
  zakat: { status: string; url: string | null; limit: string | null };
  linksNeedCheck: string | null;
};

const FACTOR_LABELS: Record<string, string> = {
  programs: "Share spent on programs",
  fundraising: "Cost to raise money",
  reserves: "Money in reserve",
  liabilities: "Debts compared to assets",
  governance: "Board and policies",
};

export function charityDetail(id: string): CharityDetail | null {
  const c = data.charities.find((x) => x.id === id);
  if (!c) return null;
  const f = c.filing as unknown as InsightFiling & { fiscalYearEnd: string; sourceUrl: string };
  const g = gradeFiling(f);
  const e = f.expenses;
  let per100: CharityDetail["per100"] = null;
  if (e.total && e.programs !== null && e.management !== null && e.fundraising !== null) {
    // Whole dollars that still add up to exactly $100.
    const programs = share(e.programs, e.total);
    const fundraising = Math.round((e.fundraising / e.total) * 100);
    per100 = { programs, management: 100 - programs - fundraising, fundraising };
  }
  const z = c.zakat as { status: string; url: string | null; limit: string | null };
  return {
    ...summarize(c),
    website: c.website ?? null,
    per100,
    factors: g.factors.map((x) => ({
      key: x.key,
      label: FACTOR_LABELS[x.key],
      weight: x.weight,
      points: x.score === null ? null : Math.round(x.score * x.weight),
    })),
    insights: insightsFor(f),
    zakat: { status: z.status, url: z.url ?? null, limit: z.limit ?? null },
    linksNeedCheck: (c as { linksNeedCheck?: string | null }).linksNeedCheck ?? null,
  };
}
