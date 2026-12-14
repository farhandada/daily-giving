# Demo video and submission

What judges score (from build.launchgood.com): five questions, 1 to 5 each, with a reason. Useful (does a real person need this?), Works (did we see it work?), Clear (does the demo explain it?), Creative (is it a fresh take?), and the Social Good track question: how many people it reaches, and how much it helps each one. "No points for code, polish or English." Judges also try every app themselves. Best Design is one heart per judge.

Video: 4 minutes or less. Show the app working, not slides or code.

## Before recording

- [ ] **Load a sample streak.** On the phone and browser you will record with, open https://daily-giving.vercel.app/?demo=reset to see the first screen as a new visitor. For the streak part, open https://daily-giving.vercel.app/?demo=6: it fills in six sample days of $5 ending yesterday, so the gift you confirm on camera lands on the 7 day mark. Say on camera that the earlier days are sample data. Nothing in the app links to these two addresses.
- [ ] Use one browser and stay in it. On iPhone, Safari and an app added to the home screen keep separate streaks.
- [ ] Record on the live link, https://daily-giving.vercel.app, not localhost.
- [ ] Turn on Do Not Disturb so no notifications show up mid-recording.
- [ ] Turn the phone's sound on (ring switch too) so the coin clink is heard when the coin lands.
- [ ] Record the whole walk-through twice, so there's a backup if anything glitches.
- [ ] If the Claude key is in by then, decide whether to show the free-text search (see the optional beat below). Test it on the live site first.

## Two clips, one cut

The first screen only shows on an empty device, and the "7 day mark" finale needs the sample streak, so record two clips and join them.

- **Clip 1 (0:00 to 0:35):** open `/?demo=reset`. First screen, tap "Pick a cause to start", the coin drops, the cause buttons appear. Stop.
- **Clip 2 (0:35 to the end):** open `/?demo=6`. It lands on Today. Tap the Find tab, tap Food, and carry on with the script from there.

## Script (about 4:00)

| Time | What's on screen | What to say | Scores |
|---|---|---|---|
| 0:00 to 0:20 | A face, or the phone on the first screen | One real person's problem in their words: they want to give, especially in Ramadan, but don't know which charities to trust, and a big once-a-year gift is easy to skip. | Useful |
| 0:20 to 0:35 | First screen: the coin over the jar, "Drop in a few dollars. Every day." Tap "Pick a cause to start" and the coin drops in | "Five a Day helps you give a few dollars a day to a charity you can check. Every charity is graded from its own tax return." | Clear |
| 0:35 to 1:05 | Tap Food, then tap Gaza on the "Where should it help?" step. Results appear. Tick "Zakat only". Point at the step bar at the top ("Step 3 of 5") | "I pick a cause, then a place, like Gaza, and I get an answer. The bar shows how many steps are left. With Zakat only on, it shows just the charities that say they accept zakat." | Works, Creative |
| 1:05 to 1:35 | Results: the grade on a gold coin, % spent on programs, fiscal year. Scroll the other matches | "Best grade first. This share is from its latest IRS return, and it says which year." | Works |
| 1:35 to 2:10 | Tap "Full breakdown": grade, where the money went, zakat. Tap "How the grade adds up" to open it. Tap "See the filing" for a second | "Here's how the grade adds up, line by line, and the filing it comes from. Nothing is estimated. If a box is blank, it says Not available." | Works, Clear |
| 2:10 to 2:45 | Tap "Give to ...", the charity's own page opens. Come back to "Step 5 of 5: add it to your jar": the $5 coin is already picked, tap "Yes, add $5 to my jar" | "The app never touches money. I give on the charity's own site, come back, and say how much." | Works |
| 2:45 to 3:10 | Finale: the coin drops into the jar with a clink, the count ticks up to 7, "7 day mark reached", yearly pace. Tap "Remind me daily" | "Every gift is a coin in my jar. My streak stays on my phone unless I choose to share it. One missed day a week doesn't break it. And a reminder brings me back tomorrow." | Useful, Creative |
| 3:10 to 3:25 | Tap Done. Today: the week as coins and the jar for the month. Tap My giving: the milestone coins. Tap "Share my streak" to show the picture (on a laptop it saves the picture instead of opening a share sheet) | "Milestones at 3, 7, 14, 30 days, Ramadan, and 100. And if I want to, I can share my streak as a picture." | Works |
| 3:25 to 3:45 | How we grade page | "Where the numbers come from: the IRS's own e-file data, checked against its list of tax-exempt charities. The AI never writes a number." | Clear |
| 3:45 to 4:00 | Back to the first screen | Reach and what's next (below). | Track |

**Optional beat (only if the Claude key is live and tested):** at 0:35, instead of tapping Food, type "orphans in Gaza who need food" in the Ask AI box and tap "Find my match". Say: "It understands what I mean, but it can only pick charities from our graded list."

**Reach and impact, sourced, pick one or two:**
- $5 a day is $1,825 a year.
- US Muslims gave about $1.8 billion in zakat in 2021, about $2,070 per household (Lilly Family School of Philanthropy, 2022).
- In 2020 Muslim Americans gave about $3,200 on average, against $1,905 for other Americans (Lilly School and Islamic Relief USA, "Muslim American Giving 2021").
- What's next: more charities, masjids, a Ramadan giving plan, and countries beyond the US.

Don't use any other numbers in the video unless they come from the app or a source you can name.

## Short note (paste into the submission)

Five a Day helps Muslims build a small daily giving habit with charities they can check. Pick a cause and a place and get the best-graded match, with a filter for charities that accept zakat. Every grade, share and figure comes from the charity's own IRS Form 990, with the year and a link to the filing; missing data says Not available and is never estimated. You give on the charity's own site (the app never touches money), come back and confirm, and every gift drops a coin in your jar: a private streak with milestones and a daily reminder keeps the habit going. No sign-in: everything stays on your device. 46 charities, Muslim-led and mainstream, all checked against the IRS list of tax-exempt organizations.

## Tools used

Claude Code (Claude Opus 5.5 and Claude Fable 5.2), the Claude API (Claude Haiku 5.5, for matching free-text requests; list it only if the key is live), Next.js, TypeScript, Tailwind CSS, Motion, Vercel, GitHub. The coin sound was made with earshot. Data: IRS Form 990 e-file XML and yearly indexes, IRS Publication 78 and auto-revocation list, ProPublica Nonprofit Explorer (filing links).

## Links

- Live app: https://daily-giving.vercel.app
- Code: the GitHub repo (organizers will ask for access during judging if it's private)
