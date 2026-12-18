# Research playbook

Run these as parallel, read-only subagents. Each one loads the helper skills for its source first
(`notion-helper`, `google-helper`, `slack-helper`) so it inherits their connector quirks.
Every report returns links for every claim, separates the client's words from Shaw's notes, and
omits ABA fees.

## Sources

| Source | What to pull |
|---|---|
| **Notion** | Engagement page(s) for the client (scope, dates, Metrics section, definitions); Companies row; every ABA Calls and ABA Trainings page for the client (the icon says whether it happened: ✅ held, ❌ didn't, ⭐ booked, ⚠️ limbo); weekly sync pages and wrap prep; Reviews/Referrals rows (approved testimonials, consent); Convo DB Wins and Q&A rows. Ignore the "Demo (Synthetic Data)" page. |
| **Gmail** | All threads with the client's domain: first contact, proposals and SOW dates (no amounts), results people reported in their own words, testimonials, naming/anonymity statements. |
| **Drive** | Meet transcripts (titles end "- Transcript"; per-meeting folders, so search Drive-wide with createdTime bounds); team intake form responses (the before-state numbers); adoption dashboards and metrics files. |
| **Slack** | Client channels and DMs: wins posted by the client's staff, shared plugins/skills, usage numbers. |
| **Local client repo** | `~/Documents/_stv/_ABA/clients/<client>/` (connect via Add folder): `data/<end-date>/` admin exports, including `skills-*.csv`. |

## Prompt shape for each agent

Give it: the client context and the arc as far as you know it; the exact sources and page IDs you
already have; "READ-ONLY"; and ask for a report under ~1,500 words with:
1. Chronological timeline (date, event, attendees, outcome, whether it happened)
2. Metrics with exact definition, as-of date, baseline, and target; flag definition changes
3. Wins by person/team: before → after, frequency, time saved, source
4. Verbatim quotes (≤40 words, speaker, date, link, verified vs summary-only)
5. Consent/naming notes
6. Contradictions and open questions

## Targeted follow-ups

Use these when a section looks thin or a number looks off:
- **One person's before-state**: read every 1:1 with that person in full (transcripts, not summaries).
  This turned Finance from "a full day a month" into "roughly [N] days a month across [N] tasks".
- **One team's before-state**: every call, email, and intake row from that team.
- **Early history**: email + calendar before the first known touchpoint, to pin the true first contact
  and how they found Shaw.
- **Testimonials**: Reviews/Referrals rows for every client person; use only approved or published
  wording.

## Usage exports (skills CSV)

`data/<end-date>/skills-*.csv` has `skill_name, usage_count (users), invocation_count, ...` for a
30-day window. Use it two ways:
1. **Breadth line for the iceberg paragraph**: unique skills and total calls in the latest window vs
   the kickoff window ("[N] different skills nearly [M] times"). Keep "skill calls" out of headline
   stats; executives don't know the term.
2. **Extra documented wins**: keep named skills (not `skill_01…` IDs) that look like business or
   engineering workflows with ≥10 calls or ≥2 users; drop generic helpers (docx, pptx, xlsx, pdf,
   brainstorming, coding-methodology, browser, config) and personal setup utilities; merge
   near-duplicates; remove ones already in the wins inventory. Count the rest as documented wins.

The repo sits in iCloud-synced Documents. A read failing with `Errno 35 Resource deadlock avoided`
means the file is evicted: tell Shaw which folders to mark Keep Downloaded (or open once), then retry.
