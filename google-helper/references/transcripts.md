# Meet transcripts

Quirk numbers refer to the Connector Quirks list in `finding.md`.

## Find the transcript for a call

Google Meet auto-saves a transcript as a Google Doc titled
`[Name or Company] / Shaw - [Type] - YYYY/MM/DD HH:MM TZ - Transcript`
(e.g. `[Name] / Shaw - Coffee Chat - 2026/08/06 15:29 CDT - Transcript`). This is the retrieval
primitive other skills reuse — the transcript-linking workflow in `notion-helper` →
`references/transcript-linking.md` calls it. Keep this skill's job to *finding* the file; linking
it onto a Notion page is `notion-helper`'s job.

**Search Drive-wide, not by folder.** Meet used to deposit everything in one folder; since ~2026-07-25 it creates one folder per calendar event (a recurring meeting reuses its folder), so there's no stable parent to anchor to and
a `parentId` clause returns empty rather than erroring (quirk #9). Two stable signals remain: every
transcript's title ends in `Transcript`, and `createdTime` is within seconds of the meeting ending.

Given a name and a date (the caller supplies them — e.g. from an ABA Calls / ABA Trainings page):
1. Bound the day with `createdTime`, and match the name as a word — never put the date inside
   `title contains` (quirk #8):
   `title contains 'Transcript' and title contains '[Name]' and createdTime > '2026-05-24T00:00:00Z' and createdTime < '2026-05-25T00:00:00Z'`
2. If that returns empty, drop the name and re-run with the date bounds alone. This separates
   "this person's transcript is missing" from "nothing recorded that day," which are different
   problems with different fixes — and it catches titles that don't carry the expected name.
3. Return the match(es) with `viewUrl`. If more than one comes back for the same day, hand the
   disambiguation to the caller (it has the Calendar event's exact start time) rather than
   guessing here.

Edge cases:
- Transcripts only exist for meetings Shaw organized and held **on Meet**. Calls on Zoom or another
  platform will never appear here at all; that's a permanent absence, not a pending one.
- Unscheduled instant meetings are named by meeting code (e.g. `[meet-code]`) instead of a person,
  so a name search won't catch them — fall back to the date bounds.

## Spot no-shows

A call nobody joined still leaves a transcript with the expected title. It's exactly **1,024 bytes**,
lists Shaw as the only attendee, has no lines (or one stray word), and ends with "Meeting ended after"
about ten minutes. Real calls run 6–90 KB, so `fileSize` alone tells them apart. Never treat a stub as
evidence that a call happened.
- Sweep: search Drive-wide for `title contains 'Transcript'` with `excludeContentSnippets`. The results
  are too big to read in chat, so page through them and filter `fileSize == '1024'` in code.
- A stub isn't always a no-show. A real transcript for the same name later that day means they joined
  late or on another link. One missed slot can also leave two stubs.
- Files of 2–4 KB are short calls that broke off (for example, moved to a phone call), not no-shows.
- A brand-new transcript can show 1,024 bytes until its size catches up, so read it before calling it a
  stub.
- Cleanup means trashing in Chrome (quirk #10). Trash a meeting's folder only if it's empty, because
  recurring meetings share one.
