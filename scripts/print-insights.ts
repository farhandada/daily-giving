// Prints the "good to know" facts for a few charities. Run: node scripts/print-insights.ts [id ...]
import { readFileSync } from "node:fs";
import { insightsFor, fiscalYearLabel } from "../lib/insights.ts";

const data = JSON.parse(readFileSync(new URL("../data/charities.json", import.meta.url), "utf8"));
const ids = process.argv.slice(2);
for (const c of data.charities) {
  if (ids.length && !ids.includes(c.id)) continue;
  console.log(`\n${c.name} (${fiscalYearLabel(c.filing.fiscalYearEnd)})`);
  for (const i of insightsFor(c.filing)) console.log(`  - ${i.text}  [${i.source}]`);
}
