---
name: "linkedin-audience"
description: Weekly ICP sweep of Shaw's LinkedIn audience. Pull everyone who reacted, commented, voted, followed, viewed his profile, newly connected, or sent a pending invite; enrich them from LinkedIn's own data (role, company headcount, HQ, location, degree — no Apollo); score fit and warmth in code; check DM state; and publish the sweep board (Connect / DM / Nurture tabs, faces, scores, who needs action). Also connects with people and drafts DMs from Shaw's templates. Use whenever Shaw asks who in his audience fits the ICP, "run the sweep", "any prospects this week", "who showed up that I should connect with", "who should I DM", "any interesting new connections", "look at my connection requests", "update the board", or asks to connect with or draft DMs to LinkedIn contacts. Do NOT use for post performance metrics or reach analysis (linkedin-post-analytics).
---

# LinkedIn audience — the weekly sweep

One job: turn a week of LinkedIn activity into the people Shaw should act on (connect, DM, reply, keep in touch) and show them on one board he reviews by face. Everything in the pipeline feeds that board.

**Browser:** either Claude in Chrome or the Claude desktop app's built-in browser, whichever has LinkedIn logged in. The scripts are plain `javascript_tool` calls and run the same in both. Only stop when neither browser is reachable or LinkedIn shows a login wall.

## Run it through subagents

The sweep is hundreds of mechanical calls (signal pulls, enrichment, inbox and Notion lookups) and a little judgment at the end. Done in one context, the mechanical work crowds out the judgment. Delegate the mechanical phases to subagents with self-contained briefs (which script, which tab, which localStorage keys) that return counts and completeness checks, never row dumps. The data stays in the browser's `__aba_*` keys. Phases on different pages can run in parallel; phases on the same tab run in order. Give each parallel subagent its own tab and namespaced `window` variables.

## The deliverable: the sweep board

A published artifact, republished each run to the same URL so Shaw keeps one bookmark: **[artifact-url]** (read it before republishing from a new conversation). The page is `assets/board/index.html` (ABA design system); each run supplies `people.json` and `photos/`, built by `scripts/build-board.js` (its header documents the record shape). Then publish the built `index.html` with `root` at the build folder and `files` = people.json + photos. LinkedIn's image CDN can't load inside an artifact, which is why photos ship as files.

The layout Shaw settled on, and why:

- **Tabs: Connect, DM, Nurture.** Connect = people worth a request; DM = new connections and open threads; Nurture = existing connections who keep engaging.
- **Inside each tab: "Needs your attention" and "No action needed".** Attention means Shaw owes an action (rules below). Classification is not a section; it's a badge.
- **Card:** photo, name linking to the profile, role, company, location; a fit score at the right whose hover shows the four multipliers; a mono breakdown line; red "Review:" chips for flags. Badge row 1: last action or contact (yellow) then classification (Customer green, Peer blue, Talent purple). Row 2: Warmth, then each engagement signal as its own chip. For replies owed, their latest message in a tinted box with a thread link. Cards sort by fit, then warmth.
- **Nothing to fill in.** Shaw gives feedback by dictating, not through the page; templates and process notes live in this skill, not on the board.

The push or chat summary is a one-liner pointing at the board: counts needing attention per tab and the top fits.

## Classification: three tracks

Every person gets one badge, Customer, Peer or Talent, independent of fit:

- **Customer** — at a company that could buy (ICP or adjacent).
- **Peer** — founders, partners and referral routes (dev shops, AWS/MSP partners, investors), community hosts, Anthropic folks, people local to Shaw.
- **Talent** — builders who could contract for Shaw later (AI/data engineers, designers), wherever they work.

A peer can have low customer fit and still be worth his time; the score answers "how far is this from a contract", the badge answers "why talk to them".

## Scoring (`scripts/score.js`)

Code, so it's consistent and tunable; the weights and their evidence live in the file's comments.

- **Fit (0–100) = seat × company size × company type × geography.** It represents distance from a contract, so the company matters more than the title: an IC at the right company can introduce Shaw to the decision maker; a solo founder can't become a contract. Seat is proximity to the final decision maker (mid-sized companies often have VPs/Heads reporting straight to the CEO), discounted at large companies where a VP is further from the top.
- The weights were calibrated against real clients and pipeline (Nov 2026 audit of CRM Clients, Active Leads and the Engagements DB). When Shaw questions a score, re-run that audit before changing weights by feel: score the CRM's clients and leads and check that the people who paid rank high.
- **Warmth (0–100)**, Shaw's ranking: followed ≈ met in person > viewed profile ≈ commented > reacted (per post, capped). Invites, them writing last, and connecting this week add a little.
- **Flags, not exclusions:** possible seller (agencies, consultants, dev shops, recruiters; a judgment call Shaw makes), thin data (no role, no headcount, stealth, unknown location), referral hub (investors), path to buyer (linked to a client's investor or portfolio, or referred by a client). Flagged people are still scored and shown.
- LinkedIn's industry label is often wrong; a software-sounding tagline overrides it. The ICP page in Notion still defines the target; when it moves, change the weights in one place.

## Read the ICP before scoring — the whole page

The ICP lives on the ABA ICP page in Notion (find it by title; it moves between quarters). Fetch the page in full with `notion-fetch`: a search highlight truncates and once dropped "US-based". If the page's target (size band, verticals, seats, geography) differs from what `score.js` encodes, update the weights there rather than overriding per person, and say so.

## Pipeline

Cheap filters before expensive ones; per-person enrichment is the expensive step.

Start each sweep by clearing the per-run `__aba_*` keys in localStorage (engagers, engagerPeople, voters, followers, connected, invites, enriched, dms). Keep `__aba_orgs`, a cache of company records.

### 1. Pull the signals

Reacted, commented, voted, followed, connected, invited, viewed — one script each. `references/signals.md` has how each is pulled and what to check. Followers, connections and viewers use the trailing 7 days; engagers and voters the 28-day analytics window; invites the whole pending backlog. Pull the post list with `linkedin-post-analytics/scripts/scrape-feed-api.js`.

Union into one candidate list carrying every source. Followers and connections arrive as `ACoAA…` URNs, engagers and viewers as vanity slugs, so the same person can enter twice; merge on name plus current company after enrichment.

### 2. Enrich from LinkedIn

`scripts/enrich-candidates.js` in time-boxed batches until `remaining` is 0. Current position from `positionGroups` (open-ended positions only; whoever has none has no employer), company record (headcount, HQ, industries, tagline), degree from `memberRelationship`. A headline pre-filter drops students, job-seekers and freelancers before any call. For anyone who reaches the board, also fetch location and photo from `identity/dash/profiles?…WebTopCardCore-19` (pick the Profile entity whose `publicIdentifier` isn't Shaw's own; `profilePicture` → rootUrl + the 200px artifact). Profile lookups rate-limit: one at a time, ~1 s apart, stop on 429 and resume later.

### 3. Score and classify

Run `score.js` on everyone enriched and assign the track. Geography (Africa and India score 0) and the score do the filtering; nobody is hand-dropped for fit.

### 4. Who goes on the board, and whether they need Shaw

- **Connect tab:** unconnected people worth a request — decent fit, or a clear peer/talent reason. Pending invites to Shaw count (Accept). Attention = Shaw hasn't requested or accepted yet; once a request is out, it's "No action needed" until they accept.
- **DM tab:** every connection from the **last two weeks** (so last week's stragglers don't vanish) plus anyone with an open thread. Check DM state per person:
  - no thread → opener (or a personal note if Shaw met them) → attention;
  - they wrote last and Shaw neither replied nor reacted → reply → attention. A reaction from Shaw on their last message (`reactionSummaries[].viewerReacted`) counts as a reply; so does a message that closes the loop ("Much appreciated", "Looking forward!") — show it, but no action needed;
  - Shaw wrote last → no action needed.
  Confirm "no thread" by opening the thread-new URL (see `references/send-dm.md`); the inbox list misses the Other folder.
- **Nurture tab:** 1st-degree connections from before the window who engaged repeatedly; attention by default.
- **Already in motion** (Notion: Friends, Clients, Active Leads, Companies, any Outreach Tracker; search each name and company and count title matches only) is shown with that context rather than presented as a cold find. Shaw works fast, so re-check DM state right before publishing.

### 5. Build and publish

Write the records file, run `node scripts/build-board.js records.json <dir>`, publish to the board URL, and give Shaw the one-line summary. When he dictates feedback ("skip [Name]", "I met [Name] Wednesday"), update the records and republish rather than writing tables in chat.

## Acting on the board

- **Connect:** on the profile, "Invite {Name} to connect" is a primary button or under More (…). Check for "Pending" first; Shaw often already sent one. Send without a note unless he gives one.
- **Accept** a pending invite from the profile's Accept button.
- **DMs:** templates and drafting mechanics are in `references/send-dm.md`. Draft, never send without his OK; after he sends, read back what he actually sent and treat his edits as template feedback.

## If something breaks

`linkedin-post-analytics/references/troubleshooting.md` covers the shared plumbing: un-awaited IIFEs returning `{}`, output truncation, tab-ID drift, the stalled-scroll trap. The profile-views page loads more via a "Load more" button that a scripted `.click()` triggers. When the built-in browser pane is hidden, keyboard input and coordinate clicks don't reach the page; use ref clicks, `javascript_tool`, and the paste method for text. Use namespaced `__aba_*` localStorage keys; a bare key once collided with LinkedIn's own state.
