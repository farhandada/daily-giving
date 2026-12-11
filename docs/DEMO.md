# Demo video and submission

What judges score (from build.launchgood.com): five questions, 1 to 5 each, with a reason. Useful (does a real person need this?), Works (did we see it work?), Clear (does the demo explain it?), Creative (is it a fresh take?), and the Social Good track question: how many people it reaches, and how much it helps each one. "No points for code, polish or English." Judges also try every app themselves. Best Design is one heart per judge.

Video: 4 minutes or less. Show the app working, not slides or code.

## Before recording

- [ ] **Start the streak Thursday night.** Make a real gift (even $1) on the live site before midnight, on the phone and browser you will record with. Give again Friday and Saturday. On Sunday the streak shows day 4 with the 3-day milestone done. Starting later leaves the path empty.
- [ ] Use one browser and stay in it. On iPhone, Safari and an app added to the home screen keep separate streaks.
- [ ] Record on the live link, https://daily-giving.vercel.app, not localhost.
- [ ] Turn on Do Not Disturb so no notifications show up mid-recording.
- [ ] Record the whole walk-through twice, so there's a backup if anything glitches.
- [ ] If the Claude key is in by then, decide whether to show the free-text search (see the optional beat below). Test it on the live site first.

## Script (about 4:00)

| Time | What's on screen | What to say | Scores |
|---|---|---|---|
| 0:00 to 0:20 | A face, or the phone on the first screen | One real person's problem in their words: they want to give, especially in Ramadan, but don't know which charities to trust, and a big once-a-year gift is easy to skip. | Useful |
| 0:20 to 0:35 | First screen: "Daily giving", "What do you want to give to?" | "Daily giving helps you give a few dollars a day to a charity you can check. Every charity is graded from its own tax return." | Clear |
| 0:35 to 1:05 | Tap Gaza, then "Yes, it's zakat" | "I pick a cause. It already knows Gaza is a place, so it skips straight to zakat. For zakat it only shows charities that say they accept it." | Works, Creative |
| 1:05 to 1:35 | Results: best grade, % spent on programs, fiscal year. Scroll the other matches | "Best grade first. This share is from its latest IRS return, and it says which year." | Works |
| 1:35 to 2:10 | Tap "Full breakdown": grade, where the money went, how the grade adds up, zakat, where it works. Tap "See the filing" for a second | "Here's how the grade adds up, line by line, and the filing it comes from. Nothing is estimated. If a box is blank, it says Not available." | Works, Clear |
| 2:10 to 2:45 | Tap "Give to ...", the charity's own page opens. Come back, tap $1 or $3, "Yes, I gave" | "The app never touches money. I give on the charity's own site, come back, and say how much." | Works |
| 2:45 to 3:10 | Finale: "4 days in a row", next mark, yearly pace. Tap "Remind me daily" | "My streak is private. Only I can see it. One missed day a week doesn't break it. And a reminder brings me back tomorrow." | Useful, Creative |
| 3:10 to 3:25 | Today: milestone path with 3 days done. Tap My giving | "Milestones at 3, 7, 14, 30 days, Ramadan, and 100." | Works |
| 3:25 to 3:45 | How we grade page | "Where the numbers come from: the IRS's own e-file data, checked against its list of tax-exempt charities. The AI never writes a number." | Clear |
| 3:45 to 4:00 | Back to the first screen | Reach and what's next (below). | Track |

**Optional beat (only if the Claude key is live and tested):** at 0:35, instead of tapping Gaza, type "orphans in Gaza who need food" and tap Find matches. Say: "It understands what I mean, but it can only pick charities from our graded list."

**Reach and impact, sourced, pick one or two:**
- $3 a day is $1,095 a year.
- US Muslims gave about $1.8 billion in zakat in 2021, about $2,070 per household (Lilly Family School of Philanthropy, 2022).
- In 2020 Muslim Americans gave about $3,200 on average, against $1,905 for other Americans (Lilly School and Islamic Relief USA, "Muslim American Giving 2021").
- What's next: more charities, masjids, a Ramadan giving plan, and countries beyond the US.

Don't use any other numbers in the video unless they come from the app or a source you can name.

## Short note (paste into the submission)

Daily giving helps Muslims build a small daily giving habit with charities they can check. Pick a cause, say whether it's zakat, and get the best-graded match. Every grade, share and figure comes from the charity's own IRS Form 990, with the year and a link to the filing; missing data says Not available and is never estimated. You give on the charity's own site (the app never touches money), come back and confirm, and a private streak with milestones and a daily reminder keeps the habit going. No sign-in: everything stays on your device. 46 charities, Muslim-led and mainstream, all checked against the IRS list of tax-exempt organizations.

## Tools used

Claude Code (Claude Opus 5.5), the Claude API (Claude Haiku 5.5, for matching free-text requests; list it only if the key is live), Next.js, TypeScript, Tailwind CSS, Motion, Vercel, GitHub. Data: IRS Form 990 e-file XML and yearly indexes, IRS Publication 78 and auto-revocation list, ProPublica Nonprofit Explorer (filing links).

## Links

- Live app: https://daily-giving.vercel.app
- Code: the GitHub repo (organizers will ask for access during judging if it's private)
