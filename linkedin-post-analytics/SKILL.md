---
name: "linkedin-post-analytics"
description: Pull and analyze LinkedIn post performance data in the browser. Use this skill whenever Shaw asks to check LinkedIn analytics, review post performance, compare posts across time periods, find top/bottom performers, compute engagement rates, or do any kind of LinkedIn content analysis. Triggers include "check my LinkedIn analytics", "how did my posts do", "LinkedIn performance", "post engagement", "top posts this month", "compare Q1 vs Q2 LinkedIn", or any mention of analyzing LinkedIn post data. Also trigger when Shaw wants to evaluate content strategy effectiveness on LinkedIn, even casually like "which posts worked best" or "what's getting reach on LinkedIn". Also covers top-vs-bottom split breakdowns (halves by default, quartiles on request), delivered by refreshing Shaw's standing LinkedIn split dashboard artifact (weekly history, week-over-week and month-over-month), and pulling complete post history (every post, exact metrics) via LinkedIn's feed API.
---

# LinkedIn Post Analytics

Pull per-post performance data from LinkedIn through the browser, then analyze it. LinkedIn offers no export or public API for per-post analytics — the data has to come out of the browser.

**Requires a browser logged into LinkedIn** — Claude in Chrome or the Claude desktop app's built-in browser. The scripts run unchanged through either one's JavaScript tool, so use whichever is reachable.

## Skill Structure

```
linkedin-post-analytics/
├── SKILL.md                              ← You are here (feed API + the recurring split report)
├── scripts/
│   ├── scrape-feed-api.js                ← PRIMARY: every post, exact metrics, via the Voyager feed API
│   ├── scrape-impressions.js             ← Dashboard fallback: impressions view (top ~50)
│   ├── scrape-engagements.js             ← Dashboard fallback: engagements view (totalEngagements)
│   ├── scrape-with-types.js              ← Impressions scraper + post type categorization + aggregation
│   ├── append_history.py                 ← The recurring report: adds a weekly pull to the dashboard's history file, prints the week's numbers
│   ├── build_split_config.py             ← Older HTML version of the split report (not used by the recurring run)
│   └── aba_dashboard.py                  ← Generic ABA dashboard renderer: JSON config → styled HTML (other ABA dashboards use it)
├── assets/
│   └── split-dashboard.html              ← Copy of the standing dashboard's page, for rebuilding it if it's ever lost
└── references/
    ├── dashboard-fallback.md             ← The whole dashboard path: URLs, views, scripts, merging, caps
    ├── analysis-playbook.md              ← How to analyze data, present findings, common patterns
    ├── profile-baselines.md              ← Weekly profile viewers / followers / connection requests — baselines for off-LinkedIn CTAs
    └── troubleshooting.md                ← All known pitfalls and fixes
```

**Read the scripts before running them** — they have comments explaining the DOM patterns and metric interpretation. Read `references/analysis-playbook.md` before presenting findings. Consult `references/troubleshooting.md` if anything breaks.

## Two ways to get the data (pick based on the question)

1. **Voyager feed API — the default.** LinkedIn's own internal GraphQL feed returns *every* post you published, with exact `numImpressions`, `numLikes`, `numComments`, and `numShares` per post. Not capped at 50, not distorted by lifetime-vs-window mixing. Use `scripts/scrape-feed-api.js`. This is what the recurring report runs, and what any window / engagement-rate / split analysis should use.
2. **Dashboard scraping — the fallback.** Faster for a quick look, and the only source for LinkedIn's `totalEngagements` metric (which includes clicks and saves). But capped at the top ~50 by the selected metric, and it needs two views merged. See `references/dashboard-fallback.md`.

### Voyager feed API — how it works

Run `scripts/scrape-feed-api.js` on `https://www.linkedin.com/in/me/recent-activity/all/` (read it first). What it relies on:

- **Auth:** the `csrf-token` header is the `JSESSIONID` cookie value; the profile URN comes from `/voyager/api/me` (the page HTML is only a fallback — in a fresh tab it can hold another member's URN); the queryId is `voyagerFeedDashProfileUpdates.<hash>`. If the call 404s the hash has rotated — capture a live one from the network log (see troubleshooting).
- **Token-based pagination.** `start` alone does nothing; pass the `paginationToken` from the previous response (`data.data.feedDashProfileUpdatesByMemberShareFeed.metadata.paginationToken`). Page until the oldest post predates the window.
- **Per-post metrics** are in `SocialActivityCounts` entities in `included[]`: `numImpressions`, `numLikes`, `numComments`, `numShares`. A post's counts can be keyed by either of its two urns — `urn:li:activity:<id>` for most, `urn:li:ugcPost:<id>` for others (scheduled posts among them), and the update's `*socialDetail` names which one. Join on both. Joining on the activity urn alone once dropped four of twenty posts, the month's top post among them, and nothing errored — the scraper reports any original post still missing counts as `unmatched`, which should be empty. A post made inside a LinkedIn group threads under a `groupPost` urn and is counted there; its audience is the group rather than the feed, so the scraper excludes it instead of reporting it unmatched.
- **Verbatim copy + media type, same response.** Each update's full post text is in `commentary.text.text` (the complete body, not just the preview), and any attached media shows up as the populated component under `content` — `imageComponent`, `linkedInVideoComponent`, `articleComponent`, `documentComponent`, or `pollComponent`. Handy when repurposing a post to another channel: carry the exact wording and flag whether the post needs its image re-attached. The scraper returns this as `media` on every row and rolls it up as `byMedia` in the summary, so format is something you aggregate, not something you eyeball.
- **Exact dates, no age-string parsing.** Creation time is encoded in the activity ID: `new Date(Number(BigInt(id) >> 22n))`. This replaces the fragile "2w/3mo" byline parsing the dashboard scrapers need.
- **Original vs. repost.** A repost of someone else's content carries `resharedUpdate`, or — for a repost with commentary — a `*socialDetail` thread pointing at a different activity id. A plain repost carries neither, and its thread is the original's ugcPost, indistinguishable by urn shape from an original's second urn — authorship gives it away (the update's actor isn't Shaw), so the scraper checks that too. Identify reposts by these signals, not by missing counts: missing counts is also what an original keyed by its other urn looks like.

The DOM is not a viable fallback here: the feed virtualizes to ~5 nodes and the "Show more results" button resists synthetic clicks. Call the API.

### Two different engagement metrics — don't conflate them

- **API rate = (reactions + comments + shares) / impressions.** What the feed API gives you. Excludes clicks/saves.
- **Dashboard totalEngagements rate** (`scrape-engagements.js`) includes clicks/saves/other, so it is always higher.

Pick one and label it. The recurring split report uses the **API rate** (exact and complete). Never present an API rate beside a dashboard rate as if they were the same number.

**Poll votes are in neither rate.** A vote is the response a poll asks for, so a poll's rate understates it — 58 votes on a 1.57% poll made it the month's most-answered post. The scraper carries the vote total (`votes`, from the poll's `PollSummary` entity) and the dashboard prints it in the format cell; read a poll by its rate *and* its votes rather than ranking it on rate alone.

### Recency caveat

Impressions accrue over several days. A post from the last ~2–3 days has immature reach and looks artificially low. When ranking or bucketing, exclude the last 2–3 days or flag those rows as "still maturing" — don't call a day-old post a loser.

**Reach and engagement mature on different clocks**, which matters when re-checking the same post over time. A campaign post tracked across Aug 9→11 went 413→457 impressions with *zero* new reactions, comments, or link clicks. So a later re-pull typically lowers the engagement rate without any new engagement — the denominator kept growing. When reporting a refresh, say which number actually moved rather than presenting a falling rate as a decline in performance.

### Single-post refresh

For campaign tracking, the question is usually "how is *this* post doing now," not "rank my month." Pull the feed API over the campaign's date range, then identify the post by its opening line (`preview`) rather than by position or date alone — Shaw often posts more than once a day.

Judge it against **his own recent median, not an absolute benchmark.** A post at 457 impressions means nothing until you know his August median was ~523 (below par) and that a milestone post the day before hit 8,748. Pull the surrounding window in the same call so the comparison is free. Report reach against the median and engagement rate against the median separately — a post can be strong on one and weak on the other, and for a campaign the actionable read is usually *distribution failed* vs *the hook failed*.

## Workflow

### Step 1: Clarify scope

Before scraping, understand what Shaw wants. Common patterns:

- **Single month review** → one month via the feed API
- **Period comparison** → pull multiple ranges, compute deltas
- **Top performers** → pull a wide range, sort and filter
- **Post type analysis** → aggregate the `byMedia` rollup, or use `scrape-with-types.js` on the dashboard
- **Engagement-rate ranking** → feed API, filter to posts created in the window
- **Campaign tracking — refresh one post's numbers** → feed API over a narrow window (the campaign's dates), then match the post by its opening line. See "Single-post refresh" below.
- **Top/bottom split (default for the recurring report)** → pull all posts via the feed API, split into top and bottom halves (50%) by engagement rate, and contrast them. The "Top/Bottom Split workflow" section below is the single source of truth for this report — follow it, don't restate it.

### Step 2: Pull the data

Default to `scripts/scrape-feed-api.js` on the recent-activity page, setting `window.__START` / `window.__END` for the window. Only drop to the dashboard path in `references/dashboard-fallback.md` if the API is unavailable or you need `totalEngagements`.

### Step 3: Analyze and present

Read `references/analysis-playbook.md` for detailed guidance on how to turn raw data into insights. The short version: lead with the key finding, back it up with specific numbers, show top/bottom performers, and give concrete recommendations tied to the data.

## Top/Bottom Split workflow (single source of truth for the recurring report)

This section is the one definition of the recurring report. The Saturday scheduled task and any ad-hoc "how are my posts doing" request both run this — they should point here, not restate the window, split, columns, or caveats. The contrast between best and worst is where the lesson lives — it beats a flat ranked table.

1. **Window:** trailing 28 days, ending today (Shaw's local timezone).
2. **Pull all posts** via the feed API (`scrape-feed-api.js`). Original posts only; date each from its activity-ID timestamp; keep those created inside the 28 days.
3. **Compute** engagement rate = (reactions + comments + shares) / impressions per post.
4. **Bucket twice — both splits run every time.** The report is not complete with one of them.
   - **Split A — by engagement rate.** Sort by rate, halve at the median.
   - **Split B — by reach.** Sort by impressions, halve at the median.

   Run both because they answer different questions and, on Shaw's account, tend to come out close to inverse: sorting by reach roughly sorts *against* rate. Presenting only Split A hides which posts actually got seen; only Split B hides which posts actually landed. The gap between the two orderings is itself the finding — it says reach and resonance are being produced by different kinds of post, and a single leaderboard would blur them into a ranking that recommends nothing. Quartiles are a tighter-contrast alternative for either split when Shaw asks.
5. **Present** — by refreshing Shaw's standing dashboard, **LinkedIn top/bottom split** (`https://claude.ai/artifact/[artifact-id]`, an Artifact of the Data type). One dashboard, updated every week, rather than a new file or artifact per run: Shaw pins one link, and the week-over-week and month-over-month comparison only exists because every pull lands in one history. Its page computes every number from that history, so a refresh is data, not code.

   **The refresh, in order:**
   1. Dump the feed rows to `posts.json`. Give each post a short `title` (a five-word title reads better than a clipped preview); a post already in the history keeps the title it has there. Add each post's `repurposed` status (rules below).
   2. Read the current history back from the dashboard: `ArtifactData get` on `datasets/history` gives the file's `/_blob/<id>`; `Artifact read` with that id as `path` saves it locally.
   3. Run `scripts/append_history.py history.csv posts.json <today, Shaw's local date> out.csv`. It replaces any rows already in the file for that date, so a rerun is safe, and refreshes each post's repurposed status across its older rows. It prints the week's headline numbers; read them as the sanity check, and stop if the pull looks partial (far fewer posts than usual, or a run that hit a login wall). A bad pull written into the history spoils every comparison after it.
   4. Upload `out.csv` to the dashboard as an asset, then `ArtifactData update` (never `set`) on `datasets/history`: the new `source.url` and `updated: {at, by}`. Leave the previous upload in place; it is the backup if a refresh goes wrong.
   5. Reply in chat with two or three lines and the reads below, and link the dashboard.

   **The history schema is fixed.** One row per post per weekly pull: `pulled_on, window_start, window_end, backfilled, id, date, title, url, format, poll_votes, impressions, reactions, comments, shares, interactions, eng_rate, repurposed`. Never rename or reorder a column. The page reads these names, and a later move to a real database (a Google Sheet, Notion, a warehouse) is a change of where the dashboard reads from only as long as they hold. `backfilled` is `yes` on weeks reconstructed after the fact (Sep 12 to Nov 28, 2026, rebuilt on Dec 9 with each post's numbers as of then); those weeks read with reach a little high and rates a little low. Each week's metrics are frozen as pulled: compare windows to each other, never one post's numbers across weeks.

   **Comparisons.** Month over month (against the window four pulls earlier, which shares no posts) is the primary read; week over week shares three of its four weeks with the one before, so it moves slowly and is secondary. The dashboard shows both under the headline figures.

   **Commentary lives in chat, never on the dashboard** (Shaw's call). The dashboard carries numbers, tables and charts only: no takeaway line, no "what separates them" paragraphs, no notes under the dual-median table. Everything in the list of reads below goes in the chat reply.

   **What the page already enforces** (keep these if it is ever changed or rebuilt):
   - **Three tabs: Overview, Posts by engagement rate, Posts by reach** (Shaw's layout). Overview carries the headline figures with their changes, the week-by-week trend right under them (time-range buttons for all time, past 3 months and past 28 days; gridlines on every chart), then the reach-vs-rate scatter, then the dual-median table listing the posts in its top-right quadrant. Each split gets its own tab rather than both printed in sequence: the two splits answer different questions and tend to come out near-inverse, so making the switch an action rather than a scroll is what surfaces the disagreement between the two orderings.
   - **The summary row swaps with the split.** Rate shows top-half and bottom-half averages (a rate is a bounded ratio, so its mean is meaningful); reach shows median, the top post's share of total impressions, the top three's share, and max/median. This is the fat-tail rule below enforced structurally: the dashboard has no slot in which to print an average reach.
   - **Tables stack vertically**, never side by side. The post title is the column doing the interpretive work, and two columns compress it into uselessness.
   - **The filter hides rows and never recomputes.** The bar above the split tables (shown on the two post tabs) takes a min/max on engagement rate and on impressions and filters both splits' tables, surviving the tab switch; the dual-median table on Overview is never filtered. The summary row, medians and halves stay computed over the full window, because a post is in the top half by beating the *real* median. The counter states the visible subset, and a table emptied by the filter says so.
   - **A week picker.** The page opens on the latest pull; the picker (or a click on a trend point) opens any earlier week, and every tab follows it.

   If the dashboard is ever lost, rebuild it from the Data type: write `dash/meta`, `dash/params` (`{week: ""}`), `datasets/history` (the history file, `fixed: true`) and `files/index.html` from `assets/split-dashboard.html`, following the type's own instructions.

   What each pull has to carry, and what the chat reply has to read:
   - **Table columns**: date, eng %, impressions, reactions, comments, shares, format, repurposed, title linked to `https://www.linkedin.com/feed/update/urn:li:activity:<id>/`. Order the columns so the split's sort key comes first.
   - **Repurpose status rides on every row.** Whether a post has already been re-run on another channel (an SFC row whose `Channel` isn't LinkedIn) or carried into a newsletter send is a property of the post, not a decoration on the shortlist — "what should I run again?" is a question about every post in the window, and it is reliably the first question a table of them provokes. Reading it across the full table is also the only way to see *how* the repost queue is being fed: when the repurposed posts cluster in one half, the selection is running on reach or recency rather than on what actually landed, and a two-row shortlist cannot show you that. It costs one query against the SFC database plus a scan of recent sends. `sfc-helper` owns the repurposing itself; the *status* belongs here, next to the numbers that motivate it.

     The status is a **channel name or `No`** — `No`, `YTC`, `ABN`, `ABN/YTC` — carried as each post's `repurposed` field in `posts.json`, and it describes **the row's own post**. A repurpose of a different post is not this post's status, however adjacent: same theme, same week, or a neighbouring post in the same series still means `No` for this row. Hedge labels like "adjacent only" read as a partial yes and quietly break the decision the table exists to support, which is whether *this* post has been run again. Find a post's re-runs by its SFC page title: a re-run page is named `[YTC] <LinkedIn page title>`, so a title search finds it whatever date it ran. For older pages that predate that convention, resolve an ambiguous match by opening the repurposed item and reading which activity ID it links back to — matching on theme is what produces the hedge. That link is strong evidence, not proof: a LinkedIn URL in the `.../posts/...-share-<id>-...` form carries a *different* urn than the `activity-<id>` form, so its id can resolve to no post in the pull at all. When the linked id matches nothing you fetched, fall back to a verbatim opening-line comparison against the candidate posts and say in the report which one you matched on — a link that points nowhere is a reason to check the text, not to record a miss.
   - A short "what separates them" read — hook type, audience, governance, format — grounded in the actual posts, never generic. Format is the one dimension you get for free: quote the `byMedia` rollup (avg rate by image/video/article/text) rather than asserting a format effect from impression.
   - The **reach-vs-rate check**: is high reach correlated with high engagement rate or decoupled? (In practice nearly decoupled — the single widest post is often the lowest-rate.) When a post's reach is an order of magnitude above the median, report its **absolute** engagement next to its rate and say which one you're reading. A post that escapes the immediate network is being shown to a colder audience, so a low rate there is measuring audience fit, not post quality — it can be the month's worst by rate while carrying more raw interactions than the entire top half. Ranking it last without that caveat is a wrong call dressed as a number.
   - A cross-read of the two splits: which posts changed halves, and what that says about which mechanism produced their numbers.
   - **The dual-median table** — the posts in the top half of *both* splits, presented every time rather than on request. It's small by construction (4 of 26 in a typical month) and that's what makes it useful: a post only lands here if it traveled past the median *and* resonated above it, which excludes the milestones that buy reach without argument and the in-network posts that earn rate without escaping. Same columns as Split A, sorted by rate. The read should name the mechanism that got a post into both halves — a contrarian claim people forwarded, a utility artifact people tagged someone on — because this is the shortlist of shapes worth running again, and "it scored well on both" isn't a shape. If the intersection is empty or a single post, say so plainly; that's a finding about the month, not a broken table.
   - **The chat reply earns its length only where a number can't.** The dashboard carries the numbers; keep the reply to the "what separates them" read per split, the reach-vs-rate check, the cross-read, and one paragraph on the dual-median posts, plus the month-over-month change in a line. Don't restate what a column already shows — the date column carries recency, so a still-maturing post needs no flag.

### Reach is fat-tailed — investigate outliers, never strip them

Impressions are not normally distributed. A single post routinely takes 20-50% of a month's total reach, and max-over-median ratios above 10x are ordinary. That shape has a hard consequence for how you report:

**Never write "excluding the outlier, the average is X."** In a fat-tailed distribution the outlier is not contamination of the average — it *is* the month. Removing it deletes the only observation carrying information about the tail, and the tail is where nearly all the value sits. A sentence like "strip out the top post and average reach drops to 2,174" reads as rigor but is precisely backwards: it discards the signal and reports the noise. The same reflex to distrust the mean is right; the fix is to stop using the mean, not to trim the data until the mean behaves.

**Report the shape instead of the center.** For reach, give median (the typical post), max (the tail event), the top post's and top three's share of total impressions, and max/median. These describe a fat-tailed sample honestly; a mean does not. Rate is different — it's bounded above and much thinner-tailed, so averaging halves is fine there.

**Then interrogate the tail post rather than averaging it away.** Pull its full text (`commentary.text.text`) and ask:
- What belief did it contradict, and whose? Tail posts usually take a position the reader already holds an opposing view on — a decade of "SaaS beats services," a norm like "stuff your CLAUDE.md with rules" — and make the contradiction specific and falsifiable with a number or an artifact.
- Which mechanism carried it? Disagreement (people reply to argue), utility (people tag someone who needs it), and personal milestone (people congratulate) are different generators that all produce tail reach. Don't merge them into one lesson — a milestone post's reach doesn't transfer to your next thesis post.
- What's its comment-to-reaction ratio against the corpus baseline? Comments are the strongest distribution signal on LinkedIn, so a tail post running well above the month's baseline tells you the reach came from replies rather than passive impressions.
- Has this shape hit before? One tail event is an anecdote; the same shape twice is a repeatable format.

**Frame the strategy question correctly.** With fat tails the goal isn't raising the average post — most posts contribute almost nothing by construction and that is not a failure. It's how many genuine tail attempts were taken, and what the hits had in common. Report the count of tail-shaped posts, not just their outcomes.

For the deeper "why did these win/lose" content lens (sponsor vs champion, the barbell) and for turning findings into post ideas, that lives with Shaw's content strategy and the `sfc-helper` skill. This skill produces the numbers and the first-order read; idea generation is `sfc-helper`'s job.

### Repurpose picks

When recommending posts to run again, eligibility is per channel: exclude only rows already run on the *target* channel. A post already on YT Community is still a newsletter candidate, and the reverse; the repurposed column carries the channels. The criteria differ by channel because the audiences differ:

- **YT Community** — the strongest candidate is above-median rate on below-median reach: it landed with the people who saw it and too few did, so a new audience is the cheapest gain. Event recaps are fair game: their concrete use cases travel, and the CTA (the next event) ships with them — swap `lnkd.in` for the direct URL and check the CTA's deadline falls after the slot. A post that got reach but converted poorly has already had its test. Judge picks as a set: two posts making the same argument in one week spend the audience twice. Screening each post's close (dead event CTAs, `lnkd.in` links) is `sfc-helper`'s repurpose mode.
- **Newsletter (ABN)** — favor a post the reader would use or forward (a checklist, a set of practices) and a high comment-to-reaction ratio, which marks a topic people want to discuss. Check the theme against recent Kit sends *and* the ABN rows already queued (ABN data source `collection://[page-id]`, future-dated rows): a post already queued is taken, a top post by rate is out if ABN ran its idea recently, and an older send on the same theme gets linked, not repeated. Sent mail alone misses the queue.

Recommend, don't stage — staging and scheduling run through `sfc-helper` once Shaw picks (YT Community pages and ABN queuing both live there).

### Profile-level series

For profile viewers, new followers, or connection requests by week (e.g. measuring a YouTube CTA that links to the profile), read `references/profile-baselines.md`.

### If something breaks

Read `references/troubleshooting.md`. The most common issues are: an un-awaited async IIFE returning `{}`, a rotated feed-API queryId, `javascript_tool` output truncating on long previews, and tab ID mismatch (re-run `tabs_context_mcp`).
