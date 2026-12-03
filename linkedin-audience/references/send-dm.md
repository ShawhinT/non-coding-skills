# DMs: templates, drafting, sending

Shaw sends; Claude drafts. A draft is typed into the LinkedIn thread and left there. Press Send only on Shaw's explicit OK for that message, and read the text back after.

## Templates

Use the person's first name as they present it, no credentials.

- **Default opener** (new connection, no thread yet): "Thanks for connecting {Name}! What are you up to these days?"
  It works whoever sent the request. LinkedIn records no direction on a connection (the connection entity carries only `createdAt`, and accept notifications don't appear in the notification feed), so don't spend calls trying to work out who reached out first.
- **Alternate opener:** "Thanks for connecting {Name}! Curious, how did you come across my stuff?"
- **Met in person:** two lines, blank line between:
  "Great meeting you at {event} {when}!"
  "Let me know if there's ever any way I can support you or {their company, or "your ventures"} :)"
  Shaw supplies the event and when; ask if they aren't known.

A canned opener goes only into an empty thread. Anyone with history gets a written reply, drafted for Shaw to review.

## Drafting mechanics

- Open `https://www.linkedin.com/messaging/thread/new/?recipient=<ACoAA… urn>`. It loads any existing history: `.msg-s-event-listitem` count 0 means no prior DMs. The recipient pill (`[aria-label^="Remove "]`) confirms who it's for. If LinkedIn redirects to Sales Navigator InMail, they aren't 1st-degree yet (often a request still pending).
- Insert text with a synthetic paste on the editor, not typing:
  focus `.msg-form__contenteditable`, collapse the selection into its first `<p>`, then dispatch `new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true})` with `dt.setData('text/plain', text)`. `\n\n` in the text becomes a blank line.
  Typing, `form_input` and `execCommand` put text in the box without LinkedIn registering it (Send stays disabled), especially while the browser pane is hidden. Check that Send is enabled afterwards.
- To replace a draft, reload the thread URL first. Pasting over existing text leaves fragments of the old draft.
- One tab per draft; the built-in browser caps at about 9 tabs.

## What Shaw actually sent

After Shaw sends, read the thread back (messenger GraphQL, see `scripts/dm-inbox.js`) and compare it with the draft. His edits are the template's next version: propose updating this file when the same edit shows up twice.
