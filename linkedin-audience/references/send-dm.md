# DMs: templates, drafting, sending

Shaw sends; Claude drafts. A draft is typed into the LinkedIn thread and left there. Press Send only on Shaw's explicit OK for that message, and read the text back after.

## Templates

Use the person's first name as they present it, no credentials.

The opener answers the question the connection leaves open, and that depends on how they arrived. If they reached out, Shaw asks why; if he reached out after they'd been following his posts, he asks how they found him; if he reached out cold, he asks about them; if he's met them, he picks up from where they met.

- **They sent the request:** "Thanks for reaching out {Name}! Curious, what made you want to connect?"
- **Shaw sent it after they'd engaged** (followed, viewed, reacted): "Thanks for connecting {Name}! Curious, how did you come across my stuff?"
- **Shaw sent it cold:** "Thanks for connecting {Name}! What are you up to these days?"
- **Came to a workshop, class or office hour:** "Thanks for connecting and making it to the {class / workshop} {Name}! What are you up to these days?" Shaw also uses "How have things gone with Claude since?" as the question, and the short form "Thanks for coming out {Name}! What are you up to these days?" A note of support fits when Shaw knows their situation, e.g. "Let me know if there's ever anything I can do to support you or your freelance journey."
- **Met in person:** two lines, blank line between:
  "Great meeting you at {event} {when}!"
  "Let me know if there's ever any way I can support you or your ventures :)"
  Shaw supplies the event and when; ask if they aren't known.

Who sent the request comes from the sweep's look-back (SKILL.md step 0): Shaw sent it if they were in last week's `sent` list or on last week's Connect tab; otherwise they reached out, since Shaw sends requests only from the sweep.

A canned opener goes only into an empty thread. Anyone with history gets a written reply, drafted for Shaw to review.

## Replies

Shaw declines pitches gently and leaves the door open; he never turns a decline into his own pitch.

- **Pitch from a connection:** "Hi {Name}, thanks for connecting! While I don't have a need for this right now, happy to stay in touch :)" When the thread already has history, drop the greeting and send just the second half.
- **Role or recruiting pitch** (they think he'd fit a job): "Hey {Name}, thanks for thinking of me! While I'm not looking for a new role right now, happy to be connected :)" The service decline reads wrong here.
- **Late reply** (their message is more than about a week old): open with "Sorry for the slow reply, catching up on DMs 😅", then the reply.
- **A real conversation:** answer from what is known about Shaw's work (training and adoption, then showing people how to build skills around their work). Don't put claims about his experience in his mouth: a drafted answer that invented Claude builds he hadn't done got rewritten whole. If the answer needs his view or something only he has seen (an image, an article they want feedback on), leave it to him and say why.

Ads get no reply and stay off the board: LinkedIn sponsored messages, and messages from people who are neither connections nor sent a request (SKILL.md step 4).

## Drafting mechanics

Draft in Claude in Chrome, where Shaw sends from; fall back to the built-in browser only when Chrome isn't reachable. A draft lives only in its open tab: navigating that tab or closing it discards the text, so every draft needs its own tab until Shaw sends it.

- Open `https://www.linkedin.com/messaging/thread/new/?recipient=<ACoAA… urn>`. It loads any existing history: `.msg-s-event-listitem` count 0 means no prior DMs. The recipient pill (`[aria-label^="Remove "]`) confirms who it's for. If LinkedIn redirects to Sales Navigator InMail, they aren't 1st-degree yet (often a request still pending).
- Insert text with a synthetic paste on the editor, not typing:
  focus `.msg-form__contenteditable`, collapse the selection into its first `<p>`, then dispatch `new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true})` with `dt.setData('text/plain', text)`. `\n\n` in the text becomes a blank line.
  Typing, `form_input` and `execCommand` put text in the box without LinkedIn registering it (Send stays disabled), especially while the browser pane is hidden. Check that Send is enabled afterwards.
- To replace a draft, reload the thread URL first. Pasting over existing text leaves fragments of the old draft.
- The built-in browser caps at about 9 tabs. Open the threads one at a time a couple of seconds apart: a dozen loaded at once draws a 429 page, and that tab needs a reload after a minute's wait. Wait for the recipient pill and editor to render before pasting; a background tab can report the page loaded before either exists.

## What Shaw actually sent

After Shaw sends, read the thread back (messenger GraphQL, see `scripts/dm-inbox.js`) and compare it with the draft. His edits are the template's next version: propose updating this file when the same edit shows up twice.
