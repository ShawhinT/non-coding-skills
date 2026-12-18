---
name: "notion-helper"
description: "Navigate Shaw's Notion workspace and create ad hoc tasks, follow-ups, and reminders across his databases and pages. Use whenever Shaw asks to add a task, schedule a follow-up, create a reminder, put something on his plate for a day, drop a note into a database, or find/reference pages. Triggers: \"add a task for X\", \"create a FU for tomorrow\", \"add this to ABA\", \"find me the page about X\", or any ad hoc Notion creation/navigation not covered by a more specific skill (CRM, executive briefing, SOPs). Also fires for follow-up tasks after calls, workshops, or meetings — dated ABA pages. Beyond explicit asks, this is the home for Notion connector mechanics (rate-limit, schema gotchas), body-writing conventions, and the canonical database catalog: read it before ANY Notion read or write — query, schema read, row update, or page body text — even as a sub-step of another skill and even when Shaw never says \"Notion\". Touching his workspace is the trigger, not the wording."
---

# Notion Helper Skill

Shaw's general-purpose Notion assistant — ad hoc Notion work that doesn't fall under a more
specialized skill: creating tasks, follow-ups, and notes in his databases, and navigating the
workspace to find and link related pages.

Notion-only. It does NOT create iOS Reminders, calendar events, or anything outside Notion — if
Shaw needs a cross-system action, another skill handles that part.

**This applies to anything you write into Notion, not just database calls.** Body prose is where
most mistakes land — see "Notes are a reminder, not an explanation" below.

Shaw schedules work as **dated pages**: a `Date` property marks the day he wants to *act* on a
page, and it then surfaces in his daily briefing for that date. Most task pages are just title +
date, with body content only when context is needed.

**This skill is the canonical catalog of Shaw's Notion databases and key pages.** Other skills
(`crm`, `executive-briefing`, `meeting-prep`, etc.) reference the tables below rather than
duplicating IDs, so updates happen in one place.

---

## Main Databases

| DB | Database Page ID | Data Source ID | What lives here |
|---|---|---|---|
| ABA | `[page-id]` | `[page-id]` | Business tasks, outreach, events, follow-ups |
| ABA Trainings | `[page-id]` | `[page-id]` | Delivery sessions — workshops, trainings, engagements |
| ABA Calls | `[page-id]` | `[page-id]` | Sales calls — notes, prep, scheduling. Page bodies open with `## Context`; handled by `crm` + `meeting-prep` |
| ABN | `[page-id]` | `[page-id]` | Newsletter editions, email blasts |
| LFC | `[page-id]` | `[page-id]` | YouTube videos — script → film → edit → upload |
| SFC | `[page-id]` | `[page-id]` | LinkedIn / YT community / social posts |
| Companies | `[page-id]` | `[page-id]` | One row per account (Relationship: Prospect / Client), inline on the CRM page above Active Leads. Every people database, Engagements, and each `convo-mining` database link to it through a `Company` relation. Carries no dates — touches belong to people; handled by `crm` |
| Active Leads | — | `[page-id]` | Pipeline rows, one per person, linked to their company. Under CRM page; handled by `crm` |
| Clients (Nurture) | — | `[page-id]` | Active / nurturing / expansion clients; handled by `crm` |
| Reviews/Referrals | — | `[page-id]` | Testimonial + referral lifecycles (one row per person, two status tracks), linked to a company or a Friends row; handled by `reviews-referrals`. Formerly "Testimonials"; the old standalone Referrals DB (`[database-id]`) is frozen |
| Friends | `[page-id]` | `[page-id]` | Non-lead network — friends, affiliates, channels, partners, freelancers. Under ABA (Master); handled by `crm` |
| Gives | `[page-id]` | `[page-id]` | Library of free resources Shaw sends (G## titles); handled by `gives` |

Database icons aren't cataloged here. When output needs one, fetch the database and read its
`icon`; an inline database with none shows its parent page's icon.

The six dated work DBs (ABA → SFC) schedule on `Date`; the four relationship DBs schedule on
`Next Contact`; Companies has no date.

**Friends is titled `Partners` at the database level** but its data source is named `Friends`, so
a fetch shows `<ancestor-2-database title="Partners">` sitting above a data source named
`Friends`, and `notion-search` may surface it under either. Expect that mismatch when matching by
name, and anchor on the IDs above. Its `Type` taxonomy is documented in `crm`.

The nine work and relationship DBs above (ABA → Reviews/Referrals, Companies excluded) have **Today / Tomorrow view URLs**
in `executive-briefing` (its briefing machinery is the only consumer). The full-scan default views
used for the ad-hoc duplicate check live in `references/create-task-workflow.md`.

## Synthetic demo data — not real records

**Everything under the `Demo (Synthetic Data)` page (`[page-id]`) is
fake.** It holds synthetic databases and pages for demos, videos, and workshops; fetch it to see
what's currently there. Rules: exclude these rows from every real
workflow (CRM sweeps, briefings, syncs, searches on a person's name); never treat a row there as
a real lead, client, or task; never link real rows into the demo sandbox or vice versa. A fetched
demo row identifies itself by its ancestor path — check the ancestors when a search result looks
plausible but unfamiliar. The real databases are the ones in the Main Databases table above;
anything whose IDs aren't listed there deserves suspicion before acting.

## Other Key Pages

| Page | Page ID | When to use |
|---|---|---|
| CRM | `[page-id]` | Parent hub for Active Leads + Clients. Updates handled by `crm` |
| SOPs | `[page-id]` | Parent page for standard operating procedures. Structure + finding handled by `sop-helper` — fetch this page and match child pages by title; don't hardcode individual SOP IDs |
| ABA (Master) | `[page-id]` | Parent page for the ABA database and related resources |
| ABA Trainings (Hub) | `[database-id]` | Hub under ABA Master grouping all training/delivery sessions |
| Campaigns | `[page-id]` | Parent for per-campaign pages. Each carries its own campaign-local databases — fetch the campaign page for their `collection://` IDs rather than hardcoding |
| Demo (Synthetic Data) | `[page-id]` | Synthetic data for demos/videos — see "Synthetic demo data" section above. Never real records |

---

## Connector quirks (dates, views, caching, concurrency, schema)

Easy ways to get burned by the Notion connector, all learned from real debugging:

- **Shaw edits the same rows you're reading — re-read immediately before every write.** A read taken
  at the top of a conversation is stale by the time you act on it, and writing those values back
  silently clobbers whatever he changed in between. Two habits prevent it: **re-query right before
  the write**, and **send only the fields you were asked to change** — passing a field back
  "unchanged" is still a write, and it's exactly the one that overwrites. If it happens anyway,
  `get-version-changes` shows the clobbered values (see version history below). Related: when
  a value he set differs from what you'd have chosen, that's a decision to surface, not to correct.
- **Cap parallel `query_data_sources` calls at 4.** The connector reliably serves 4 simultaneous
  SQL queries; a 5th trips a 429. Two limiters stack — Notion's own `collection_router_upstream_429`
  (backend overload) and the MCP layer's `mcp_tool_rate_limit` (concurrency cap). Batch queries in
  groups of ≤4 with a brief gap. Recovery is fast (~30–60s, matching the `retry_after: 30`), so a
  short wait beats the "few minutes" the message suggests. (`mode:view` queries are cheap and batch
  fine — this cap is SQL-mode only.)
- **Relative date filters resolve in UTC, not Shaw's timezone.** A "Date is today" / "Next day"
  view reads correctly in Shaw's Notion UI (Central) but, queried through the connector, resolves
  "today" in UTC — returning a different day during his evening (once UTC passes his local
  midnight). Either confirm `date -u +%F` matches the day you want, or filter on explicit ISO
  date strings (compared literally, timezone-safe).
- **`create_view` / `update_view` can only write fixed/exact dates, never relative ones.** The
  view DSL turns `"today"`/`"tomorrow"` into an `exact` literal (which matches nothing). Relative
  filters must be set in the Notion UI by hand.
- **When verifying a view's filter, trust the live view query over the fetched definition.** A
  `notion-fetch` can report a stale `advancedFilter` lagging a just-saved edit; a `mode:view`
  query reflects the current state.
- **A select/multi-select `ALTER COLUMN` restates the entire option set — including colors.** Because
  `ALTER COLUMN "Type" SET MULTI_SELECT('Friend':pink, ...)` declares the whole list rather than a
  delta, the API rejects the *entire* statement if any option you're keeping carries a different
  color than what's stored (`Cannot update color of select with name: X`). Fetch the data source
  first, carry every retained option's existing color forward verbatim, and let only genuinely new
  options pick a color. Restating options is also a write to every row holding them: even with
  names and colors unchanged, Notion can reissue an option (new ID in the result) and silently
  clear it from those rows while the call reports success. Count rows per option with a
  `GROUP BY` before and after, and restore anything that dropped.
- **Renaming a multi-select vocabulary takes three passes, not one.** Following from the above: a
  single `ALTER` that both adds new options and drops old ones leaves no moment where both
  vocabularies coexist — rows still holding a retired value lose it, and you can't write a new
  value that doesn't exist yet. Instead (1) `ALTER` to the *union* of old and new options, (2)
  retag every row, (3) `ALTER` again to drop the retired ones. Run a `SELECT` between steps 2 and 3
  to confirm nothing is still carrying a value about to disappear.
- **Record a taxonomy's definitions in the data source's `description`** (`update_data_source`)
  — options can't carry their own, and an undefined label is how a catch-all drifts back.
- **Moving pages between databases extends the destination schema — invert that.** Notion (UI and
  connector alike) maps properties by name + type on a move and, rather than dropping what doesn't
  match, *adds* the source-only properties to the destination so no value is lost. Move LFC rows
  carrying `Date` into Content Ideas and a `Date` column appears there. Shaw's rule is the reverse:
  the destination schema is the contract for what belongs in that database, so incoming records
  conform to it — the database doesn't reshape itself around them. Before a cross-database move,
  diff the two schemas and name the source-only properties that actually carry values, so the drop
  is a decision rather than a surprise. After the move, fetch the destination and remove anything
  Notion added with `update_data_source` → `DROP COLUMN "<prop>"` (verified working; the property's
  values go with it, which is the point). A move isn't finished until the destination schema looks
  like it did before.
- **Don't use `move_pages` to remove a row** — moving a row out of a database strips its
  properties. Trash it with `delete_pages`, and only pages Shaw has named.
- **`update-page` runs one command per call — `properties` ride only on `update_properties`.**
  Passing `properties` alongside `update_content` (or any other body command) applies the body
  edit and silently drops the property change, still returning a clean `{page_id}`. A reschedule
  that edits both the `Date` property and the page's header line is two calls, and the date write
  is the one worth confirming with a quick query afterward.
- **A `<page>` block is a real child page and cannot be rewritten as a `<mention>`.** A
  database row's body can contain an actual child page (e.g. a retired Active Leads record filed
  under the Friends row that superseded it). It looks like just another link in the fetched
  markdown, but replacing it with `<mention url=.../>` fails with a 400 — "Cannot replace a
  `<page>` block". Write it back verbatim as `<page url="..."/>` to preserve it. Genuinely
  re-filing it needs a `parent` change on the child, and *deleting* it is impossible through the
  connector, so surface it to Shaw instead.
- **Watch for corrupt link text left by earlier automation.** Some bodies carry literal
  `\<page url="<mention-page .../>" /\>` — one link tag nested inside another and escaped into
  plain text. It renders as garbage and fails `replace_content` with the same 400 as above. Write
  the tag back as a clean `<page url="..."/>`. Worth suspecting whenever a rewrite fails on a
  record nobody has hand-edited.
- **On a body with many `<mention>` links, edit with a targeted `update_content`** rather than
  re-emitting the whole body, then re-fetch and count the links.
- **A data source's `description` is write-only through the connector.** `update_data_source`
  sets it, but neither `fetch` on the database nor on the `collection://` data source returns it —
  so you cannot read the current value to confirm a write landed, or to avoid clobbering what's
  already there. When the description holds something worth keeping (a documented taxonomy, say),
  write the *complete* text rather than an incremental addition, and ask Shaw to confirm it in the
  UI rather than reporting it verified.
- **Anchor `update_content` edits on plain text, not on a `<mention>`.** An `old_str` ending in a
  `<mention url="..."/>` copied verbatim from a fresh fetch can still fail with `No matches found`:
  mentions round-trip unreliably between the fetched form and what the matcher compares against.
  Anchor on an adjacent plain-text line instead and insert around it.
- **Copy every `old_str` from a fresh fetch, never from what you sent.** Notion rewrites input on
  save: `~` comes back escaped as `\~`, a bare email becomes `[[email]](mailto:[email])`, and tables
  have come back both as `<table>`/`<td>` blocks and as pipe markdown. Whatever form the latest
  fetch shows is the form the matcher compares against.
- **Never back up or diff a rich-text property from a SQL query** — it drops link destinations.
  Use rows mode or a page fetch. Rows mode caps at 100 with no cursor, so split bigger pulls by
  date range and treat a bucket of exactly 100 as truncated.
- **Version history is readable — diff a pass instead of trusting its report.** `get-version-changes`
  lists every changed block and property with before/after, who made it, and whether it came
  through MCP or by hand (7-day window per call; times are UTC). `view-version` reads the whole page
  at any past moment. After a body-writing pass, diff it rather than relying on the writer's own
  tally. `restore-version` reverts the **whole page**, wiping good edits made since, so fix
  one bad block by rewriting it from the old text `view-version` returns. Requires edit access.
- **A type change is a claim about every existing value — query the outliers before proposing
  one.** A `RICH_TEXT` column that has been collecting addresses looks obviously retypeable to
  `EMAIL`, but Notion's email type holds exactly one address, and a single ABA Calls row carrying
  two comma-separated addresses was enough to make the retype wrong for all 134. The sampling
  instinct is the trap: the typical value always passes. Select the *extremes* instead — longest
  value, values containing separators, the empties — because a retype is only as safe as the
  worst row in the column.
- **Formula values can't be read back through the connector.** `notion-fetch` returns a
  `formulaResult://…` reference rather than the computed string, and formula columns appear in the
  data source's `notAvailableInQuerySql` list, so SQL can't select them either — the only way to
  see what a formula renders is to open the page in a browser. Factor that into the choice between
  a formula and a plain property: a derived value is DRY but unverifiable from here, while a plain
  URL/text property is duplicated but readable and directly editable. Shaw tends to want the one he
  can see and change, especially for a value he'll copy out and paste elsewhere.
- **A newly created child page or database is auto-appended to the end of the parent, and you
  can't place it by writing the tag yourself.** `<page url="...">` and `<database url="...">` tags
  preserve or *move* existing blocks — inserting one for a page that already exists elsewhere
  moves it, and the connector rejects an attempt to add one that duplicates an appended block. To
  file a new child under a specific heading: create it, fetch the parent to get the tag verbatim,
  then make **one** `update_content` call with two edits — remove the appended tag, reinsert it at
  the target location. Both halves are required, so check the
  result for warnings. Flipping a database to inline
  is the same move: reproduce the fetched tag exactly and change only `inline="false"` →
  `inline="true"`.
- **A meeting-notes summary mis-attributes speakers.** Treat the summary as an index, not a
  source: it
  compresses content reliably but attributes it unreliably, so anything that hangs on *who said
  what* — action-item owners, per-person use cases, quotes — must be verified against the full
  transcript before it drives an outbound draft or a database write. The transcript fetch usually overflows the tool-result
  limit and lands as a single ~100k-character line in a saved file; Read can't chunk one long
  line, so pull passages with Grep `-o` context windows (`.{200}phrase.{200}`, shrinking the
  window until the match isn't omitted) and chain backwards phrase-by-phrase. Transcripts carry
  no speaker labels — attribute via conversational cues ("[Name], go ahead", "she emailed you
  about this morning") cross-checked against pre-session notes and intake data.

---

## Core Workflow: Creating an Ad Hoc Task

Most requests are "add a task for X on [date]" or "create a FU for [person] [when]." For the naming
anchor, the duplicate check (with each database's full-scan view URL), and the body format, see
`references/create-task-workflow.md`.

## Other Common Asks

- **Mirror campaign tasks into ABA** — campaign-local databases don't feed the daily briefing.
  When Shaw needs to act on a campaign action item day-to-day, mirror it as an ABA task: same
  title + date, icon per the ABA work-type vocabulary below (a mirrored FU round is `✉️`), body =
  a single `<mention>` link back to the campaign row. The
  campaign DB stays source of truth; the ABA copy surfaces the work.
- **Find a page** — `notion-search` with the *content* term, not just a person's name (e.g.
  "[Person] workshop", not "[Person]"). Return the top 1-3 with links.
- **Link pages on an existing task** — fetch the page, then `notion-update-page` with
  `command: "update_content"` and a search-and-replace to inject `<mention url="..."/>` inline.
- **Mark a task done** — Shaw tracks status via page icon: any work-type icon (`⭕`/`✍️`/`✉️`)
  means open, `✅` means done. Flip it via `notion-update-page`, `command: "update_properties"`,
  empty `properties`, empty `content_updates`, `icon: "✅"`. A closed task is a record of what
  happened, not of what was planned, so check it against what was actually done before flipping.
  When the work went as the task describes, on the task's date, the icon is the whole change.
  When it happened on a different day, on a different channel, or as something other than what
  the body says (a text instead of the email, a question left for the next call), move `Date` to
  the day it was done and rewrite the body to say what was done. The briefing and the syncs read
  these tasks as history, and a `✅` on a plan that never ran tells them it did. To close several
  at once, fire the updates in parallel — but first confirm scope ("these follow-ups" usually
  means the ones already discussed, not every open task).
- **Delete a moot task** — when Shaw says a task shouldn't exist (e.g. the follow-up for a call
  that was canceled and not rescheduled), trash it with `delete_pages`. A task that's *done* gets
  `✅` instead; done and deleted aren't the same to him.
- **Capture a newsletter or email blast into an ABN page** — see `references/abn-capture.md`.
- **Link Meet transcripts to call pages** (batch page-freshness workflow) — see
  `references/transcript-linking.md`.

---

## Writing page bodies

Applies to every page body in the workspace — task pages, campaign rows, script pages, anything
you add content to.

**Notes are a reminder, not an explanation.** Shaw's pages are terse keyword bullets he wrote to
jog his own memory, not prose that conveys the information to a reader. He is the audience and he
already has the context, so writing past the reminder isn't thoroughness — it's a rewrite he now
has to trim. Anything richer belongs in chat, where he can pull what he wants into the page
himself.

**Write to the standard, not to what's already there.** Matching the surrounding density sounds
safe and is the mechanism by which drift spreads: a database that has bloated teaches the bloat to
every page written after it, and the instruction to blend in guarantees nobody ever writes the
page that breaks the pattern. When what's already there is denser than the standard below, it is
the thing that's wrong — write to the standard and say the existing pages need trimming.

Four checks, each of which has a wrong answer — unlike "keep it terse", which doesn't:

1. **Is it already in a property?** Then don't write it. A body that narrates `Status`, a date
   field, or a dated `Notes` log duplicates a field that stays current while the prose silently
   rots — and the prose is what someone reads first.
2. **Does the bullet contain "so", "because", "rather than", "presumably"?** Cut from there. State
   the fact; the implication is his to draw. `owns the reps who'd take the training` beats `owns
   the reps who would take the training, so he controls both the use cases and attendance`.
3. **Is it a judgment that expires** — "warmest", "strongest", "best fit"? Cut. It was true the
   day it was written and is quietly false a week later.
4. **Does it ask the reader to decide something?** That's a chat message, not a note. A question
   filed in a page body is asked somewhere he won't see it in time to answer.

What survives is what no property can hold: the artifact itself (a drafted message, a quote in
their own words) and a live warning that changes the next action.

---

## Rules and Preferences

- **Default to ABA** for ad hoc tasks and FUs unless another database is clearly right.
- **Task pages are examples; SOPs are the standard.** ABA rows and any page with a task icon (`⭕` `✍️` `✉️` `✅`) show how something was done once. They're worth reading as research, to see what a past run looked like. But even when one holds something that looks official, like a question list or a template, it's a snapshot of that run, not the recommended process. The standard lives in an SOP, under the SOPs page or a process page like Claude SMB Workshop (Pre-event). Never treat a task page as the source of truth, suggest keeping one up to date, or file a standing fact there.
- **Living records outrank snapshots.** Engagement pages, CRM rows, Opportunities and prep pages
  are kept current; call notes, training notes, meeting summaries and tasks record a moment and go
  stale within weeks. When they disagree, trust the newest living record and read snapshots as
  history. When Shaw corrects a fact, update the living record and leave snapshots as they were.
- **A likely duplicate is Shaw's call** — if a similar page exists on the same date, surface it;
  don't create.
- **ABA icons say what kind of work a task is** — `⭕` generic task (the default), `✍️` prep or
  build work (deck, agenda, game plan), `✉️` an email to send (precall, follow-up, nudge). All three
  flip to `✅` when done. ABA holds tasks only — calls and events live in ABA Calls and ABA
  Trainings, so `⭐` never appears in ABA. Other DBs (ABN, LFC, SFC) get no icon unless Shaw asks.
- **The icon follows the work, not the title** — two tasks both named `Precall - X` can differ:
  `✉️` when the work is sending the pre-call email, `✍️` when it's building the agenda. Read what
  the task actually does.
- **The icon on a Calls/Trainings page is its delivery state, not decoration** — `⭐` booked,
  `✅` held, `⚠️` in limbo, `❌` booked but never happened and not rebooked.
  A dated page is not evidence the session occurred; the icon is what says so. Anything reading
  these tables to decide what was delivered has to read the icon.
- **`⚠️` and `❌` differ by whether the session is still alive** — `⚠️` means the session is in
  limbo: rescheduled, at risk, or otherwise unconfirmed, usually with the ball in the other
  person's court. The page keeps its slot — flip the icon, leave the date as-is until a real one
  exists, then re-date that same page and flip it back to `⭐` once it firms up. `❌` means the
  session is dead — a no-show or decline that isn't rebooked. A `❌` page that later gets rebooked
  is the same commitment coming back to life: re-date that page, flip it to `⭐`, and note the old
  date on its call line rather than creating a second page. The question to ask is whether the
  same commitment is still pending, not whether a date moved.
- **A no-show flip tears down what assumed the call happened** — when a Calls/Trainings page goes
  to `⚠️` or `❌`, delete the open tasks that exist only because the call was supposed to take
  place (its `FU`, a `Results` check-in), found through the page's backlinks, in the same pass as
  the flip. This holds however the no-show surfaces: live, in a sync, or in a reply drafted later.
  A rebook recreates them through the SOP's reschedule steps.
- **Minimal body content** — default to just a link; add structure only when Shaw asks.
- **Prep and FU tasks link the call they serve** — a prep or follow-up task exists for one call
  or session, so its body links that ABA Calls / ABA Trainings page, not the engagement or CRM
  row above it; that's the page Shaw opens to act. Recurring prep/FU tasks are often batched
  weeks before their call page exists, so the link is owed: whoever creates the call page later
  adds it to that call's open prep/FU tasks.
- **A call page is never created alone** — creating an ABA Calls or ABA Trainings page means
  running its SOP's Setup in the same pass (the `FU - [First Name]` task, the backlink on the
  relationship record) or confirming those already exist. Setup is owed by whatever brings the
  page into existence — a booking, a sync, a prep run, an ad hoc ask — so a page created down any
  path other than `calendar-helper` otherwise ships without its follow-up.
- **Internal links are `<mention url="..."/>`**, not Markdown links. When a write warns about a
  deprecated tag, use the form it names.
- **Don't duplicate specialized work** — CRM updates → `crm`; SOP create/edit/reference →
  `sop-helper`; "what's on my plate today" → `executive-briefing`. This skill is *ad hoc*
  task/page creation and navigation that sits alongside them.
