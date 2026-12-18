---
name: "gives"
description: "Manage Shaw's Gives database, the library of free resources (videos, skills, guides, tips, event links) he sends clients and prospects so follow-ups lead with value instead of an ask (2:1 give:ask). Use whenever Shaw asks what to send someone, wants a give for a follow-up or nudge, says he sent or shared a resource, or wants to add, update, or sync gives: \"what can I send X\", \"find a give for X\", \"log that I sent X the cheatsheet\", \"add this to gives\", \"sync gives\", \"who have I sent this to\". Also load whenever crm is drafting a follow-up, check-in, or re-engagement, so the touch can carry a give. Not for writing the email itself (email-helper) or for client deliverables built for one company."
---

# Gives

A give is a reusable resource Shaw sends with nothing asked back. The Gives database exists so
follow-ups stop being pure asks: Shaw holds a 2:1 give:ask ratio as a principle, not a count.
Gives are free, generic, and reusable. Most are a fixed asset with a link. A few are a reusable move
with no fixed asset (G08 Upcoming event, G12 Wins from a similar company): the record holds when to
use it and how to build it, and its Context carries a **How** line instead of a Link. Not gives:
proposals, scorecards, or anything built for one client; sales collateral sent as a pitch (one-pagers,
a case study attached to sell, workshop recordings sent to show his teaching); invoices, Calendly
links, testimonial forms. Wins from a company like the reader's, offered to help them make their own
case, are a give (G12).

## The database

🎁 **Gives** under ABA (Master), Resources section.
Data source: `collection://[page-id]` · Database: `[database-id]`.
Fetch the data source for the live schema and Type options; its description restates the conventions.

- **Title** is `G## - Name` (G01, G02…), Engagements-style. The ID lives in the title because Notion's
  unique-ID property can't render G01. Take the next number by querying titles, never by guessing.
- **Avatar** mirrors convo-mining's Founder/CEO / Leader / IC ladder: who the give suits.
- **Last Send** is the date of the most recent send; move it with every logged send.

Page body, terse per notion-helper:

```
## Context
- **For:** who it suits, one line
- **Send when:** the trigger
- (optional) **File:** / **Other versions sent:** / **Paste into Claude Code:** when the give isn't a link

---
## Sends
- Name / Company (M/D) — [thread](https://mail.google.com/mail/u/1/#inbox/<threadId>)
```

Sends stay chronological. A lead-magnet batch (newsletter readers replying for a freebie) collapses
to one line with a count and a link to the ABN page. Family is never logged. Non-email sends
(Slack DM, text) get a line with the channel named instead of a thread link.

A give's URL variants and attachment filenames live on its own page (`Other versions sent`, `File`).
Those are what a sync matches on, so add a variant there the first time it shows up.

## Workflows

### 1. Pick a give for a person

Read what the person is dealing with (CRM page Context and Notes, the last call page, their Pain
Points rows) and match it against each give's For, Send when, and Avatar. Exclude what they already
have: their CRM Notes carry `Shared G## (M/D)` lines, and each give's Sends list names recipients.
Return one or two options, each with a one-line reason tied to their situation. If nothing fits,
say so; a stretched give reads as filler.

A give can ride in a check-in, a closer, or a nudge. Whether a given nudge should carry one is a
judgment call Shaw is still working out, so offer it rather than forcing it. Voice and placement
belong to email-helper.

### 2. Log a send

Only after the email actually went out: drafts aren't touchpoints. For a give with no fixed asset, the offer is
the send: log it when the email carrying the offer goes out. Confirm the send with
`get_thread`, then in one pass:

- append the Sends line and move Last Send on the give
- append `Shared G## (M/D)` to the person's CRM Notes (crm allows this line in both tables)

### 3. Add a give

Search the database for the asset first (title, Link, Other versions). Then create it with the next
G## number, Type, Link, Avatar, and a Context section. Inferring Type and Avatar from who it has
been sent to is fine; name the inference in the reply. A give that doesn't fit any Type option gets
a new option rather than a forced one.

### 4. Sync

Sweep work sent mail (`mcp__Gmail__`, u/1) since the newest Last Send for sends of known gives and
log them, then list new candidate resources for Shaw to approve before adding. Gmail search
under-reports in two ways that look like success:

- A URL behind anchor text is often invisible to search, exact-phrase queries included. Open
  follow-up threads (Call / Session / Check-in Follow-up) with `get_thread` and read the links.
- `filename:` search on attachments is reliable; use it for file-based gives.

Report counts as lower bounds and say which threads went unopened. Never log a send from a search
snippet.
