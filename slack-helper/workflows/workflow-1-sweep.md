# Workflow 1: Sweep for New Activity

The default answer to "anything happening in Slack?"

1. `slack_search_public_and_private` with `after:YYYY-MM-DD`, `sort: "timestamp"`,
   `include_context: false`. Use the last few days unless Shaw names a window.
2. Run two more searches for what's directed at Shaw, because each finds what the other misses.
   `to:me after:YYYY-MM-DD` returns DMs, where he is the recipient. A keyword search on his
   mention token (`<@USER_ID>`, with the ID from Workspace Facts in `SKILL.md`) returns @mentions
   in channels and threads, where the recipient is the channel rather than him.
3. **Filter the noise ruthlessly.** Slack's own signal-to-noise here is terrible — joins, channel
   renames, Slackbot trial nags, and "X was added to this channel" all come back as results.
   None of it is activity. Report what a person actually said.
4. Any result with **empty `Text`** is not an empty message — it's a forwarded message, a file, or
   an attachment the connector couldn't render. Go to Workflow 2 before reporting it.
5. Read the channel around anything interesting (`slack_read_channel`) to get thread context, and
   `slack_read_thread` where a thread exists.

## What counts as waiting on Shaw

For anything directed at him (a DM, a group DM, an @mention), the test is whether he has
responded, not whether the message asks a question. The retainer promises a reply within 1 business
day, and the person on the other end can't tell "read it, nothing to add" from "never saw it". So a
status update, a thank-you, or an answer to his own question is still waiting on him until a reply
or a reaction from him follows it (`slack_get_reactions`; his emoji is his acknowledgment). Report
it as needing him, with a one-line acknowledgment as the suggested reply (content per
`client-support`). When it's unclear whether something is directed at him, treat it as if it is: a
false alarm costs him a glance, a miss breaks the promise.

A post in a client channel that doesn't mention him is different. That is informational, and only
becomes his when it has sat unanswered by anyone.

**Reporting:** multi-item sweeps use the `skimmable-summary` house format. A single item doesn't —
just say what it is. Always distinguish "needs him" from "setup noise" explicitly; the point
of the sweep is to spare Shaw from reading the noise himself.
