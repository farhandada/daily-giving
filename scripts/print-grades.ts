// Prints every charity's grade. Run: node scripts/print-grades.ts
import { readFileSync } from "node:fs";
import { gradeFiling } from "../lib/grade.ts";

const data = JSON.parse(readFileSync(new URL("../data/charities.json", import.meta.url), "utf8"));
const rows = data.charities.map((c: { name: string; filing: Parameters<typeof gradeFiling>[0] }) => ({
  name: c.name,
  ...gradeFiling(c.filing),
}));
rows.sort((a: { score: number }, b: { score: number }) => b.score - a.score);
const counts: Record<string, number> = {};
for (const r of rows) {
  counts[r.letter] = (counts[r.letter] ?? 0) + 1;
  const parts = r.factors.map((f: { key: string; weight: number; score: number | null }) =>
    `${f.key} ${f.score === null ? "n/a" : (f.score * f.weight).toFixed(1)}`).join(", ");
  console.log(`${String(r.score).padStart(3)} ${r.letter.padEnd(2)} ${r.name.slice(0, 36).padEnd(36)} ${parts}`);
}
console.log("\n" + Object.entries(counts).map(([l, n]) => `${l}: ${n}`).join("  "));
