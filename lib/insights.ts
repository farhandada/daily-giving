// "Good to know" facts shown on a charity's page. They are NOT part of the
// grade. Every sentence is a fixed template filled only with figures stored
// in data/charities.json; the AI never writes these. Each one names the part
// of the Form 990 it comes from.

import type { Filing } from "./grade.ts";

export type InsightFiling = Filing & {
  fiscalYearEnd: string | null;
  governmentGrants: number | null;
  employees: number | null;
  volunteers: number | null;
  governance: Filing["governance"] & { form990SharedWithBoard: boolean | null };
  disclosures: {
    usesProfessionalFundraisers: boolean | null;
    posts990OnOwnWebsite: boolean | null;
  };
};

export type Insight = {
  key: string;
  text: string;
  source: string; // part of the Form 990
};

export function fiscalYearLabel(fiscalYearEnd: string | null): string {
  if (!fiscalYearEnd) return "Not available";
  const [y, m] = fiscalYearEnd.split("-").map(Number);
  const month = new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `fiscal year ending ${month} ${y}`;
}

export function money(n: number): string {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)} billion`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)} million`;
  if (n >= 1e3) return `$${Math.round(n / 1e3)} thousand`;
  return `$${Math.round(n)}`;
}

const pct = (a: number, b: number) => Math.round((a / b) * 100);

export function insightsFor(f: InsightFiling): Insight[] {
  const out: Insight[] = [];
  const total = f.expenses.total;

  if (total !== null) {
    out.push({ key: "size", text: `Spent ${money(total)} in total.`, source: "Part IX, line 25" });
  }

  if (f.netAssetsEndOfYear !== null && total) {
    const months = (f.netAssetsEndOfYear / total) * 12;
    const text =
      months < 1
        ? "Ended the year with less than 1 month of spending in reserve."
        : `Ended the year with about ${Math.round(months)} months of spending in reserve.`;
    out.push({ key: "reserves", text, source: "Part I, lines 18 to 22" });
  }

  if (f.noncashContributions !== null && f.contributions && f.noncashContributions / f.contributions > 0.3) {
    out.push({
      key: "donatedGoods",
      text: `${pct(f.noncashContributions, f.contributions)}% of the gifts it received were donated goods, such as medicine or food, counted at market value.`,
      source: "Part VIII, line 1g",
    });
  }

  if (f.governmentGrants && f.revenue && f.governmentGrants / f.revenue >= 0.2) {
    out.push({
      key: "government",
      text: `${pct(f.governmentGrants, f.revenue)}% of its income came from government grants.`,
      source: "Part VIII, line 1e",
    });
  }

  const g = f.governance;
  if (g.votingBoardMembers !== null && g.independentBoardMembers !== null) {
    out.push({
      key: "board",
      text: `${g.independentBoardMembers} of its ${g.votingBoardMembers} voting board members are independent.`,
      source: "Part VI, lines 1a and 1b",
    });
  }
  if (g.auditedFinancials !== null) {
    out.push({
      key: "audit",
      text: g.auditedFinancials
        ? "Its financial statements were audited by an independent accountant."
        : "It reported that its financial statements were not audited by an independent accountant.",
      source: "Part XII, line 2b",
    });
  }

  if (f.volunteers) {
    out.push({
      key: "volunteers",
      text: `Reported ${f.volunteers.toLocaleString("en-US")} volunteers.`,
      source: "Part I, line 6",
    });
  }

  const d = f.disclosures;
  if (d.posts990OnOwnWebsite) {
    out.push({ key: "openness", text: "Posts its tax return on its own website.", source: "Part VI, line 18" });
  }
  if (d.usesProfessionalFundraisers) {
    out.push({
      key: "proFundraisers",
      text: "Paid outside professional fundraisers.",
      source: "Part IV, line 17",
    });
  }

  return out;
}
