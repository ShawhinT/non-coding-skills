# Opportunities

Each engagement can carry an inline **Opportunities** database: the client's problems, each with
what solving it would be worth to the business. It feeds the use-case deliverable a team workshop
promises, and it's the evidence behind the next sale (paid audit → build → retainer). It scopes
**problems and their value, not solutions or effort**. A row that names a tool or a skill is
scoping the answer before the problem is understood.

## Where it lives

Inline on the engagement page under `## Opportunities`, between the Calls/Sessions columns and the
divider above `## 4Rs`. Create it when the first opportunity surfaces, not at kickoff. A newly
created inline database lands at the end of the page, so move it into place per `notion-helper` →
Connector quirks. Read the current schema and option names from the data source before writing;
Shaw renames options (e.g. `Project Management` → `PM`).

| Field | Type | Rule |
|---|---|---|
| Use Case | Title | The **problem**, 3 words max (`Slow bid prep`, `Job cost blind spots`), never a solution (`Estimate skill`, `Vendor-portal connector`) |
| Function | Select | Where the problem lives (Finance, Estimating, PM, Field, Logistics, Admin…) |
| Raised By | Text | First names of everyone who raised it |
| Est. Value | Number ($) | Annual. Sum of the quantified parts; blank while nothing is quantified |
| Sources | Multi-select | `Call` (page in ABA Calls, incl. check-ins), `Training` (page in ABA Trainings), `Email`, `Form` (intake sheet). Classify by which database the page lives in, not by what the conversation was |

## Page body

```markdown
- **Sources**:
  - <one line per place it came up: Notion mention, intake-sheet link, or Email: "<subject>" (M/D)>
- **Value**:
  - Savings: <hrs> × <period> × $<rate>/hr (<whose time, rate basis>) = $<N>k/yr
  - Revenue: <how solving it grows or protects revenue>; TBD — need <the missing inputs>
- **Description**:
  - <the problem, one line>
  - <one bullet per sub-pain or workflow step folded into this row>
```

## Clustering: merge before adding

The table stays short and the pages get thick. A new piece of evidence first goes looking for the
row whose problem it's part of: add its source, append its sub-pain bullet, update the value. A new
row only when it's a genuinely different problem. The test is root cause, not surface: a weekly
equipment report and daily repair chasing are one problem (rented equipment tracked by hand);
foreman reports vs budget and the CFO's job-cost schedule are one problem (no timely view of actual
vs budget per job). When the same pain shows up from several people, that's one row with several
names in Raised By, and the convergence is the signal.

## Value

- **Hours × period × rate.** The rate is the person's time at their role and the company's scale,
  not a generic wage — an owner running a ~$[N]M company is ~$1,000/hr. Write the assumed rate in
  the formula so Shaw can correct it, and change it everywhere that person appears when he does.
- **State the period's provenance.** Intake forms often give hours with no period; say so ("form
  didn't state period") rather than silently assuming per month.
- **Two dimensions.** Savings is time back; revenue is growth or margin protected (more bids out,
  change orders captured, overruns caught early, fewer rush shipments). Revenue is usually TBD —
  name the inputs needed ("need bids/mo, win rate, avg job size") instead of inventing them. These
  gaps become questions for the next call or workshop.
- **No invented volumes.** If nobody said how often, the part is TBD, not a guess.

## Inclusion

- The client raised it as a pain or a want. Shaw's suggestion they didn't engage with is not a row.
- Skip the trivial (well under an hour a month, no upside) and the one-off.
- A skill already built doesn't remove the row — the value still counts and is proof for the pitch;
  note "skill built M/D" in the description.
- **Verify numbers against the transcript, not the page summary.** Pre-call pages and session notes
  paraphrase: "3–4 days" turned out to be a one-time catch-up, and a "3 hr/wk" was Shaw's prompt that
  the client agreed to. Record which it was.

## Keeping it current

The daily sync proposes updates (`reconciliation-checks.md` → Check 11); nothing is written to the
database until Shaw approves. On his reply ("log all", "log <titles>", or corrections), re-read the
database and apply the approved items — merges first, then new rows — and report what landed.

Rows go stale as the client builds. A solved sub-pain stays as a `solved M/D` bullet and its value is
marked realized (solved rows are proof for the pitch); a merged row's value moves with it. A source
is a held page (✅); a booked call that never happened is not evidence.
