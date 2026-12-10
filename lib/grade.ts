// The grade: a number out of 100 and a letter, computed only from figures
// stored in data/charities.json (which come from each charity's IRS return).
// Thresholds come from Charity Navigator's Encompass methodology and BBB
// standards; the factor weights and governance points are our own choice.
// See docs/research-findings.md section 2.

export type Filing = {
  revenue: number | null;
  contributions: number | null;
  noncashContributions: number | null;
  assetsEndOfYear: number | null;
  liabilitiesEndOfYear: number | null;
  netAssetsEndOfYear: number | null;
  expenses: {
    total: number | null;
    programs: number | null;
    management: number | null;
    fundraising: number | null;
  };
  governance: {
    votingBoardMembers: number | null;
    independentBoardMembers: number | null;
    conflictOfInterestPolicy: boolean | null;
    whistleblowerPolicy: boolean | null;
    documentRetentionPolicy: boolean | null;
    ceoPayReviewed: boolean | null;
    auditedFinancials: boolean | null;
  };
};

export type FactorKey = "programs" | "fundraising" | "reserves" | "liabilities" | "governance";

export type Factor = {
  key: FactorKey;
  weight: number;
  // 0 to 1, or null when the factor does not apply or data is missing
  score: number | null;
};

export type Grade = {
  score: number; // 0 to 100, rounded
  letter: string;
  factors: Factor[];
  mostlyDonatedGoods: boolean;
  smallCharity: boolean;
  donorFunded: boolean;
  reserveMonths: number | null;
};

// Linear between "zero" and "full", capped to 0..1. Works for both
// directions (higher is better, or lower is better).
function curve(x: number | null, zero: number, full: number): number | null {
  if (x === null || !Number.isFinite(x)) return null;
  const t = (x - zero) / (full - zero);
  return Math.max(0, Math.min(1, t));
}

function ratio(a: number | null, b: number | null): number | null {
  return a === null || b === null || b === 0 ? null : a / b;
}

const GOVERNANCE_POINTS: { key: keyof Filing["governance"] | "independentMajority"; points: number }[] = [
  { key: "independentMajority", points: 5 },
  { key: "auditedFinancials", points: 5 },
  { key: "conflictOfInterestPolicy", points: 3 },
  { key: "whistleblowerPolicy", points: 3 },
  { key: "documentRetentionPolicy", points: 2 },
  { key: "ceoPayReviewed", points: 2 },
];

function governanceScore(g: Filing["governance"]): number | null {
  let earned = 0;
  let possible = 0;
  for (const { key, points } of GOVERNANCE_POINTS) {
    let answer: boolean | null;
    if (key === "independentMajority") {
      const share = ratio(g.independentBoardMembers, g.votingBoardMembers);
      answer = share === null ? null : share > 0.5;
    } else {
      answer = g[key] as boolean | null;
    }
    if (answer === null) continue; // unanswered on the return: left out, not counted as No
    possible += points;
    if (answer) earned += points;
  }
  return possible === 0 ? null : earned / possible;
}

export function letterFor(score: number): string {
  const cuts: [number, string][] = [
    [97, "A+"], [93, "A"], [90, "A-"], [87, "B+"], [83, "B"], [80, "B-"],
    [77, "C+"], [73, "C"], [70, "C-"], [67, "D+"], [63, "D"], [60, "D-"],
  ];
  for (const [cut, letter] of cuts) if (score >= cut) return letter;
  return "F";
}

export function gradeFiling(f: Filing): Grade {
  const e = f.expenses;
  const smallCharity = f.revenue !== null && f.revenue < 2_000_000;
  const donatedShare = ratio(f.noncashContributions, f.contributions);
  const mostlyDonatedGoods = donatedShare !== null && donatedShare > 0.5;
  const giftsShare = ratio(f.contributions, f.revenue);
  const donorFunded = giftsShare !== null && giftsShare > 0.4;

  const programShare = ratio(e.programs, e.total);
  const costPerDollar = ratio(e.fundraising, f.contributions);
  const reserveYears = ratio(f.netAssetsEndOfYear, e.total);
  const reserveMonths = reserveYears === null ? null : reserveYears * 12;
  const liabilityShare = ratio(f.liabilitiesEndOfYear, f.assetsEndOfYear);

  const factors: Factor[] = [
    { key: "programs", weight: 40, score: curve(programShare, 0.5, smallCharity ? 0.7 : 0.85) },
    {
      key: "fundraising",
      weight: 20,
      score: donorFunded
        ? mostlyDonatedGoods ? curve(costPerDollar, 0.25, 0.05) : curve(costPerDollar, 0.5, 0.2)
        : null,
    },
    { key: "reserves", weight: 10, score: curve(reserveMonths, 1, mostlyDonatedGoods ? 3 : 6) },
    {
      key: "liabilities",
      weight: 10,
      score: curve(liabilityShare, 0.7, donorFunded && !smallCharity ? 0.3 : 0.5),
    },
    { key: "governance", weight: 20, score: governanceScore(f.governance) },
  ];

  const counted = factors.filter((x) => x.score !== null);
  const totalWeight = counted.reduce((s, x) => s + x.weight, 0);
  const earned = counted.reduce((s, x) => s + x.weight * (x.score as number), 0);
  const score = totalWeight === 0 ? 0 : Math.round((earned / totalWeight) * 100);

  return { score, letter: letterFor(score), factors, mostlyDonatedGoods, smallCharity, donorFunded, reserveMonths };
}
