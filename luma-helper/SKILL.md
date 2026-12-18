---
name: "luma-helper"
description: "Work inside Shaw's Luma events in the browser — guest lists, registrations, waitlists, admitting or declining guests (with a message), exporting the guest CSV, and setting up or cloning an event page. Use whenever Shaw mentions Luma or one of his event pages: \"look at the waitlist\", \"who registered for X\", \"decline the rest\", \"admit them\", \"export the guests\", \"how many are going\", \"clone the Plano event\", \"fix the registration questions\". Also fires when another skill (outreach sync, campaign-retrospective, event follow-up) needs the registrant list. Not for writing the page copy (conversion-copy) or running a campaign sync (outreach) — this skill is the Luma mechanics those lean on."
---

# Luma Helper

Luma's host UI is brittle and changes often, so the mechanics live here where a UI change is a one-file fix. Other skills own what to do with the data (outreach syncs, retros, copy); this one owns getting it in and out of Luma.

## Getting to an event

Use the built-in browser — it's signed in to Luma as host. The exception is any step that attaches a file, like an image in a blast: the built-in browser can't upload files, so do that step in Claude in Chrome (also signed in as host), using its `file_upload` on the editor's hidden image input.

- Shaw's hosted events list: `luma.com/home?tab=hosting`. Each card links to the public page `luma.com/<slug>`.
- The public page, signed in as host, shows **Manage** ("You have manage access for this event"); its link carries the event id: `/event/manage/<evt-id>`.
- Every admin view hangs off `luma.com/event/manage/<evt-id>/` — `overview`, `guests`, `registration`, `blasts`, `insights`.

## Guest statuses — filter before you read

A guest is Going (`approved`), Waitlisted, Not Going (declined or cancelled), or Invited (sent an invite, never registered). The unfiltered Guests view interleaves all of them, so anything read from it mixes non-registrants into the count. Filter the view to the status the question is about with `?fs=` — `guests?fs=approved` for Going, `guests?fs=waitlist` for the waitlist — and read from there. The "At a Glance" chips (Going N / cap / Waitlist N) give the true counts to check against.

## Acting on a guest

Clicking a guest's row opens **Guest Details**: their registration answers, timeline, and — for a waitlisted or pending-approval guest — **Admit** / **Decline** with an optional custom message and a Notify Guest checkbox. That message box only sends together with Admit or Decline; there is no standalone message. Declining with a message is how a full-session registrant gets redirected to a later session; the message then appears in the guest's timeline, which is how to confirm it went.

Admit and Decline email the guest immediately, so each one waits on Shaw's go-ahead; once he has approved the pattern for a batch, work through it one guest at a time, closing the panel between guests.

**Adding someone who never registered.** Use **Invite Guests → Enter Emails → Next → Add Guests Directly**. It creates them as Going, skips registration, and works past the cap. It takes only an email, so the guest lands as "Anonymous". Name them right away with the pencil in Guest Details, checking the spelling first, because a host can set a name only once. The bulk **Update Guests** icon can't add anyone: it only changes the status of existing guests and silently ignores unknown emails.

**Checking someone in.** Check-in isn't in Guest Details or the status menu; it lives in the web scanner at `luma.com/check-in/<evt-id>` (Guests → Check In Guests → Open Web Scanner). Search the guest, open their row, and click **Check In**. It works after the event too, so it's how to record people Shaw met in the room but who weren't scanned at the door. Confirm it landed with `checked_in_at` from the admin API (`references/guest-list.md`).

## Rich-text boxes

Every rich-text box in Luma (the event description, the blast composer, the Admit/Decline message) is a Tiptap editor (`.tiptap.ProseMirror`). Set its content in one call with `el.editor.commands.setContent(html, true)` rather than typing. Typed newlines land as literal characters inside one paragraph, and markdown shortcuts convert only sometimes. Each `<p>` renders as a spaced block, so map a single line break in the source text (a sign-off like "See you soon,↵Shaw") to `<br>` inside one paragraph, and only a blank line to a new `<p>`. `setContent` replaces what's there, so a retry can't double the text. Read `innerHTML` back before saving or sending, because screenshots lag the render.

## Blasts

Blasts are written in the Advanced composer on the event's `blasts` tab. Luma doesn't save drafts, only Send or Schedule, so a drafted blast exists only in the open composer. Leave it there for Shaw to send, and tell him that navigating away discards it. Sending or scheduling emails guests, so either one waits for his go-ahead.

## Which file for which ask

| The ask | Read |
|---|---|
| Who registered / the full guest list, the admin API, the CSV export, the ABA calendar's people | `references/guest-list.md` |
| Setting up or cloning an event page, the description editor, registration questions | `references/page-setup.md` |
| Screening registrations — who to admit, spotting Max-code spam | `references/screening.md` |
