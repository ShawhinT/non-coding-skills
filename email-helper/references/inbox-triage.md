# Inbox Triage

Sorting inbound mail when Shaw asks to triage, sweep, or clean up the inbox. Every thread lands in one of three places: junk, see-and-file, or reply needed.

Triage does the work, not just the sorting. Filing takes a thread out of sight, and whatever it still needed goes with it, so a thread is filed only once what it calls for is handled. Mail that starts a workflow gets that workflow confirmed first, even though nobody is waiting on a reply: a booking notification's call page and Setup, a form submission's intake. These usually run before the mail reaches triage, so look for the result (the ABA Calls page, the CRM row) and run the workflow only where it's missing. Steps that reach someone else (a reply, a decline, an admit) still wait on Shaw's go-ahead, and the thread stays in the inbox until they're done.

## Junk is mail nobody wrote to Shaw

The test is whether a person sat down and wrote this to him. Mass marketing, automated noise, and templated vendor blasts fail it. Arriving cold doesn't, and neither does being off-ICP: those decide what the reply says and whether a record gets created, not whether there is a reply.

Three cases that look like junk and aren't:

- **A personally written ask from a named individual.** Someone who read his profile and asked for something specific (15 minutes, an interview, an opinion) gets a short reply, even with no commercial angle. Based on a real send ([Person], 11/18/26), a cold ask to interview him for a book: `Thanks for reaching out! Happy to chat. Feel free to send the link :)`.
- **A thread Shaw has already replied on.** Once he has answered, it's a conversation, and a follow-up on it is owed a reply whatever the sender's category. Based on a real send ([Person] / [Company], 11/18/26), a staffing vendor following up after Shaw's earlier reply: he asked what areas the team specializes in.
- **A newsletter he reads.** His own filing is the tell: past issues from that sender sit under a label, not in trash, so a new one is see-and-file and joins them. Based on Leila Hormozi and Practical Founders (11/30/26).

When it's unclear whether a person wrote it, treat it as not junk.

Sponsorship pitches are the exception to that test: one from an agency rather than the brand is junk even though a person wrote it, so apply `brand-deal-declines.md` before recommending a hand-off.

In the personal (u/0) and General (u/2) inboxes, junk goes to trash, except mail worth marking as spam (mail he never signed up for, scams, phishing) or a sender worth blocking (one that keeps coming back after he's ignored it). That stays in the inbox and is named in the report, because Shaw marks and blocks those himself.

## The reply is short, and it isn't a record

These replies run two or three lines: a reaction, the answer or one question, a sign-off. Replying doesn't put the sender in the CRM; a row is earned when they come back with real interest (the `crm` skill's "A reply is not a record").

## See-and-file

Mail Shaw should know about that asks nothing of him and starts nothing: receipts, an FYI or a closer on a thread ("got it, thanks", "I'll check back after the new year"). It gets one line in the report and is filed per SKILL.md's "Filing a thread into a label".

Calendar mail and security notices go to trash instead, in every inbox, even where older ones sit archived. An invite or acceptance goes once nothing waits on Shaw's response, because the event then lives on the calendar; one still awaiting his RSVP stays in the inbox. A security notice (sign-in alert, account alert) goes once it has appeared in the report, which is how he sees it.

## The report

The report is a skimmable summary (the `skimmable-summary` format). Every thread appears with where it went: the label name, "archived, no label", "trashed", or "kept in inbox" and why. Shaw corrects filing by replying to the report, which only works if each destination is named.
