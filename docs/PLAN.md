# Build plan (Dec 10, 2026)

Written after a round of research on data sources, partner APIs, competitors and habit design. Where this differs from `BUILD_HANDOFF.md`, this file wins.

## What changed from the handoff

| Topic | Handoff said | Now |
|---|---|---|
| Expense split (programs, admin, fundraising) | ProPublica API, unverified | ProPublica does not have it. It comes from the IRS e-file XML (Form 990 Part IX, line 25). Tested on Islamic Relief USA and Direct Relief: the three columns add up exactly to the total. |
| ProPublica | Main source | Used only to find each charity's latest filing. Every number on screen comes from one IRS XML return. |
| Charity Navigator | One credited input to the grade | Dropped. Its terms say ratings "may not be used in any other calculation" and bar competing products. |
| Tax-exempt status | Not planned | Added: IRS Pub 78 list plus the auto-revocation list. Free, official, updated monthly. |
| LaunchGood | Optional | Stretch goal: a "Give on LaunchGood" link for charities that have a matching campaign. Link only, no LaunchGood numbers on screen. |

## Stack (approved)

- Next.js + TypeScript + Tailwind, hosted free on Vercel. Every push to `main` updates the live link.
- Phone first, and it must also look right on a laptop (judges may use either). On desktop the app sits in a centered column.
- No sign-in. Streak and choices live in `localStorage`.
- Web app manifest so it can be added to the home screen.

## Data pipeline

One script, `scripts/build-data.ts`, run on a laptop. Output is checked in as `data/charities.json`. The live app never calls these sources.

For each charity in `data/charity-list.csv` (name, EIN, donation URL, zakat policy URL):

1. **Find the latest return.** ProPublica org JSON gives `latest_object_id`. The IRS yearly index CSV gives the batch zip for that object id.
2. **Read the XML** straight out of the IRS zip with byte-range requests (no 200 MB downloads). From one return, take:
   - Program services, management and general, fundraising, total (Part IX line 25, columns B to D)
   - Total revenue, contributions, total assets and liabilities at end of year
   - Fiscal year start and end dates
3. **Check status.** EIN must be in Pub 78 and not on the revocation list.
4. **Verify automatically.** Fail the build if B + C + D does not equal the total, if any figure is missing without being marked "Not available", or if a charity has no e-filed Form 990.
5. **Store the source** for every figure: the return's object id, fiscal year end, and a link to the filing.

Labels say "Fiscal year ending Jun 2025", never a bare year (the IRS and ProPublica disagree on how to name a year).

Who gets left out: charities with no e-filed full Form 990 (990-EZ has no Part IX split, 990-PF is a private foundation), and anyone failing the status check. They are listed in the build output, not shown in the app.

**Prove it small first:** run on 10 charities and check them by hand before scaling to 40 to 60.

## The grade

A number out of 100 with a letter (A+ to F), built only from the stored figures. Every factor is shown with its inputs. Thresholds and sources: `docs/research-findings.md` section 2.

| Factor | Measure | Proposed weight |
|---|---|---|
| Money reaching programs | Program services / total expenses | 40 |
| Fundraising efficiency | Fundraising cost per $1 of contributions | 20 |
| Financial stability | Months of spending covered by net assets; liabilities vs assets | 20 |
| Governance | Independent board, audit, policies, as answered on the 990 | 20 |

Overhead (admin + fundraising) is shown on the "Where $100 goes" bar but is not its own factor, so a charity is not punished twice. This follows the "Overhead Myth" letter that Charity Navigator, GuideStar and BBB signed in 2013.

**Zakat is not in the grade.** It is a separate fact: "Publishes a zakat policy" with a link to the charity's own page, or "No zakat policy found". Mainstream charities are not marked down for this.

## AI matching (the guardrail in code)

- `POST /api/match` sends the user's words plus the table's charity IDs, names, causes and missions to Claude.
- Claude returns up to 3 IDs and a "why this fits you" line for each.
- The server rejects any ID not in the table and any line containing a digit. Numbers on screen come only from `charities.json`.
- If the API call fails or times out, fall back to plain keyword matching on causes, so the demo never breaks.
- The Claude API key stays on the server (Vercel environment variable).

## Screens

Design direction C "Milestone path" with D's full-screen finale, orange (see CLAUDE.md). Checked with `de-slop-design` and `/impeccable critique` before showing.

1. **Today:** milestone path (3, 7, 14, 30, Ramadan goal, 100), today's charity, "Give $3 now".
2. **Find:** type a cause, zakat or sadaqah, top 3 (best match large, two rows).
3. **Charity:** grade, "Where $100 goes" bar, factor rows, zakat policy link, "See the filing".
4. **Give:** opens the charity's own donation page (or its LaunchGood campaign, stretch). The app never touches money.
5. **I gave:** the user taps to confirm on return (no partner offers a donation webhook). Full-screen finale: day number, progress to the next milestone.
6. **My giving:** milestones reached, money per charity, "Only you can see your streak."

**Forgiving streak:** one missed day a week does not break it. Research supports this: planned skip days raised goal success (Sharif and Shu), and one miss barely dents habit strength (Lally, UCL 2009). It also fits not turning good deeds into a game.

## Where we stand apart

- **Ritmo** (closest: daily giving with AI reading filings) holds money in a donor-advised fund. We send people straight to the charity.
- **Good Measure Giving** scores charities from 990s but has no habit or daily giving.
- **LaunchGood Ramadan Challenge** has daily giving but no trust grade.
- We combine the daily habit, a grade a donor can check line by line, and Muslim-specific needs (zakat policy, Ramadan goal, private streak).

## Pitch facts (sourced)

- US Muslims gave about $1.8B in zakat in 2021, about $2,070 per household (Lilly School of Philanthropy, 2022).
- In 2020 Muslim Americans gave about $3,200 on average vs $1,905 for other Americans (Lilly School and Islamic Relief USA, "Muslim American Giving 2021").
- Recurring donors give far more over their lifetime than one-time donors (Neon One, 2026: $7,288 vs $3,607). Vendor data; say so if used.
- $3 a day is $1,095 a year.

## Timeline

| Day | Goal |
|---|---|
| Thu Dec 10 | Scaffold, deploy to Vercel (public link today). Data script working on 10 charities. Draft charity list to Farhan. |
| Fri Dec 11 | Full charity table verified. Find, results, charity detail on real data. |
| Sat Dec 12 | Today, streak, give, finale, My giving. AI matching with guardrail. Test on a real phone and a laptop. |
| Sun Dec 13 | Fixes only until mid-afternoon. Video. Submit by 8 PM Central. Then freeze. |

**Cut line if Saturday slips** (drop in this order): LaunchGood links, My giving detail, Ramadan goal milestone, AI matching (keyword fallback stays).

## Decisions for Farhan (recommended default in brackets)

1. Grade weights [as in the table above]
2. Daily amount [$3, matching the design]
3. LaunchGood "Zakat-verified" flag [show only as "Zakat-verified on LaunchGood", per campaign, never as our zakat answer]
4. App name [open]
5. Claude API key [needed by Saturday]
6. LaunchGood developer app [only if we do the stretch goal]
