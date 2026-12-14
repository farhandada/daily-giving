# Five a Day

Give a few dollars a day to a charity you can check.

**Live app:** https://daily-giving.vercel.app (no sign-in; made for phones, works on a laptop too)

Built during the BuildGood Ramadan Global Buildathon, Dec 7 to 13, 2026, for the Social Good track.

## What it does

1. **Find a charity.** Pick a cause (food, clean water, medical care, shelter, orphans, children, education or refugees), then where it should help, and you get the best-graded match first, then the rest. On the amount step you can round up a purchase: type what you spent and the change to the next dollar is your gift (automatic round-ups from a linked bank are not built; the app says they come next). A five-step bar shows how far you are from the first tap to the coin in your jar. You can also give to a LaunchGood campaign for the same cause; those campaigns are not graded here. Gaza is one of the places. A filter keeps only charities that say they accept zakat.
2. **Check it.** Every charity has a page with its grade out of 100, where its money went (programs, admin, fundraising), how the grade adds up, what it says about zakat, where it works, and a link to the tax filing behind every number.
3. **Give on the charity's own site.** The app never touches money. You come back, say how much you gave, and it counts.
4. **Keep the habit.** Every gift drops a coin in your jar. A private streak with milestones at 3, 7, 14 and 30 days, Ramadan and 100 days. One missed day a week does not break it. A calendar reminder brings you back the next day, and Today shows how long is left to drop in the day's coin. You can share your streak as a picture; it is drawn on your device and goes nowhere unless you share it.

Your streak and gifts stay on your device. There are no accounts and nothing about you is sent anywhere.

## Where the numbers come from

Every figure about a charity comes from one public document: its latest IRS Form 990, read straight from the IRS e-file XML.

- `scripts/build_data.py` finds each charity's latest e-filed return in the IRS yearly indexes, reads Part IX (functional expenses), revenue, assets, liabilities, governance answers and Schedule F, and checks the charity is in IRS Publication 78 and not on the auto-revocation list. It refuses to write the table if any check fails, for example if program, management and fundraising costs do not add up to the total.
- The output, `data/charities.json`, is checked in. The live app never calls an outside data source.
- Missing data shows as "Not available". Nothing is estimated. Each figure names its fiscal year and links to the charity's filings on ProPublica Nonprofit Explorer.
- Donation pages and zakat statements were checked by hand on each charity's own site (`data/charity-links.json`).
- How the grade works, in plain words: [/how-we-grade](https://daily-giving.vercel.app/how-we-grade).

## AI, with a guardrail

`app/api/match/route.ts` lets people describe what they want to give to in their own words. Claude (Haiku) chooses up to 3 charities from the table and writes one line on why each fits. The model only sees names, causes, regions, zakat statements and missions. The server drops any charity not in the table and any line that contains a digit, so the AI never puts a number on screen. Without an `ANTHROPIC_API_KEY`, or if the call fails, Find uses keyword matching instead.

## Run it

```bash
npm install
npm run dev
```

Rebuild the charity table (Python 3, no extra packages):

```bash
python3 scripts/build_data.py
```

## Built with

Next.js, TypeScript, Tailwind CSS, Motion, Vercel, the Claude API, and Claude Code. Data from IRS Form 990 e-file XML and its yearly indexes, and IRS Publication 78 and the auto-revocation list. Filing links go to ProPublica Nonprofit Explorer.
