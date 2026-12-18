---
name: "case-study-writer"
description: Research and write an AI Builder Academy client case study (Fractional AI Department, team workshops, or a full client arc) as a Claude Doc, in Shaw's format and voice. Use whenever Shaw asks to write, draft, update, or tighten a case study, success story, client results write-up, or "the full arc" of what ABA did with a client (e.g. "write up the [Company] case study", "case study for the FAD", "how do we show the ROI from X", "named and anonymous versions"). Also use when he asks to estimate the total impact of a client's wins, build a wins inventory, or find more use cases for a case study from calls, emails, or Claude usage exports. Not for LinkedIn posts (linkedin-voice), sales letters or one-pagers (sales-letter-writer), newsletters, or case studies a client's own marketing team writes about their customers.
---

# Case Study Writer

Shaw's case studies sell the Fractional AI Department and team workshops to founder-CEOs and leadership
teams at midsize B2B companies. A reader should see their own company in the "before", believe every
number, and finish wanting the intro call. The bar every sentence clears: **an executive skimming it
would understand it, and the client could check it and agree.**

Two failure modes this skill exists to prevent, both learned the hard way:
- **Numbers that don't survive scrutiny.** A client exec ([Person] at [Company]) pushed back on a
  "top 1% of companies" claim built from a fitted distribution. Use benchmarks you can cite, compare
  against the client's own industry, and put methodology in footnotes.
- **Bloat.** Shaw's edits always cut: mechanisms, cohort caveats, extra bullets, sub-bullets. Write the
  shortest version that still carries the number; the footnotes carry the "how".

## Workflow

1. **Create the doc first** (docs skill: skeleton with one pending block per section of the
   template), open it, then research. Draft the **named** version first; an anonymous version comes
   after, only if the client wants one. In it, the company is its size plus a broad industry and
   people are generic Title Case roles (IT Lead, People Leader). Cut any detail that narrows the field
   to them, like a niche industry or an exact title at a ~100-person company. Tools and numbers stay.
2. **Research with subagents, in parallel**, so the main context stays clean. One agent per source:
   Notion, Gmail, Drive (transcripts, intake sheets, metrics), Slack. Then targeted follow-ups. Prompts
   and sources are in `references/research-playbook.md`. Every agent is read-only and returns verbatim
   quotes with speaker, date, link, and whether the quote was verified against a transcript.
3. **Cover the full arc**, from first contact (check the date in email; don't trust memory: [Company]
   felt like "March or April" but was a later contact form) through every offer to now.
4. **Build the wins inventory and impact estimate** (`references/impact-model.md`): every win with
   before → after, frequency, evidence quality, and attribution; values at role-based loaded rates;
   cost savings vs expansion kept separate.
5. **Mine the Claude usage exports** for wins nobody reported (`references/research-playbook.md`,
   "Usage exports"). They count as documented wins.
6. **Fill the doc one section per call** in the template order below, then check every number and
   quote against its source before handing it over.
7. Expect Shaw to edit heavily in the doc and comment on specific lines. Before every write, re-read
   the doc (`sinceRev`) and never overwrite his wording. Comments get answered in their thread.

## Sharing with a prospect

- **Pull the Google Drive copy.** Final edits land there, so the Claude Doc lags it and can still
  carry the Internal section and testimonial placeholders.
- **Drop "Want this for your team?"** when the case study rides on a sales email; the email is the CTA.
- **Added quotes get role-only attribution** in the anonymous version (no name, no company), or the
  quote names the client.
- Render the PDF per `aba-brand-system`'s `references/document-composition.md`.
- **Anonymous on the public site:** a verbatim quote, exact title, or distinctive team name that
  already appears under a name anywhere public (the homepage testimonials, `/claude-workshop`)
  unmasks the client in one search. Use quotes that appear nowhere else, credit them to a generic
  role (a broad role like "IT Lead", not the person's exact title), and publish as a blog post via `blog-helper`.

## The template

Section order and shape, from the final [Company] case study. `references/example-case-study.md` has
the full text to match tone and density against.

**Title**: `How [Client] Got [plain-language headline result] (and What It Changed)`. The headline is
an outcome an executive grasps instantly ("[X] in 10 Employees Using AI Every Day"), never an
internal metric ("skill calls") or an unverifiable rank ("top 1%").

**Lead paragraph**: two sentences, starting state → today, naming the steps of the arc. Spell out
"AI Builder Academy (ABA)" here; the acronym is used later.

**Three stat bullets**, bold lead, no sub-bullets:
- **100% activation**: every team member is using Claude's agent features
- **[X]% of team members use Claude daily**
- **At least $XK a year in estimated value**, from just N of M documented wins

**About [Client]**: one sentence on what they do, then three bullets: Size, Engagement owners
(`Name, Title;` each, nothing else), Working together (month range).

**Where they started**: the starting state (tools, what was switched off, what people used instead),
the goal in the sponsor's own words, then "Teams described [the busy work] in their own words:" with
one short line per team, `**Team:**` + the before-state number that team's win relies on, from intake
forms and calls.

**The journey**: one line ("Each step was small enough to try, and each one earned the next."), then
a table `Step | When | What happened`, one row per phase (free strategy calls, leadership workshops,
all-hands, Fractional AI Department, …). The FAD row says ABA and the client reviewed usage together
in weekly syncs and ABA recommended which teams to focus on next.

**Results**: one sentence with the end-state daily-use number and its benchmarks, `*` footnote on
the methodology, references as `[1][2]`.

**Cost savings**: one line counting the wins in tiers ("We documented N wins: X with enough detail to
estimate their value and Y we heard about or found in Claude's usage data. The top five time savings
among the ones we could measure:"), then a table of **exactly five rows**:
`Win | Team | Before → after | Time saved | Est. value†`. Win is a 2–4 word label; Team is the
function, not a person or title. Cut a row whose attribution or evidence is weak and promote the next.

**Expansion: [the one use case]**: prose, not a table. Expansion means work the team always wanted
but never had time to do, not existing work done faster (prospecting, outreach, research are
acceleration and go in cost savings). Usually one use case. Quote the person, value it at replacement
cost with a `‡` footnote.

**Iceberg paragraph**: these are only the wins measurable from calls, emails, and usage data; then
a top-down estimate (e.g. St. Louis Fed hours saved per AI user × daily users) with a reference.

**In their words**: three quotes from the team, name and title. Use only testimonials the person
wrote or approved (Reviews/Referrals DB); trim with `…`. With fewer than three, leave a placeholder
and ask for more rather than pulling a line from a call or an email.

**Want this for your team?**: short CTA plus `[Book an intro call]`. Shaw rewrites this copy himself;
keep a placeholder close to his last version.

**References**: numbered list matching the `[n]` markers, each with publisher, title, and URL.

**Footer**: horizontal rule, then footnotes in order of first appearance: `*`, `†`, `‡`.
Then another rule, an "Internal" label, and the internal sources (Notion, transcripts, sheets) that
must be stripped before publishing.

## Voice and formatting

- Executive-level and plain. Short sentences, specific numbers, no adjectives doing the work of a number.
- Round sensibly: `~$24K/year`, `~225 hrs/year`, `about 3x`. Show the arithmetic only in footnotes.
- People's names appear in quotes and engagement owners only. Tables use teams.
- Methodology, cohort definitions, rates, and caveats go in footnotes, never the body.
- Credit ABA only for what ABA did ([Company] chose Claude before ABA; ABA shaped governance and
  rollout). Overclaiming is the fastest way to lose the client's sign-off.

## Accuracy rules

- **Adoption cohort**: people in the program for the whole engagement; new hires who skipped
  training are out. Say in the footnote when measurement started (often after early workshops, so the
  real lift is larger).
- **Benchmarks**: compare against the client's own industry where a source splits by industry
  (Gallup by industry, e.g. tech ~42% daily) and against company size (Slack Workforce Index, midsize
  ~22%). State ratios ("about 3x"), not fitted-distribution percentiles.
- **Quotes**: Notion meeting-note summaries mis-attribute speakers and garble numbers; verify against
  the transcript. Intake forms are anonymous, so don't attribute their numbers to a named person or a
  whole team.
- **Titles**: the client's most recent org chart outranks email signatures and Notion. It sets both
  the titles on the page and each win's rate tier (`references/impact-model.md`).
- **Totals**: when you drop or reclassify a win, update every number that included it (stat bullet,
  tier counts) and tell Shaw what moved.
- **Visuals are claims**: a dot grid labeled "[X] of 100" or an adoption curve states a head count
  or trend; label graphics with the percentage the data supports and keep curves schematic.
- **Consent**: check for named vs anonymous preferences (company and individuals) and list what still
  needs approval when you hand over the draft.
