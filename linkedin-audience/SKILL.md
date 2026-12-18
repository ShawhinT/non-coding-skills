---
name: "linkedin-audience"
description: Weekly ICP sweep of Shaw's LinkedIn audience. Pull everyone who reacted, commented, voted, followed, viewed his profile, newly connected, or sent a pending invite; enrich them from LinkedIn's own data (role, company headcount, HQ, location, degree — no Apollo), filled in from Luma registrations, the CRM and company sites where LinkedIn is thin; score fit and warmth in code; check DM state; and publish the sweep board (Connect / DM / Nurture tabs, faces, scores, who needs action). Also connects with people and drafts DMs from Shaw's templates. Use whenever Shaw asks who in his audience fits the ICP, "run the sweep", "any prospects this week", "who showed up that I should connect with", "who should I DM", "any interesting new connections", "look at my connection requests", "update the board", or asks to connect with or draft DMs to LinkedIn contacts. Do NOT use for post performance metrics or reach analysis (linkedin-post-analytics).
---

# LinkedIn audience — the weekly sweep

One job: turn a week of LinkedIn activity into the people Shaw should act on (connect, DM, reply, keep in touch) and show them on one board he reviews by face. Everything in the pipeline feeds that board.

**Browser:** either Claude in Chrome or the Claude desktop app's built-in browser, whichever has LinkedIn logged in. The scripts are plain `javascript_tool` calls and run the same in both. Only stop when neither browser is reachable or LinkedIn shows a login wall.

## Run it through subagents

The sweep is hundreds of mechanical calls and then a judgment call on every card. Done in one context, the mechanical work crowds out the judgment: the Dec 5 run held the scoring, the record export and all 89 cards' judgment in the main thread, and the slips (a stale attention call, placeholder openers, a template placeholder left in a brief) came from that load. The main thread holds counts and short edit summaries; the data stays in the browser's `__aba_*` keys and in files.

Each brief is self-contained (which script, which tab, which localStorage keys, what to return) and asks for counts and completeness checks, never row dumps. Fill a brief's list before sending it. Give each browser subagent its own tab and namespaced `window` variables; tell it to open that tab with `tabs_create` and check the id, because `preview_start` can hand back the main thread's existing tab. Browser work is capped by LinkedIn's profile-lookup rate limit and about nine tabs, so run at most three or four browser subagents at once; Notion and Luma work can fan out wider.

1. **Kickoff, in parallel.** Main thread: last week's board (step 0) and the ICP page. Subagents: the three signal pulls (engagers + poll, followers + connections + invites, viewers + DM inbox), and a Luma subagent that pulls the guest lists of Shaw's events from the last six weeks (step 4).
2. **Enrich, then select.** One enrichment subagent. Selection runs as a script over the enriched set by the rules in step 4 and returns counts, not rows.
3. **Research the chosen people, in parallel.** A browser subagent fetches locations and photos (`__boardProfiles`); Notion subagents, a few names each, check everyone on the DM and Connect tabs (step 4); an enrichment subagent fills thin records (step 2).
4. **Assemble and export.** One subagent runs `assemble-records.js` and gets the records into the workspace (step 5).
5. **Judge, in parallel.** Card subagents, about 20 cards each, given the records, last week's board, and the Luma and Notion findings, return `track`, `why`, `section`, `attention` and the exact opener as a small edits file. Each decides every thread's attention fresh (step 0).
6. **Check independently.** A fresh subagent that wrote none of the cards checks the built board against this skill's rules: every unanswered thread flagged unless its last message closes the loop, openers verbatim from `references/send-dm.md`, Luma matches applied, locations carrying their country, seller flags only on Customer cards. Fix what it finds before publishing.
7. **Main thread:** merge the edits, build, publish, summarize.

## The deliverable: the sweep board

A published artifact, republished each run to the same URL so Shaw keeps one bookmark: **https://claude.ai/artifact/[artifact-id]** (read it before republishing from a new conversation). The page is `assets/board/index.html` (ABA design system); each run supplies `people.json`, `invites.json` and `photos/`, built by `scripts/build-board.js` (its header documents the record shape). Then publish the built `index.html` with `root` at the build folder and `files` = people.json + invites.json + photos. LinkedIn's image CDN can't load inside an artifact, which is why photos ship as files.

The board is also the sweep's memory between runs. Nothing else survives a week: localStorage is cleared, the session is gone. What last week's board says (requests Shaw sent, who he met, what he dictated) and what `invites.json` recorded is the only way this week's run knows it.

The layout Shaw settled on, and why:

- **Tabs: Connect, DM, Nurture.** Connect = people worth a request; DM = new connections and open threads; Nurture = existing connections who keep engaging.
- **Inside each tab: "Needs your attention" and "No action needed".** The DM tab opens with a third section above them, **"Needs a reply"**: people who wrote last and are waiting on him (section `reply` with attention), so unread messages come first. Attention means Shaw owes an action (rules below). Classification is not a section; it's a badge.
- **Card:** photo, name linking to the profile, role, company, location; a fit score at the right whose hover shows the four multipliers; a mono breakdown line; red "Review:" chips for flags. Badge row 1: last action or contact (yellow) then classification (Customer green, Peer blue, Talent purple). Row 2: Warmth, then each engagement signal as its own chip. For replies owed, their latest message in a tinted box with a thread link. No "why" paragraph on the card (Shaw found it redundant); `why` stays in `people.json` because next week's look-back reads it. Cards sort by fit, then warmth.
- **Nothing to fill in.** Shaw gives feedback by dictating, not through the page; templates and process notes live in this skill, not on the board.

The push or chat summary is a one-liner pointing at the board: counts needing attention per tab (DM split into replies, personal notes and openers) and the top fits. Take every number from `build-board.js`'s output, not a hand count.

## Classification: three tracks

Every person gets one badge, Customer, Peer or Talent, independent of fit:

- **Customer** — at a company that could buy (ICP or adjacent).
- **Peer** — people to compare notes and learn from: founders and operators doing similar work, community hosts, Anthropic folks, people local to Shaw. Partnership or referral (dev shops, AWS/MSP partners, investors) is an occasional extra, not the reason, so a peer's "why" names what Shaw could learn or swap with them.
- **Talent** — builders who could contract for Shaw later (AI/data engineers, designers), wherever they work.

A peer can have low customer fit and still be worth his time; the score answers "how far is this from a contract", the badge answers "why talk to them".

The headline is the weakest evidence of who someone is. What Shaw knows of them (a workshop they attended, a call last week, a collaboration, a client account) outranks it, so the track and the card's "why" come from the in-motion check in step 4 when it finds anything. A dev-shop founder who sat in Shaw's workshop is a peer he's met, not a seller to screen.

## Scoring (`scripts/score.js`)

Code, so it's consistent and tunable; the weights and their evidence live in the file's comments.

- **Fit (0–100) = seat × company size × company type × geography.** It represents distance from a contract, so the company matters more than the title: an IC at the right company can introduce Shaw to the decision maker; a solo founder can't become a contract. Seat is proximity to the final decision maker (mid-sized companies often have VPs/Heads reporting straight to the CEO), discounted at large companies where a VP is further from the top.
- The weights were calibrated against real clients and pipeline (Nov 2026 audit of CRM Clients, Active Leads and the Engagements DB). When Shaw questions a score, re-run that audit before changing weights by feel: score the CRM's clients and leads and check that the people who paid rank high.
- **Warmth (0–100)**, Shaw's ranking: followed ≈ met in person > viewed profile ≈ commented > reacted (per post, capped). Invites, them writing last, and connecting this week add a little.
- **Flags, not exclusions:** possible seller (shown only on a Customer card: someone who looks like a buyer but connected or engaged to pitch their own services rather than because they need Shaw's; a peer or talent at an agency, dev shop or consultancy is not flagged, and a solo freelancer is talent), thin data (no role, no headcount, stealth, unknown location), referral hub (investors), path to buyer (linked to a client's investor or portfolio, or referred by a client). Flagged people are still scored and shown.
- LinkedIn's industry label is often wrong; a software-sounding tagline overrides it. The ICP page in Notion still defines the target; when it moves, change the weights in one place.

## Read the ICP before scoring — the whole page

The ICP lives on the ABA ICP page in Notion (find it by title; it moves between quarters). Fetch the page in full with `notion-fetch`: a search highlight truncates and once dropped "US-based". If the page's target (size band, verticals, seats, geography) differs from what `score.js` encodes, update the weights there rather than overriding per person, and say so.

## Pipeline

Cheap filters before expensive ones; per-person enrichment is the expensive step.

Start each sweep by clearing the per-run `__aba_*` keys in localStorage (everything but `__aba_orgs`, the company cache).

### 0. Look back at last week's board

Read the live board's `people.json` and `invites.json` (Artifact `read` with `path`) before pulling anything. Carry forward facts only it knows: requests Shaw sent ("Request sent Nov 14"), who he met in person, corrected roles, company sizes and locations, anyone he said to skip or file as a friend, DMs already sent. Don't carry forward its judgment calls: decide each thread's attention fresh from the thread itself, even when nothing changed since last week, because a wrong call ("banter, reply optional") otherwise repeats every week. And settle who sent each new connection's request. LinkedIn keeps no record of direction once a request is accepted, so last week's board is the only source. Shaw sends requests only from the sweep, so a new connection is someone Shaw reached out to if they were in last week's `sent` list or on last week's Connect tab (requests he sent from the board after it was published never reach a snapshot when accepted within the week); everyone else reached out to Shaw. Pass both to `__assembleRecords` (`lastWeek` with `connectIds`).

### 1. Pull the signals

Reacted, commented, voted, followed, connected, invited, viewed — one script each. `references/signals.md` has how each is pulled and what to check. Followers, connections and viewers use the trailing 7 days; engagers and voters the 28-day analytics window; invites the whole pending backlog, both directions (received, and the ones Shaw sent, which become next week's direction snapshot). Pull the post list with `linkedin-post-analytics/scripts/scrape-feed-api.js`.

Union into one candidate list carrying every source. Followers and connections arrive as `ACoAA…` URNs, engagers and viewers as vanity slugs, so the same person can enter twice; merge on name plus current company after enrichment.

### 2. Enrich from LinkedIn

`scripts/enrich-candidates.js` in time-boxed batches until `remaining` is 0. Current position from `positionGroups` (open-ended positions only; whoever has none has no employer), company record (headcount, HQ, industries, tagline), degree from `memberRelationship`. A headline pre-filter drops students, job-seekers and freelancers before any call. For anyone who reaches the board, also fetch location and photo with `scripts/assemble-records.js` (`__boardProfiles`; one lookup at a time, ~1 s apart, stops on 429 and resumes).

LinkedIn is a first draft: people leave old titles up, and small companies' pages undercount ([Person]'s showed 1 person for a company of about 15). When a founder's or exec's company shows 0–2 people, there's no company page, or another source disagrees, take title and headcount from the best source available, in this order: the person's card on last week's board (its role, company size and location were already researched, so a value there that differs from LinkedIn is a correction to keep unless a newer source says otherwise), the person's Luma registration answers (role and company-size band, from step 4's Luma pull), their CRM or Friends row, then the company's own website. Feed the corrected values into the score inputs and say on the card where they came from. Web search rarely knows companies this small, so don't lean on it.

### 3. Score and classify

Run `score.js` on everyone enriched and assign the track. Geography (Africa and India score 0) and the score do the filtering; nobody is hand-dropped for fit.

### 4. Who goes on the board, and whether they need Shaw

- **Connect tab:** unconnected people worth a request — decent fit, or a clear peer/talent reason. Pending invites to Shaw count (Accept). Attention = Shaw hasn't requested or accepted yet; once a request is out, it's "No action needed" until they accept.
- **DM tab:** every connection from the **last two weeks** (so last week's stragglers don't vanish) plus anyone with an open thread. Check DM state per person:
  - no thread → opener matched to how they arrived (who sent the request, or where Shaw met them; `references/send-dm.md`) → attention;
  - they wrote last and Shaw neither replied nor reacted → reply → attention. A reaction from Shaw on any of their messages since his last one (`reactionSummaries[].viewerReacted`) counts as a reply: people often send two in a row and he reacts to the first. `dm-inbox.js` checks every message the inbox query returns; when it returned only their latest (`theirRun` 1), open the thread and look before flagging the reply; so does a message that closes the loop ("Much appreciated", "Looking forward!") — show it, but no action needed;
  - Shaw wrote last → no action needed.
  - ads never reach the board: LinkedIn sponsored messages (the thread page carries `.msg-sponsored-conversation-thread`; these threads load slowly or not at all once expired, and the inbox list marks them "Sponsored"), and DMs from people who are neither connections nor sent Shaw a request. Drop them when choosing the board list, unless the person qualifies some other way (engaged with his posts, sent an invite); then they're on the board for that reason and the ad still gets no reply. A pitch from a real connection is not an ad: it gets the gentle pass in `references/send-dm.md`.
  Every item last week's board left open (a reply, note or opener owed, an invite to accept) stays on this week's board until it's resolved, whatever its age; an age cutoff on open threads once dropped fifteen of them in one run.
  `dm-inbox.js` reads the Inbox, Other and Archived folders, so a person absent from `__aba_dms` has no thread; no need to open thread pages to confirm.
  Each opener card carries the exact message Shaw would send, first name filled in (`assemble-records.js` fills `opener` from direction and `references/send-dm.md`), never a label for it. Anyone who gets a personal note instead has `opener` removed.
- **Nurture tab:** 1st-degree connections from before the window who engaged repeatedly; attention by default.
- **Already in motion, for everyone on the DM and Connect tabs, not just top fits.** Shaw meets most of his new connections somewhere first: a workshop, an office hour, a call, an event.
  Start with Luma, because event pages in Notion often hold only counts: pull the guest lists of Shaw's events from the last six weeks through Luma's admin API (`luma-helper` `references/guest-list.md`; `home/get-events?period=past`, then `get-guests` per event) and match every DM, Connect and Nurture name against them. A checked-in guest is someone Shaw met: give them the workshop opener (or a personal note if more is known), `metInPerson` in the score inputs, and the event and date in the "why". A registrant who didn't check in is a weaker hint; say so on the card. Registration answers also carry role and company size for step 2.
  Then Notion. The rest of the context lives in Notion page bodies (survey lists on post-workshop pages, the room on a call page) as often as in a record of their own, so search each name across page content, not titles alone: CRM (Active Leads, Clients), Friends, Companies, Outreach Trackers, ABA Calls, ABA Trainings, and the ABA event and workshop pages. What turns up decides the card: an existing relationship means no cold opener (a client or active collaborator needs nothing; someone he met gets a personal note), and the track and "why" come from it. A record's own body (a Friends row's Context, a call page's room) usually says more about the person than LinkedIn does, so read the hit rather than noting that one exists. This is dozens of searches and fetches: hand it to subagents in parallel (a few names each, brief them with this paragraph and the database list), and have each return one line per person (where they appear, the relationship, where Shaw met them) or "nothing found". Shaw works fast, so re-check DM state right before publishing.

### 5. Build and publish

Build the records in the browser with `scripts/assemble-records.js` (it fills every mechanical field from the `__aba_*` keys and the profile lookups), and get them into the workspace as `records.json` with `invites: __inviteSnapshot()` alongside `people`. When a folder on Shaw's computer is connected to the session, have the page save the JSON there (a Blob download) and stage it with `device_stage_files`, so no one reads the records whole. Otherwise export via `get_page_text` (`__showRecords`, in slices) inside a subagent, and recover the text from that subagent's own transcript on disk rather than retyping it. Claude's part is the judgment fields (`track`, `why`, and `section`/`attention` where the in-motion check changed them). Rebuilding records by hand from scattered tool output is the slowest step a run can take and where typos creep into photo URLs; the script exists so that doesn't happen. Then run `node scripts/build-board.js records.json <dir>`, run the independent check (see "Run it through subagents"), publish to the board URL, and give Shaw the one-line summary. When he dictates feedback ("skip [Name]", "I met [Name] Wednesday"), update the records and republish rather than writing tables in chat.

## Acting on the board

- **Connect:** on the profile, Connect is either a main button or under More (…). Check for "Pending" first, since Shaw has often already sent one. Click the visible button with a ref or coordinate click. The page also holds hidden copies labelled "Invite {Name} to connect", and a scripted click on one does nothing and reports no error. The "Add a note" dialog takes a second or two to appear. Choose Send without a note unless he gives one, then confirm the profile shows Pending, because that's the only proof the request went out. Requests outside a sweep, like event attendees, go to Shaw first as a list of names with role and company so he can judge ICP fit.
- **Accept** a pending invite from the profile's Accept button.
- **DMs:** templates and drafting mechanics are in `references/send-dm.md`. Draft in Claude in Chrome, Shaw's own browser, where he sends from; the built-in browser only when Chrome isn't reachable. Draft, never send without his OK; after he sends, read back what he actually sent and treat his edits as template feedback.

## If something breaks

`linkedin-post-analytics/references/troubleshooting.md` covers the shared plumbing: un-awaited IIFEs returning `{}`, output truncation, tab-ID drift, the stalled-scroll trap. The profile-views page loads more via a "Load more" button that a scripted `.click()` triggers. When the built-in browser pane is hidden, keyboard input and coordinate clicks don't reach the page; use ref clicks, `javascript_tool`, and the paste method for text. Use namespaced `__aba_*` localStorage keys; a bare key once collided with LinkedIn's own state. Loading many LinkedIn pages at once (a dozen DM threads, say) draws an HTTP 429 page; open them one at a time a couple of seconds apart, and after a 429 wait a minute before reloading.
