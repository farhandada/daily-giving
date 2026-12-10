# Research findings (Dec 10, afternoon)

Second deep dive: donation pages and zakat statements for all 46 charities, and how established evaluators turn Form 990 figures into scores.

## 1. Donation pages and zakat (from each charity's own website)

Stored in `data/charity-links.json`, merged into `data/charities.json` by the build.

- **43 of 46** have a confirmed, usable donation page on the charity's own site or the platform its own Donate button opens (Islamic Relief USA and Mercy-USA have none yet; Muslim Aid America's is on hold, see below).
- **37 of 46** print their EIN on their own site, matching the filing. The other 9 (AMF, Helen Keller Intl, IMAN, Islamic Relief USA, MedGlobal, Mercy-USA, PCRF, Rahma Worldwide, UNRWA USA) were matched by name and domain only.
- **Zakat:** 11 publish a zakat policy, 17 say they accept zakat without a policy document, 2 are unclear, 15 show nothing, 1 not checked yet. No charity says it refuses zakat.

| Zakat status | Charities |
|---|---|
| Publishes a policy | Zakat Foundation of America, ICNA Relief, Hidaya, Human Appeal, Penny Appeal USA, Rahma Worldwide, UMR, Mercy Without Limits, Muslim Aid America, The Citizens Foundation USA, GiveDirectly |
| Unclear | UNICEF USA, KinderUSA |
| Says it accepts zakat | HHRD, SAMS, Embrace Relief, Islamic Scholarship Fund, HEAL Palestine, PCRF, Mercy-USA, DIL, UNRWA USA, IMAN, IRC, MedGlobal, Baitulmaal, IMANA, AMHP, Anera, World Central Kitchen |
| Nothing found | MSF USA, Save the Children, CARE, Americares, MAP International, Direct Relief, charity: water, IMC, Helen Keller Intl, Doctors of the World, Water.org, Against Malaria Foundation, Prosper Global, Partners In Health, American Red Cross |

**Limits worth showing in the app** (all from the charity's own page):
- IRC accepts zakat during Ramadan only.
- GiveDirectly's zakat fundraiser is currently closed.
- World Central Kitchen: zakat certified only for its Gaza and Middle East work.
- Anera: zakat goes to food and medical aid only.
- ICNA Relief: zakat is used inside the US only.
- UNRWA USA: zakat covers its cash assistance program only.

**Needs a human check before launch:**
- **Islamic Relief USA:** irusa.org blocked every automated visit. Open https://irusa.org/zakat-policy/ and its donate page in a normal browser.
- **Mercy-USA:** its own Donate buttons lead to a 404. No general donation page found.
- **Muslim Aid America:** its donate page loaded a payment form in test mode, and several appeals show the same "raised" counter. Check that it takes real gifts before we link it.
- **UNICEF USA:** the only zakat evidence is a 2019 story. **KinderUSA:** zakat is only a choice on the donation form.

**Other changes found:**
- Mercy Corps is now **Prosper Global** (same EIN, new domain). Renamed in the list.
- Mercy Without Limits moved to mwl.org (its footer prints the matching EIN; not the Muslim World League).
- Easy to confuse: MAP International (map.org) is not Medical Aid for Palestinians (map.org.uk). MSF Canada and Save the Children UK take zakat; their US groups do not say so.

## 2. How to grade (thresholds from published evaluators)

Every curve is linear and capped, so a charity gets full points once it clears a reasonable bar and gains nothing by squeezing overhead toward zero (the 2013 "Overhead Myth" letter by GuideStar, Charity Navigator and BBB).

| Factor | Points | 0 points at | Full points at | Source |
|---|---|---|---|---|
| Money reaching programs | 40 | 50% or below | 85% (70% if revenue under $2M) | Charity Navigator Encompass methodology |
| Fundraising cost per $1 raised | 20 | $0.50 | $0.20 | Charity Navigator; BBB Standard 9 line at $0.35 |
| Months of spending in reserve | 10 | 1 month | 6 months | Charity Navigator; NORI 3-month floor |
| Liabilities vs assets | 10 | 0.7 | 0.3 (0.5 if not mainly donor-funded) | Charity Navigator |
| Governance (from the 990) | 20 | | | Charity Navigator Encompass uses the same 990 answers |

The thresholds come from the sources named. **The weights (40/20/10/10/20) and the governance points are our own choice**, not from any evaluator. Governance points: independent board majority 5, audited financial statements 5, conflict of interest policy 3, whistleblower policy 3, document retention policy 2, CEO pay reviewed 2.

Rules:
- Fundraising is scored only when gifts are over 40% of revenue (Charity Navigator's donor-funded rule); otherwise it is left out and the rest rescaled.
- Charities where over 50% of gifts are donated goods use Charity Navigator's non-cash thresholds (fundraising full at $0.05, reserves full at 3 months), and show a "mostly donated goods" note beside the grade.
- Reserves above 36 months get a note (BBB Standard 10), not a penalty.
- IRS good standing and a full e-filed 990 are entry requirements, not points.
- A governance box the return leaves unanswered is left out, not counted as No.
- Letter grades use the US school scale (A+ 97+, A 93+, A- 90+, B+ 87+ ... F below 60). The app says this mapping is ours.
- The app labels every figure "latest year". Charity Navigator averages 3 years; we use one return.

**Result on our 46 charities** (`node scripts/print-grades.ts`): grades run from A+ to C-, but they are top-heavy: 33 of 46 land in the A range and 11 score exactly 100. That is partly because this list is already well-known, well-run charities, and partly because capped curves stop rewarding past a good bar. It means "top 3" often has to break ties on cause fit, not on grade. 16 get A+, 12 get an A, 5 an A-, 4 a B+, 1 a B, 5 a B-, and one each get C+, C and C-. Lowest: Human Appeal USA (C-: 69% to programs, no conflict of interest or whistleblower policy), Prosper Global (C: high liabilities against assets), IMAN (C+: 66% to programs).

**Honest caveats to show on the "How we grade" page:**
- A grade measures financial health and governance. It does not measure impact.
- Months of reserve uses total net assets, which includes buildings, so it can overstate cash on hand.
- Audit answers are as the charity reported them. UNRWA USA and Anera answered "No" to audited financials on these returns; check their filing PDFs before the app shows it.
- Zero reserve points (Mercy-USA, UMR, Against Malaria Foundation) are real figures: each ended the year with net assets under 1 month of spending.

## 3. More factors: scored or shown? (decided Dec 10)

**Decision: keep the grade at its five factors and show the rest as "Good to know" facts on each charity's page.**

Why, from the 46 returns:
- **The serious red flags don't vary.** All 46 answered No to diversion of assets and to excess benefit transactions (this year and last). Scoring them would give everyone the same points and push even more charities to 100. The build now stops if any return ever answers Yes, so a person reads it first.
- **The ones that do vary are disclosures, not findings.** A loan with an insider (1 charity), family or business ties among leaders (5), the 990 not shown to the board (4). Taking points off a named charity for a box nobody has read behind is the riskiest thing this app could do.
- **A short grade is easier to trust.** Five factors, each tied to one line of the return, is something a donor can check.

**Good to know (shown, not scored),** from `lib/insights.ts`. Fixed sentences filled only with stored figures, each citing its part of the Form 990: total spending, months in reserve, donated goods share (over 30%), government grants share (20% or more), independent board members, audit answer, volunteers, posts its 990 on its own website, uses paid outside fundraisers.

**Stored but kept off screen for now:** insider loans and family or business ties. Schedule L gives the detail (for example, Zakat Foundation of America reports a loan to a controlled entity and three relatives of its executive director on staff). If shown, they must be worded as "reported on its return" with the Schedule L detail, after a person has read it.

**Looked at and left for later:** averaging 3 years of returns like Charity Navigator does. It would steady one-off years, but adds about 100 downloads and breaks the "one return per charity" labels. Below the cut line.
