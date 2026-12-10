# Build handoff: daily giving app for the BuildGood hackathon

Read this whole file before doing anything. It contains everything decided so far. Assume nothing beyond it. Where something is marked OPEN, ask Farhan before deciding.

Written Thursday Dec 10, 2026, morning, Central Time.

---

## 1. Who you are working with

- **Farhan Dada.** Data analyst, comfortable with data and logic, not a professional front-end developer. He is directing; you are doing the building ("you're going to be cooking everything").
- He may have teammates. Their status is OPEN (see section 12).
- **How he wants you to work:**
  - For any build step, propose the approach first, ask clarifying questions, and wait for his go-ahead before writing code.
  - Ask clarifying questions one at a time.
  - Verify facts before stating them. Never give a guessed number.
  - Research and answer from findings. Do not tell him to go ask someone.
  - When troubleshooting, give the whole picture in one reply, not one fix per message.
  - Keep replies short. No em dashes anywhere, in replies or in app copy.
  - He gives blunt feedback ("this looks AI", "trash"). Respond by asking what specifically is off.

---

## 2. The hackathon

**BuildGood: Ramadan Global Buildathon**, hosted by LaunchGood with Replit. Farhan is accepted and registered.

| Item | Detail |
|---|---|
| Build week | Mon Dec 7 to Sun Dec 13, 2026 |
| **Deadline** | **Sun Dec 13, 11:59 PM Eastern = 10:59 PM Central.** Same moment for everyone. |
| Submit | A live app at a public link, a link to the code, a demo video of 4 minutes or less, a short note describing the project, and a list of the tools used |
| Portal | https://portal.buildgood.dev/ramadan-buildathon-2026 |
| Official pages | https://build.launchgood.com (also /guide, /tracks, /faq, /llms.txt) |

**Rules that affect how you build**

1. **Must be a new project started this week.** No existing app or product. Top finalists are checked.
2. **Judges check commit history** to confirm the build happened during build week. Use a GitHub repo and commit often with real messages from the first hour. A private repo is fine; judges ask for access if needed.
3. **The app must be live at a public link.** A free host is fine. An app that only runs locally cannot be judged.
4. **Judges must get in without friction.** No sign-in, or a test account with email and password in the submission.
5. **Frozen at the deadline.** App and code must stay unchanged until winners are announced.
6. **Any tools allowed.** Replit is not required. State which tools were used at submission.
7. No fabricated numbers about real organizations (our own rule, see section 7).

**Judging: five questions, each scored 1 to 5 with a written reason**

1. Useful: does a real person need this?
2. Works: did we see it work?
3. Clear: does the demo explain it?
4. Creative: is it a fresh take?
5. Track question.

"No points for code, polish or English." Judges look at what the app does for people. A small app that visibly works beats an ambitious one that half works.

**Track: Social Good.** "Tools that help people give, volunteer, or support a cause." Track question: "How much good does it do: how many people it reaches, and how much it helps each one?" The LaunchGood API is optional for this track.

Prizes: $2,000 in Replit credits per track winner. Bonus awards for Best Design and Best Social Reach (Farhan does not care about Social Reach).

---

## 3. The product

**One sentence:** an app that helps Muslims build a small daily giving habit and shows, with real public numbers, that the charity they give to is trustworthy.

**Why:** people want to give, especially in Ramadan, but do not know which charities to trust, and big once-a-year giving is easy to skip. $5 a day is $1,825 a year. $1 a day is $365. One hundred people at $5 a day is $182,500 a year.

**Target experience:** from opening the app to giving in under 180 seconds. Simple at first glance, full detail only when someone asks for it.

**Name:** OPEN. Options floated: Amanah, ClearGive, Sadaqa Score. Farhan has not picked.

**Known similar products** (so the pitch is honest)
- Ritmo: $1 a day giving with AI reading nonprofit tax filings. Closest competitor.
- LaunchGood's own Ramadan Challenge: scheduled daily giving with a streak.
- Charity Navigator: charity ratings, general audience.

**What makes this one different:** it is built for Muslim giving specifically (zakat versus sadaqah, charities graded on what Muslim donors ask about, Ramadan and the last ten nights), it combines the daily habit with the trust grade in one place, and the streak is private.

---

## 4. Scope for this week

**Must have (the demo depends on these)**

1. **Today screen.** Streak count, last seven days, today's suggested charity, one button: "Give $5 now."
2. **Find.** Type a cause (example: "Gaza"), answer two quick questions (zakat or sadaqah, then type of aid), get the top 3 matches. The best match is shown large, the other two as rows.
3. **Charity detail.** Overall letter grade with a number out of 100, a "where $100 goes" bar (programs, fundraising, admin), a factor-by-factor breakdown, and a link to the public filing the numbers come from.
4. **Give.** The button opens the charity's own donation page. The app never handles money.
5. **Confirmation.** After the user returns and confirms they gave, the streak goes up and a payoff screen shows the day count, total given, and yearly pace.
6. **A curated, verified data set** of roughly 40 to 60 charities (section 7).

**Should have if time allows**

- Compare view for the top 3 side by side.
- Daily reminder (web push or a simple "add to calendar" fallback).
- Light and dark modes.
- A "how we score" page explaining the grade.

**Not this week**

- Payments or holding money in any form.
- Accounts and sign-in (state lives on the device).
- A Ramadan giving plan that splits a budget across the month.
- Masjids and organizations with no public filings.
- Charities outside the US (the filing data is US only). Mention as a later phase in the video.
- Any mock screens showing money flowing through the app or the app's overhead. Farhan raised this; it was decided against because judges score what they see working. Put the expansion story in the last 20 seconds of the video.

---

## 5. Decisions already made

| Topic | Decision |
|---|---|
| Platform | Mobile-first web app that can be added to the home screen. One link for judges, no app store. |
| Sign-in | None. Streak and choices are saved on the device. |
| Results | Top 3, not top 5. |
| Score format | Letter grade (A+ to F) with a number out of 100 beside it. Not stars. |
| Charities | Muslim-led and mainstream organizations both included. |
| AI | Required. AI matches the user's request to charities and writes the plain-language "why this fits you" line. AI never produces a number. |
| Money | Hand off to the charity's own donation page. |
| Streak | Private by default. Copy on screen: "Only you can see your streak." This matters to Muslim users who do not want good deeds turned into a public game. |
| Charity Navigator | Do not scrape it and do not rebuild its ratings. Its API terms bar products that compete with its database. Show its overall star rating as one credited input with a link to its page, if its free API provides it. |
| Demo video | Farhan records 6 to 7 minutes raw with his group; it gets cut to 4 minutes. |

---

## 6. The score

An overall grade out of 100, mapped to a letter, with a visible breakdown. The weights are OPEN: propose them to Farhan with reasoning.

| Factor | What it measures | Source |
|---|---|---|
| Money reaching programs | Program expenses as a share of total expenses | Form 990 |
| Overhead kept low | Admin plus fundraising share. A marker, not the verdict. | Form 990 |
| Fundraising efficiency | Cost to raise each dollar | Form 990 |
| Financial stability | Assets against liabilities, reserves | Form 990 |
| Openness | Files publicly, publishes reports, states a zakat policy | Filing plus the charity's own site |
| Independent rating | Charity Navigator stars, credited and linked | Charity Navigator free API |

Farhan agrees that low overhead alone does not mean a charity is effective. Overhead stays visible as a marker, but the grade must rest on all factors.

---

## 7. Data and the guardrail against invented numbers

This is the part most likely to sink the project if done carelessly. Real organizations are being graded.

**Sources**

- **ProPublica Nonprofit Explorer API** (free, GET only, base `https://projects.propublica.org/nonprofits/api/v2`). Returns extracted Form 990 data. Documented fields include `totrevenue`, `totfuncexpns`, `totassetsend`, `totliabend`, plus 40 to 120 additional fields per filing using IRS element names.
- **UNVERIFIED, do this first:** the docs do not name program service expenses, management, or fundraising as separate fields. Confirm on day one whether the API exposes that split. If not, fall back to the raw IRS e-file 990 data (Part IX, functional expenses).
- **Charity Navigator GraphQL API**, free tier: EIN, name, address, alert level, mission, overall rating details. Factor breakdowns and expense ratios are not listed as free. Check its terms before using anything.
- **Each charity's own website** for the donation page link and stated zakat policy.

**Guardrail (non-negotiable)**

1. Every number shown in the app comes from a stored, verified data table built from filings. The model never writes a number.
2. The AI only chooses among charities already in the table and writes the explanation sentence.
3. An automatic check compares every number on screen against the table before display and blocks any mismatch.
4. Missing data shows as "Not available." Never an estimate.
5. Every figure is labeled with its filing year and links to the source filing.
6. Organizations with no public filing are left out.

**Charity list:** Farhan has no list. Draft 40 to 60 well-known charities across the causes Muslim donors give to (emergency relief, Gaza and other crises, water, orphans, medical, education, local US need), Muslim-led and mainstream, and give it to him to edit. Each needs an EIN and a filing on record.

**Zakat eligibility** must come from the charity's own published statement. Do not infer it.

---

## 8. Suggested build (propose this, do not assume it)

Farhan asked to use Claude Code and left the stack open. A reasonable proposal to put to him:

- Next.js with TypeScript, Tailwind for styling, deployed on Vercel (free, public URL, automatic deploys from GitHub).
- Charity data as a checked-in JSON file generated by a script that pulls from the APIs, so the live app does not depend on those APIs staying up during judging.
- An API route that calls the Claude API for matching and the explanation line, with the charity table passed in as the only allowed source.
- Streak and choices in `localStorage`, wrapped in try/catch.
- A web app manifest so it installs to the home screen.

Farhan's personal laptop is a Mac.

---

## 9. Design

**History, so you do not repeat it.** Three rounds were rejected before a fourth was called "a little bit better":

1. Four color variations of the same card layout (white and blue, navy and gold, green header, lilac). Verdict: "looks hella AI."
2. Three concept pieces (a nutrition-style label, a screen-as-chart, a school report card). Verdict: "even worse." Do not use metaphors or gimmicks.
3. One restrained direction across four screens. Verdict: getting better, not there yet. He did not say what specifically is still off. **Ask him that first, with a screenshot or a named app as reference, before designing anything.**

Current mockups, for reference only: https://claude.ai/artifact/NzLD2jypCFVS6SJkeJN3Uo

**Tokens used in round 3 (a starting point, not approved)**

| Token | Value |
|---|---|
| Background | #FFFFFF |
| Surface | #F3F3F1 |
| Text | #111111 |
| Muted text | #5F6368 |
| Hairline | #E8E8E6 |
| Accent | #0A7B45, used only on the primary action and the grade |
| Typeface | Onest (Google Fonts), weights 400 to 700 |
| Radius | 16 for controls, 24 for surfaces |
| Icons | Lucide |

**Rules he has effectively set**

- One focal point and one primary action per screen.
- No stacks of rounded cards, no pill tags, no gradients, no purple, no pastel page with white cards, no letter-in-a-square fake logos, no emoji as icons, no beige.
- Flat surfaces. Rows with hairlines for lists.
- The key number on each screen is several times larger than the body text.
- Buttons say the outcome ("Give $5 now"), never "Continue" or "Get started."
- Tap targets at least 44px. No fake status bar.
- Render the screen and look at it before showing him.

A design skill written for this project, `de-slop-design` (SKILL.md), captures these rules. Farhan has the file; ask him to add it to the repo. Public design skills worth installing in Claude Code if he wants more help: Anthropic's `frontend-design` and `impeccable` by Paul Bakaus. Check their current install commands before running anything.

**Screens and their copy (round 3)**

1. **Today:** "Your giving streak" / "12 days" / seven day markers / "You've given $60 so far. Keep up $5 a day and that's $1,825 in a year." / "Today's $5 goes to [charity]" / "Grade A+. $88 of every $100 reaches people in Gaza." / button "Give $5 now" / link "Choose a different charity". Tabs: Today, Find, My giving.
2. **Find:** search field / "Best match for you" / charity name with grade / "$88 of every $100 reaches food and medical aid in Gaza." / $100 bar / buttons "Give to this charity" and "Why A+" / "Also strong" with two rows.
3. **Why A+:** name / grade and "96 out of 100" / "Where $100 goes" bar / "How it scored" rows / "See the public filing behind these numbers" / buttons "Give $5 a day" and "Give once instead".
4. **Given:** "Day 13" / "Your $5 went to [charity]." / "$65 given in 13 days" / "$1,825 a year at this pace" / "Only you can see your streak." / "Done" / "Change my daily reminder".

All charity names and figures in the mockups are placeholders. Never ship placeholder numbers.

---

## 10. Plan for the time left

| Day | Goal |
|---|---|
| Thu Dec 10 | Repo created and first commit. Stack agreed. Data question in section 7 resolved. Design reference from Farhan and one screen approved. Draft charity list to Farhan. |
| Fri Dec 11 | Data table built and verified. Find, results, and detail working on real data. Deployed to a public URL. |
| Sat Dec 12 | Today, streak, give hand-off, confirmation. AI matching with the guardrail. Test on a real phone. |
| Sun Dec 13 | Bug fixes only until mid-afternoon. Record and cut the video. Submit by 8 PM Central to leave a buffer. Do not touch the app or repo after submitting. |

Deploy on day one and keep it deployed. A working link at all times protects against a last-day failure.

---

## 11. Demo video (4 minutes maximum)

Structure it around the four judging questions:

1. The problem, in one real person's words (20 seconds).
2. Live walk-through on a phone: open, search "Gaza", pick, see the grade, give, streak goes up (about 2 minutes). This is the "did we see it work" proof.
3. Where the numbers come from and the guardrail (30 seconds).
4. What comes next: more countries, masjids, a Ramadan giving plan (20 seconds).

---

## 12. Open questions for Farhan, in priority order

Ask one at a time.

1. What specifically still looks off in the round 3 design, and is there a screenshot or app he wants it to feel like?
2. Are teammates confirmed, and was each one accepted into BuildGood? (Each must have applied and been accepted. Applications closed Dec 6.)
3. Has he joined the BuildGood Discord and checked the portal for anything not on the public pages (session times, AI feedback midweek, new prizes)?
4. The app name.
5. Approval of the stack in section 8.
6. Score weights in section 6.
7. Default daily amount: $1, $5, or user's choice.
8. Does he have a Claude API key for the matching feature?
