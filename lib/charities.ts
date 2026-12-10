// Server-side access to the verified charity table. Every number the app
// shows about a charity comes from data/charities.json through here.
import data from "../data/charities.json";
import { gradeFiling, type Filing } from "./grade";
import { fiscalYearLabel } from "./insights";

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
};

function summarize(c: Raw): CharitySummary {
  const f = c.filing as unknown as Filing & { fiscalYearEnd: string; sourceUrl: string };
  const g = gradeFiling(f);
  const e = f.expenses;
  return {
    id: c.id,
    name: c.name,
    causes: c.causes,
    score: g.score,
    letter: g.letter,
    donateUrl: c.donateUrl ?? null,
    programsPer100: e.programs !== null && e.total ? Math.round((e.programs / e.total) * 100) : null,
    fiscalYear: fiscalYearLabel(f.fiscalYearEnd),
    sourceUrl: f.sourceUrl,
    zakatStatus: (c.zakat as { status: string }).status,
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
