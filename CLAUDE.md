# Five a Day, the daily giving app (BuildGood Ramadan Buildathon)

Full context lives in `docs/BUILD_HANDOFF.md`. Read it before any build work. This file is the short version plus what changed since it was written.

## Deadline and hard rules
- **Deadline: Sun Dec 13, 2026, 10:59 PM Central** (11:59 PM Eastern). Aim to submit by 8 PM Central.
- Judges check commit history. Commit small and often with real messages. Push to `origin main` after each working step.
- App must be live at a public link at all times. Deploy early, keep it deployed.
- No sign-in for judges. State lives on the device.
- After submission, do not touch the app or the repo.
- Never add a `Co-Authored-By: Claude` line to commits or PRs.

## Data guardrail (non-negotiable)
- Every number on screen comes from the checked-in, verified charity table built from public filings. The AI never writes a number.
- AI only picks among charities in the table and writes the "why this fits you" line.
- Missing data shows "Not available". Never estimate. Every figure is labeled with its filing year and links to the source.
- Never ship placeholder names or figures. Mockup numbers are placeholders.
- Zakat eligibility only from the charity's own published statement.

## Design
- Picked direction (Dec 13, replaces the Dec 10 milestone path): **"Coin jar" in forest green and gold.** Canvas: https://claude.ai/artifact/8pEeVX6y4J2A1BTq6txnED (Round 2, palette 2).
  - First open: a $5 coin over a jar on green. The button drops the coin in, then the cause question.
  - Find: one tap on a cause goes to results. Zakat and place are filters there. The grade sits on a gold coin.
  - Today: streak number, the week as coin slots, the month's jar. Finale: green, coin drops in with a clink, count ticks up.
  - My giving: jar, total, six milestone coins, money per charity.
  - Farhan rejected: yellow screens, thick black outlines, hard button shadows, chunky condensed headlines (big numbers stay condensed).
  - Demo video only: `/?demo=N` seeds N sample days, `/?demo=reset` clears. Nothing links to them.
- Run the `de-slop-design` skill (in `.claude/skills/`) before designing any screen and again before showing work.
- One focal point and one primary action per screen. Buttons say the outcome ("Give $3 now"). No card stacks, pill tags, gradients, purple, beige, emoji icons, fake status bars. Tap targets 44px+.
- Render and look at every screen before showing Farhan.

## Working with Farhan
- Propose the approach and wait for a go-ahead before each build step. Ask clarifying questions one at a time.
- Keep replies short. No em dashes anywhere, in replies or app copy.
- Verify facts before stating them. Never guess a number.
- When he says something "looks AI", ask what specifically is off.

## Status (Dec 13, afternoon)
- Stack approved and live: https://daily-giving.vercel.app (Vercel, auto-deploys from `main`).
- Plan with research findings: `docs/PLAN.md` (wins over the handoff where they differ).
- Data: `python3 scripts/build_data.py` builds `data/charities.json` from IRS 990 e-file XML. 46 charities pass. Draft for Farhan: `docs/charity-list-draft.md`.
- Decided Dec 13: the app is named **Five a Day**, and it suggests **$5** a day. The link stays daily-giving.vercel.app.
- Added Dec 13, late afternoon: Back from the cause step to the front page, "Home" on Today opens the front page (it read "Five a Day" until about 6:15 PM; Back on the Find cause step reads "Home" and goes there too, before and after the first gift), time left today plus a pulsing slot on Today, view transitions between screens (`app/template.tsx`, slide classes in `globals.css`), "Share my streak" picture drawn on the device (`components/ShareStreak.tsx`), green status bar on the green screens (`lib/chrome.ts`).
- Routes are kept alive when you move between tabs, so a component can already be mounted when something happens on another screen. Pass such signals through a store (see the finale signal in `lib/give.ts`), not a value read once on mount.
- Changed Dec 13, about 5 PM, from Farhan's phone feedback: Find offers 8 causes (Food, Clean water, Medical care, Shelter, Orphans, Children, Education, Refugees; the list is `TILES` in `components/Finder.tsx`, each one a cause tag in the table). Gaza is a place in the place menu, not a cause. A tapped cause is kept apart from typed text, so Back shows the buttons again. Today no longer embeds the cause question before the first gift; it shows a 0 day screen and "Pick a cause" goes to Find. Tabs switch with no animation; only deeper and back links slide. The front page open state is a store (`lib/front.ts`).
- Added Dec 13, about 5:30 PM: a second give button on the results, "Or give to a ... campaign on LaunchGood" (`lib/launchgood.ts`). It links to LaunchGood's own Discover page for the cause, shows no campaign names or amounts, says the campaigns are not graded, is hidden when "Zakat only" is on, and its gifts are saved under the id `launchgood`. Back slides through `lib/back.ts` (a hand-run view transition around `router.back()`, because Next does not animate history moves). The other charities on the results have a chevron and a "Tap a charity" line. With the AI key set, the search box says "Ask AI" and results say "Best fit, picked by AI". `aiEnabled` is read at build time, so adding the key needs a redeploy.
- Changed Dec 13, about 6 PM, after Farhan said the screens felt like too much text: giving shows a three-step bar (`Steps` in `components/GiveButton.tsx`): pick a charity, pay on their site, add it to your jar. The confirm button reads "Yes, add $5 to my jar". On the charity page the grade, the spending split and a one-line zakat status stay visible; "How the grade adds up", "Where it works" and "Good to know" are closed sections (`components/Fold.tsx`).
- Still open: Claude API key (Farhan has to add `ANTHROPIC_API_KEY` in Vercel; until then Find uses keyword matching).
- Changed Dec 13, about 7:30 PM, from Farhan's feedback (steps unclear, too many words): Find asks the place on its own step after the cause ("Where should it help?", step `where` in `components/Finder.tsx`; AI results and "Show every charity" skip it). One five-step bar (`components/Steps.tsx`) runs through the flow: cause, place, charity, pay on their site, add to jar. Farhan's rule for copy: if the picture already says it, leave the words out.
- Added Dec 13, about 7:45 PM: "Round up a purchase instead" on the amount step (`components/GiveButton.tsx`). The person types what they spent and the gift is the change to the next dollar. Bank-linked (Plaid) round-ups are not built, because they need sign-in and bank access; the app only says they come next. My giving shows the last 7 days against the 7 before.
- Added Dec 13, about 7:40 PM: the front page shows one quote a day under the headline in place of the tax return line (`lib/quotes.ts`: Sahih Muslim 2588, Sahih al-Bukhari 5352, Qur'an 34:39, each copied word for word from its linked source). No giving statistic: the "$1 comes back as more" claim had no source that held up, and the only numbers on screen come from the charity table.
- Bug pass Dec 13, about 8:30 PM: typing a charity's name on Find now returns that charity (a plain cause word such as "water" still searches by cause); the top pick is the best charity with a confirmed donation page and reads "Best grade you can give to here" when a better graded one without a page sits below it; a give button closes its question after a gift and tells the screen around it through an effect; damaged saved gifts are skipped on load (`isGift` in `lib/streak.ts`); the streak store re-reads the clock every minute so Today rolls over at midnight; "0,50" is fifty cents. Not fixed: Back on browsers without the Navigation API always goes to the fallback page (`components/BackLink.tsx`). Three charities have no confirmed donation page: islamic-relief-usa, mercy-usa, muslim-aid-america.
- Changed Dec 13, about 8:45 PM: Farhan found the quote on the front page too apparent and off center, so it moved to the finale (a small line under "Your $5 went to...", hidden on screens under 600px tall) and the front page has its tax return line again. The finale shrinks its number and jar on screens under 720px tall to make room, and the big number is no longer clipped at the top and bottom.
- Changed Dec 13, about 9 PM: Farhan did not notice the LaunchGood button until he scrolled. It is now a gold filled button, "Or give on LaunchGood", with the cause and "Not graded here." as a small second line inside it (`note` on `GiveButton`, `launchgoodNote` in `lib/launchgood.ts`). The results are tightened (88px grade coin, smaller gaps) so both give buttons show on a 390 by 664 screen. LaunchGood campaigns stay ungraded.
