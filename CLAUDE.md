# Daily giving app (BuildGood Ramadan Buildathon)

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
- Picked direction (Dec 10): **C "Milestone path" with D's full-screen finale**, recolored to C's orange. Canvas: https://claude.ai/artifact/RwsUq5dJT4xQkjvNLo52k4#artboard-Combined
  - Today: milestone path (3, 7, 14, 30 days, a Ramadan goal, 100), green "Give $3 now" button.
  - Finale: huge day number, progress bar to the next milestone ("1 to go").
  - My giving: milestones reached and money per charity.
- Run the `de-slop-design` skill (in `.claude/skills/`) before designing any screen and again before showing work.
- One focal point and one primary action per screen. Buttons say the outcome ("Give $3 now"). No card stacks, pill tags, gradients, purple, beige, emoji icons, fake status bars. Tap targets 44px+.
- Render and look at every screen before showing Farhan.

## Working with Farhan
- Propose the approach and wait for a go-ahead before each build step. Ask clarifying questions one at a time.
- Keep replies short. No em dashes anywhere, in replies or app copy.
- Verify facts before stating them. Never guess a number.
- When he says something "looks AI", ask what specifically is off.

## Status (Dec 10, afternoon)
- Stack approved and live: https://daily-giving.vercel.app (Vercel, auto-deploys from `main`).
- Plan with research findings: `docs/PLAN.md` (wins over the handoff where they differ).
- Data: `python3 scripts/build_data.py` builds `data/charities.json` from IRS 990 e-file XML. 46 charities pass. Draft for Farhan: `docs/charity-list-draft.md`.
- Still open: app name, grade weights, daily amount ($3 proposed), Claude API key, donation and zakat policy URLs per charity, how to treat donated goods in the grade.
