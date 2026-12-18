# Gmail Mechanics

Read this before the first Gmail tool call of a session (`search_threads`, `get_thread`, `create_draft`, `label_thread`, `list_drafts`). It is the "Gmail Technical Notes" section moved out of SKILL.md, so a section cited here as "above" or by name that isn't in this file ("Calendly Links and When to Use Them", Voice → Tone markers, "Shaw never pads for length") is in SKILL.md.

### Gmail accounts and the `u/` path

Shaw is signed into multiple Gmail accounts in the same browser, and each one is addressed by a `u/N` index in the URL:

- `u/1` — `shaw@aibuilder.academy` — the **business inbox**. All ABA activity.
- `u/2` — `shawhintalebi@gmail.com` — **non-ABA business inbox** (Shaw's personal-brand / `shawhintalebi.com` business, distinct from AI Builder Academy). This is where the contact form on `shawhintalebi.com` lands (Squarespace forwards submissions here, not to the ABA address).
- `u/0` — `[email]` — personal account, for family and personal friends only; never draft business mail from it.

Each Gmail connector's tool descriptions carry an account label: Work is u/1, General is u/2, Personal is u/0. Search and draft in the connector for the inbox the thread lives in: a draft made in the wrong connector lands in the wrong inbox, from the wrong address.

When pasting a Gmail link into chat or Notion, use the `u/N` of that same account, e.g. for ABA mail:

`https://mail.google.com/mail/u/1/#inbox/<threadId>`

A link with the wrong `u/N` opens the wrong account and fails to resolve the thread. This applies to thread links AND individual message links (`/<messageId>`).

### Searching Gmail for context

When you need conversation context with a specific person — an upcoming session, a stalled lead, what was last agreed in a back-and-forth — anchor the search on the relationship, not on the subject. Subject lines drift over time (Shaw might use "Tomorrow's 1:1 Session" one week and "Tomorrow's Session" the next), so a search filtered to one exact subject silently misses anything that drifted. Search by recipient pair first (`to:[email] OR from:[email]`, optionally with `newer_than:30d` to keep it tight), then read the freshest threads to find the live conversation.

**The live thread wins.** The most recent thread with the person — regardless of its subject — is where the current conversation actually lives. Reschedules, agenda updates, blockers, and BAMFAM commitments all land in whatever thread happened to be open at the time, not in a thread named after the template. When deciding which thread to reply on, pick the live conversation (subject to the emoji-reaction fallback below), not the template-named thread.

**`search_threads` returns at most 5 messages of a thread, the oldest 5, with no sign that it truncated.** So the message most likely missing is the one that decides whether a reply is needed at all: the reschedule, the acceptance, the answer to the question you asked. `THREAD_VIEW_SUMMARY`'s `messageCount` is no check either: it read 1 on threads of 3 to 10 messages (11/2/26).

**`search_threads` strips dots from email addresses**, so take any address you'll send to, bill or share with from `get_thread`.

**A long thread can overflow `get_thread`.** In `FULL_CONTENT` every message repeats the
full quoted history, so a 15-message thread came back at 167k characters and was saved to
a file. Don't page through it; pull each message's own text with jq, cutting at the
quoted-reply header:
`jq -r '.messages[] | "=== \(.date) \(.sender)\n\(.plaintextBody | split("\nOn ")[0])"' <file>`
(11/17/26).

So the trigger is behavioral, not observational: **never draft, date, or write a claim about a thread from a search result.** Call `get_thread` first, every time — `MINIMAL` format is enough for the message list, and it's one call. Counting messages in the response is not a workable check, because every thread of five or more looks the same from the outside.

The staleness cuts both ways: it hides inbound replies *and* your own sends. A search result showing no message from you today is not evidence you didn't send one, so confirm with `get_thread` before writing "not sent" into a report or a database Note.

The check is scoped by what you're about to *say about the thread*, not by what workflow you're in. Drafting workflows remember it because the draft depends on the thread; incidental findings skip it — a thread noticed while verifying something else, then flagged as "unanswered" in a closing summary, never gets the re-read. Any claim about a thread's state that reaches Shaw (a flag, a summary line, a "want me to reply?") earns the same `get_thread` check as a draft, because a wrong "unanswered" costs him the same either way.

**Exact-subject searches are a tertiary tool.** Use `subject:"..."` filters only when looking for a specific template instance — e.g., "find the most recent 'Tomorrow's 1:1 Session' I've ever sent, to anyone, so I can match its structure." Never use exact-subject filters as the primary way to surface context with a particular person.

### Filing a thread into a label

Filing is two calls, not one: `label_thread` to add the label, then one `unlabel_thread` removing both `INBOX` and `UNREAD`. There is no archive tool — archiving *is* removing the `INBOX` label, and stopping after the first call leaves a labeled thread still sitting in the inbox, which isn't what "file it" means. Clearing `UNREAD` rides in the same call because a filed thread is a handled thread, and a handled thread shouldn't show as new in its label.

**Read the label off the relationship, not off the taxonomy.** The ABA inbox's labels are a nested hierarchy (`aba/clients/<client>`, `aba/leads`, `aba/contact form`, `aba/partnerships`, `aba/expert-network`, `aba/events`, `networking/<org>`, `services/<vendor>`); General's nest under `stv/`. In either inbox, choosing from the names alone produces plausible-but-wrong picks — a calendar invite from a client contact reads as `aba/events` just as easily as `aba/clients/<client>`. Look instead at what *sibling* threads with that person or org already carry: an org Shaw works with has a filing history, and a new thread joins it rather than starting a new category. Read a sibling's labels with `get_thread` at `METADATA_ONLY`: `search_threads` came back without `labelIds` in every view (11/23/26). A sibling archived with no user label is filing history too, and the new thread gets the same treatment: archived, no label. This is the same signal the Chrome fallback (`references/chrome-thread-reading.md`) mines from `tr.zA` rows — Shaw's own filing says what a relationship *is* faster than reading any single thread in it. History lags a status change, though: once an org has a row in the Engagements ledger it's a client, so its mail goes to `aba/clients/<org>`, created if missing, even when every sibling sits in `aba/leads` ([Company], 12/15/26).

When no sibling thread exists, that's a genuinely new relationship. Surface the closest existing label and ask rather than inventing one.

Both filing calls return a bare `{}` on success, which says nothing about what actually changed — confirm with `get_thread` at `METADATA_ONLY`, which returns `labelIds` and little else. Neither `INBOX` nor `UNREAD` should remain.

### The calendar is a channel — check it before drafting anything about timing.

Shaw reschedules by sending an updated invite rather than an email, deliberately: the invite already renders the new date, time, and Meet link, so a second email announcing "moved it to Friday" is inbox noise he'd rather not send. The consequence for drafting is that **the calendar routinely runs ahead of the email thread.** A thread that reads as an unresolved scheduling negotiation may already be settled, with the settlement visible only as an event's changed start time and its attendees' response statuses.

So before drafting any reply that proposes, confirms, or references a time, read the event itself (`list_events` over the relevant window). Acceptances and declines count as answers: an attendee who accepted the moved invite has responded, even though they never wrote back. So has one whose "Accepted:" notification is sitting in the inbox looking like a see-and-file item. `list_events` defaults to the work calendar. Shaw's General (`shawhintalebi@gmail.com`) and Personal (`[email]`) calendars are connected too: pass each as `calendarId` and check all three before calling an event missing.

This composes with "The live thread wins" — the live record of a scheduling decision often isn't a thread at all.

### Reading threads the Gmail MCP can't see

Last resort only: when other evidence says a thread exists and `search_threads` in the right account's connector comes back empty, read it in Chrome per `references/chrome-thread-reading.md`.

### Drafting with `create_draft`

The Gmail MCP tool `create_draft` accepts `to`, `subject`, `body` (plain text), `htmlBody` (HTML), and `replyToMessageId`. Use `htmlBody` whenever the message has paragraphs, links, or any structure — Gmail's plain text mode auto-wraps lines at ~78 characters, inserting hard line breaks mid-sentence. In HTML, use `<div>` tags for paragraphs, `<div><br></div>` for blank lines between them, and `<ul><li>` (bullets) or `<ol><li>` (numbered) for lists — a real list tag, never markers you type by hand. Text dashes and typed `1.`/`2.` don't become a list; typed numbers dropped into separate `<div>`s (with `<div><br></div>` between them) render as loose, widely-spaced standalone lines, which is exactly what makes an enumerated ask look off.

**Write raw tags in `htmlBody`, never HTML entities.** The `htmlBody` parameter takes real markup, so the angle brackets go in as literal `<` and `>`. Escaping them (`&lt;div&gt;`) doesn't get decoded anywhere along the way — the entities survive into the message body and the recipient sees the tags as visible text. Nothing in the API response flags this: `create_draft` returns a normal success either way, and `list_drafts` doesn't return the body, so there's no way to verify the render through the connector. That makes it a silent failure Shaw catches by opening the draft. The habit that prevents it is to write markup the way you'd write it in an HTML file and never reach for an entity for a structural tag.

**Never set a font, size, or color on the `htmlBody`.** Don't wrap it in a `<div style="font-family:…;font-size:…;color:…">` or put inline `style` font rules on any element. Those overrides force the message into a non-default font (e.g. Arial) that renders visibly different from Shaw's normal sends, and he'll flag it on sight. Use only structural tags — `<div>`, `<br>`, `<ul>`/`<li>`, `<b>`, `<a href>` — and let Gmail apply the inbox's own default font. The email should *look plain even though it's sent as HTML* (see Voice → Tone markers); a font/style wrapper is exactly the visible formatting that rule forbids.

**Links.** Every URL sent through the Gmail connector comes back rewritten as `https://www.google.com/url?q=…&source=gmail&ust=…&sa=E` — applied server-side at message creation, identically for bare text, `<a href>` with the URL as anchor text, `<a href>` with different anchor text, and every domain including Google's own, in the stored draft and the delivered message alike (verified 9/20/26). There is no known fix from inside the connector: don't restructure a draft to dodge it, and don't tell Shaw one exists. The links resolve correctly, so the cost is cosmetic. Whether the recipient sees a URL or anchor text is therefore a presentation choice:
- **Anchor text** when a word carries the meaning better than the URL (e.g., "Claude desktop app", "intake form", "a call").
- **The full URL** when Shaw's pattern for that send shows it in full (a Google Form). Keep it inside `htmlBody` either way — a plain-text-only body is the one case that makes the wrapper worse, since with no HTML part the redirect URL becomes the visible text.
- **A link the recipient will pass along is shown in full.** When the point of the link is for them to share it (a booking link for their group, a homepage to forward), write the URL itself, or the bare domain for a homepage, as the visible text. Anchor text doesn't survive being copied into a text or a group message. Based on real sends ([Person], [Person], 11/20/26).
- **Inline the link, don't pedestal it.** In a short informational share, fold the link into the sentence with plain anchor text ("in this article", "this doc") rather than setting the doc title on its own line — and merge what the link covers into that same sentence instead of a separate trailing "here's what's in it" line. One inline-linked sentence carries the whole share; a titled link line plus a description line reads as two ideas where Shaw sends one. (Composes with "Shaw never pads for length.")
- **Sharing one of Shaw's skills** — take the link from the Gives database (`gives` skill), not from memory or a Drive folder. The publicly installable plugin skills (skill-helper, skill-updater, cost-optimizer) link to the aba-plugins dist (G05, `https://github.com/ShawhinT/aba-plugins/blob/main/dist/<skill-name>.skill`). Every other skill links to its own folder in the non-coding-skills repo (`https://github.com/ShawhinT/non-coding-skills/tree/main/<skill-name>`); G02 is the record for all of them, so a send is logged there rather than as a new give. The repos are the canonical, always-current copies; a Drive pointer goes stale and makes the recipient hunt. The exception is a client-specific skill shipped inside the client's shared Drive folder: there the Drive folder *is* the canonical copy, so link the skill's folder (based on a real send: normalize-pto / [Company], 10/6/26).

**Attachments.** When the body says something is attached, the draft carries it. `create_draft` takes a local
file by reference (see its tool description), so the file never passes through the call and size is no reason to
skip it. A body promising an attachment that isn't there is the failure this guards against. Only if the tool
refuses the file, tell Shaw in the summary which file to drag in before sending.

**Threading.** To attach the draft to an existing thread (most follow-ups, all CRM nudges), pass `replyToMessageId` set to the most recent message ID in that thread — find it via `get_thread`. Omit `replyToMessageId` to start a fresh thread. The reply subject should be the original subject prefixed with `Re:` (e.g., `Re: [Person] / Shaw - Check-in`). Pick the thread per "The live thread wins" above — don't reply on a stale template-named thread when the actual conversation has moved elsewhere. Meeting follow-ups are the exception and open a fresh thread — see `references/call-follow-ups.md` → "Threading and batch" for the rule and the subject lines.

"The live thread wins" is about continuing the same conversation with the same people. A new topic, or a narrower audience than the thread had, opens a fresh thread with its own subject: a reply under the old subject inherits a context the new message doesn't share, and a 1:1 note threaded under a group email reads as part of the group's business. Based on a real send ([Person], 11/17/26), where an offer to review his leadership presentation left the group "Workshop resources" thread for a fresh one.

**Verify drafts with `list_drafts` after creating.** `create_draft` returns `{id, messageId, threadId}`, and the `id` has matched the draft's real ID in recent use (verified across 6 drafts, 8/21/26) — the `id` is the handle `delete_draft` needs for cleanup. What the response can't prove is persistence: a returned ID looks the same whether or not the draft actually saved, and silent failures have happened. So after drafting, call `list_drafts`, match on recipient, and confirm the draft exists before reporting it or linking `#drafts/<id>`.

**A threaded draft is effectively immutable — recreate rather than update.** `update_draft` has no `replyToMessageId` parameter, so editing a reply strips its threading: the draft detaches into a brand-new thread and the original stays behind as a duplicate. Nothing in the response signals this. When a threaded draft needs different wording, read the draft's current body first with `get_draft` (Shaw edits drafts in place, and a copy recreated from what you originally wrote discards his changes), create a fresh one with `replyToMessageId` that carries his edits plus the new change, then remove the stale copy yourself with `delete_draft` on its `id` from `list_drafts`. `trash_message` on a draft's messageId can come back "caller does not have permission" (11/7/26); `delete_draft` is the call that works. `update_draft` is safe only on drafts that were never threaded to begin with. Before recreating, re-read the thread with `get_thread` as well: a draft can sit for hours, and a reply that landed in the meantime changes both what the email should say and which message it replies to (the newest one). Based on a real miss ([Person], 12/17/26): he replied asking about group training 20 minutes before the draft was rebuilt, and the rebuild answered the older message.

**A draft's ID doesn't survive Shaw editing it in Gmail.** His edit can save the draft under a new ID, so `get_draft` on the ID you created comes back "could not be found". Re-find it with `list_drafts` by recipient before concluding it was sent or deleted, and carry his edits into any recreated copy (12/17/26).

Before trashing any draft, check whose it is. `list_drafts` returns everything in the account,
including drafts Shaw is composing himself, and one he's mid-edit on looks identical in metadata
to a stale copy of yours. The tells are the body and the timestamp: text that diverges from what
you wrote, or a `date` newer than your own `create_draft` call, means it's his working copy.
Leave it and say so — the stakes are higher now that cleanup is a direct `delete_draft` call.

**List spacing.** When a `<ul>` follows a line of text, attach it directly — no `<div><br></div>` between the text and the opening `<ul>`, and none between the closing `</ul>` and the next line. HTML `<ul>` already renders with its own top/bottom margin; adding blank-line divs doubles the gap. This is also why a short list of questions or asks goes inside one `<ul>`/`<ol>` with its `<li>`s back-to-back — not hand-numbered `<div>`s separated by `<div><br></div>`, which is the loose, spaced-out look that reads as off.

**Line spacing mirrors the source.** Lines that sit on consecutive lines in the source template, with no blank line between them, stay in back-to-back `<div>`s. A two-line couplet like `If it rings true, just reply "yes, go ahead".` / `If not, happy to tweak :)` is one unit, not two paragraphs. Reserve `<div><br></div>` for where the template actually has a blank line; inserting one between paired lines visually loads the email and Shaw flags it. A blank line next to a list is the exception. Plain-text templates put one above and below a bulleted list because that's the only way plain text can separate a list from surrounding prose. HTML doesn't need it: `<ul>` carries its own top and bottom margin, so reproducing the template's blank line stacks two gaps. When the neighboring block is a list, the List spacing rule wins and the blank line doesn't transfer.

**Inline quotes (testimonials, pull-quotes).** Render the quote as `<i>...</i>`, with the attribution on the next line via a single `<br>`, also italic. Don't use `<blockquote>`: Gmail renders it inconsistently (stray indent bar, broken spacing) and Shaw flags it on sight. The connector can't produce the clean gray-bar blockquote, so he adds that by hand if he wants it. (The reviews-referrals skill's polish-framework points here for the testimonial case.)

**Plain text `*word*` means bold, not italic.** When reading sent emails via the Gmail API, the plain text body renders bold text as `*word*`. When reproducing this formatting in HTML drafts, use `<b>` tags, not `<i>`.

### Gmail emoji reactions break thread replies

When Shaw reacts to an email with an emoji, Gmail creates a new message in the thread. Replying after a reaction (via `replyToMessageId`) breaks the rendering. When the last message in a thread is a reaction, create a fresh thread with a descriptive subject line instead of replying to the existing one. This rule overrides "the live thread wins" — if the live thread ends in a reaction, fall back to a fresh thread.

Note this is a *rendering* problem, not a visibility one. A reaction doesn't hide anything from `get_thread`, and it isn't why messages go missing from a search result — that's the 5-message cap above. Diagnosing a missing message as "the emoji broke the thread" points at the wrong fix.

### Calendly notification threads

Discovery-call confirmations reply *inside* the Calendly notification thread so the booking context carries. The gotcha: set `to:` to the **invitee's email pulled from the notification body**, never `notifications@calendly.com` — that address is a no-reply relay and the lead never sees the message. Exception: if the lead came in through the contact form or a sales thread, reply there instead so the relationship context carries.

### Squarespace contact-form threads

The `shawhintalebi.com` contact form forwards to `u/2` from `[email]`, with the actual sender's name and email in the body. Reply on that thread so everything stays threaded under `Form Submission - Contact Page`; composing a new email instead loses the thread and breaks future CRM cross-referencing.

**Reply mechanics.** Draft with the General connector's `create_draft`: `replyToMessageId` on the Squarespace message, `to:` the submitter's real address from the body (the `From:` is Squarespace's relay), and **CC `shaw@aibuilder.academy`**. This keeps the thread clean in the `shawhintalebi` (non-ABA) inbox while ensuring the ABA business inbox has a copy. Do NOT create a standalone draft in the business inbox — that loses the thread and the CC link.

**The ABA cc is scoped to contact-form business, not to the u/2 inbox.** It exists so an inquiry ABA will actually work belongs to ABA's records. A reply whose whole job is to route the inquiry *away* — a brand-deal hand-off to [Contact] (`references/brand-deal-declines.md`) — produces nothing for ABA to file, and the extra cc puts a second Shaw address on a thread he's exiting. On those, [Contact] is the only cc. Ask what the reply does with the inquiry, not which inbox it's sitting in.

**Calendly link selection.** See "Calendly Links and When to Use Them" above for which kind of call fits and where the link comes from.
