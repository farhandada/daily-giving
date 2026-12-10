# Research findings (Dec 10, afternoon)

Second deep dive: donation pages and zakat statements for all 46 charities, and how established evaluators turn Form 990 figures into scores.

## 1. Donation pages and zakat (from each charity's own website)

Stored in `data/charity-links.json`, merged into `data/charities.json` by the build.

- **44 of 46** have a confirmed donation page on the charity's own site or the platform its own Donate button opens. 43 of the 46 print their EIN on their site, matching the filing (or it was confirmed another way).
- **Zakat:** 11 publish a zakat policy, 19 say they accept zakat without a policy document, 15 show nothing, 1 not checked yet. No charity says it refuses zakat.

| Zakat status | Charities |
|---|---|
| Publishes a policy | Zakat Foundation of America, ICNA Relief, Hidaya, Human Appeal, Penny Appeal USA, Rahma Worldwide, UMR, Mercy Without Limits, Muslim Aid America, The Citizens Foundation USA, GiveDirectly |
| Says it accepts zakat | HHRD, SAMS, Embrace Relief, Islamic Scholarship Fund, HEAL Palestine, PCRF, Mercy-USA, DIL, KinderUSA, UNICEF USA, UNRWA USA, IMAN, IRC, MedGlobal, Baitulmaal, IMANA, AMHP, Anera, World Central Kitchen |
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

Governance points: independent board majority 5, audited financial statements 5, conflict of interest policy 3, whistleblower policy 3, document retention policy 2, CEO pay reviewed 2.

Rules:
- Fundraising is scored only when gifts are over 40% of revenue (Charity Navigator's donor-funded rule); otherwise it is left out and the rest rescaled.
- Charities where over 50% of gifts are donated goods use Charity Navigator's non-cash thresholds (fundraising full at $0.05, reserves full at 3 months), and show a "mostly donated goods" note beside the grade.
- Reserves above 36 months get a note (BBB Standard 10), not a penalty.
- IRS good standing and a full e-filed 990 are entry requirements, not points.
- Letter grades use the US school scale (A+ 97+, A 93+, A- 90+, B+ 87+ ... F below 60). The app says this mapping is ours.
- The app labels every figure "latest year". Charity Navigator averages 3 years; we use one return.

**Result on our 46 charities:** grades run from A+ to C-. 16 get A+, 12 get an A, 5 an A-, 4 a B+, 1 a B, 5 a B-, and one each get C+, C and C-. Lowest: Human Appeal USA (C-: 69% to programs, no conflict of interest or whistleblower policy), Prosper Global (C: high liabilities against assets), IMAN (C+: 66% to programs).

**Honest caveats to show on the "How we grade" page:**
- A grade measures financial health and governance. It does not measure impact.
- Months of reserve uses total net assets, which includes buildings, so it can overstate cash on hand.
- Audit answers are as the charity reported them. UNRWA USA and Anera answered "No" to audited financials on these returns.
