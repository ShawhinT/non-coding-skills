# Scheduling LinkedIn Posts

The execution layer for a ⬜ LinkedIn page: use it when Shaw says to stage, paste, or
schedule one in the LinkedIn composer. It covers pulling the copy off the page, getting it
into the composer intact, setting the slot, and closing the loop on the SFC row.

## Inputs

- **The SFC page, fetched fresh.** Shaw edits the copy right up to the moment he asks, so
  an earlier read in the same conversation is stale. Use the copy verbatim; anything on the
  page that isn't post copy (notes, pinned blockquotes) is production context, not content.
  The copy is everything below the `---` divider (older pages: a fenced code block).
  Numbered items can come back as Notion list blocks that read as all `1.` — type each
  item's real position into the composer.
- **Date** from the page's `Date` property; **time** is 7:45 AM unless Shaw names another.
  Scheduling is publishing — "paste it in" means stop with the composer filled; the
  Schedule click waits for him to say schedule.
- **A Luma link in the copy carries this post's UTM tag.** The campaign's UTM Tracker usually
  already has a row for it (matching channel and date). Use that row's Link exactly as
  written, in both the composer and the page.

## The row matches what's live

The page is the record of what ran, so the composer and the page carry the same text. If
you spot a typo while staging, fix it on the page as well as in the composer (and say so),
or leave both alone and flag it — a fix made only in the composer leaves the record wrong.

## Media is part of the post

An image, video, or document on the page ships with the post. Attaching it takes
Chrome's `file_upload`, so a post with media is composed in Claude in Chrome, not the
built-in browser, which has no way to hand a file to the page. Media embedded on the
page comes straight from Notion (`get_file_download_urls`, then download into the working
folder); otherwise stage from Downloads. Upload the local/staged path (device paths are
rejected) to the hidden file input the composer's Media panel creates — open the panel first so the input exists. Give
a post all its files in one call: a second call replaces the first set rather than adding
to it. The upload tool states its own per-call cap (3.8 MB at last run), so size the photos
to fit that total, downsizing in the uploads folder, not the outputs folder — copies written
there carry a content-credentials stamp that LinkedIn shows as a CR label on the photo.

Look at event photos before attaching them. A readable laptop screen near the camera gets a
light blur; screens further back stay sharp. Show Shaw the edited photo before it goes in.

A URL in the copy makes LinkedIn add a link-preview card, which hides the Media and Document
buttons; dismiss the card before attaching. A document's file input exists only once
**Choose file** is clicked, which opens a native picker — temporarily override
`HTMLInputElement.prototype.click` to capture the input instead, upload to it, then restore
the original. Document titles cap at 58 characters.

**Tagging people in a photo.** Decide who to tag by confirmed identity, never by face. An
attendee is confirmed by the LinkedIn profile on their Luma registration (`linkedin_handle`
from the admin API; see luma-helper's guest-list reference) or by an exact name match among
connections made around the event. Shaw tags anyone confirmed, whatever the connection
degree. Tag from the person icon in the photo editor. The search only shows people
LinkedIn's typeahead can reach, so match each result to the confirmed profile's headline,
since look-alike names are common. List anyone who doesn't come up so Shaw can add them
himself. If someone's settings block mentions, LinkedIn shows a "can't be mentioned" notice
and silently drops the chips already picked. Recheck the chips before clicking Add. The
number on the person icon afterwards confirms how many tags went on.

If you can't attach it from where you're running, the final click waits: tell Shaw the composer is staged text-only and
let him attach it or say to go without. A text-only schedule of a post that was drafted
with a visual is a different post.

## Compose

Click **Start a post** on the feed to open the composer. The **Add collaborators** button
sits nearby; collaborators aren't tags.

**Blank lines don't survive a plain-text paste.** The editor is a rich-text
(ProseMirror) field that turns every newline into a paragraph and drops the empty ones, so
copy pasted as text arrives as one unbroken wall. Paste it as HTML instead, with an
explicit empty paragraph between each block of copy. Lines the page keeps together (a
dash list) stay consecutive, with no empty paragraph between them: pass such a block as an
array in `paras`. Bold on the page is part of the
post and the editor keeps real bold, so mark it `**…**` in `paras` and the snippet turns it
into `<strong>`:

```js
const ed = document.querySelector('[contenteditable="true"]');
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const blocks = paras.map(b => [].concat(b));
const html = blocks.map(b => b.map(fmt).map(t => `<p>${t}</p>`).join('')).join('<p><br></p>');
const dt = new DataTransfer();
dt.setData('text/html', html); dt.setData('text/plain', blocks.map(b => b.join('\n')).join('\n\n').replace(/\*\*/g, ''));
ed.focus();
ed.dispatchEvent(new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true}));
```

**Verify what landed, by count and by text.** Read the editor's `<p>` elements back: N
blocks of copy should give N−1 empty paragraphs, and the non-empty ones should equal the
page's lines in order, and `ed.querySelectorAll('strong')` should list the
page's bold spans. A screenshot shows that text is there, not that the
spacing or wording is identical. Select the editor by attribute, not class — its class
names change.

**Tags.** A `-Name` or `@Name` in the copy is Shaw's placeholder for an @mention. Paste the copy
around it, then type each tag as `@` + name so the typeahead resolves it — pasted text
never becomes a mention. A mention is an uneditable island in the editor, so keyboard
navigation can leave the caret short of it: place the caret with a DOM range before each
typed segment or Enter, or the next text lands mid-paragraph. Paste also drops a leading
space, so type the short connecting text after a mention instead of pasting it. The typeahead lags a keystroke; if results look stale, delete and
retype the last character. Orgs often have duplicate or personal look-alike pages, so pick
the real one (follower count, via company search in a *separate* tab — navigating the
composer's tab discards the draft). If no page exists, leave the name as plain text and say
so. Mentions render the page's full name; update the page copy to match.

**Polls.** A Poll-tagged page holds the lead-in as copy and the question and options in a
**Poll** block. Paste the lead-in, then add the poll from the composer's **+** menu. Options
cap at 30 characters (question at 140), so check them while reading the page — an
over-length option is a wording decision for Shaw, not a trim. Duration defaults to 1 week.
A poll post schedules like any other.

## Schedule

1. Clock icon next to **Post** opens the schedule dialog.
2. **Date:** select the field's contents and type `m/d/yyyy`.
3. **Time:** type it (e.g. `7:45 AM`), then click the dialog's header to close the time
   dropdown. With the dropdown open, the Confirm click lands on one of its options and
   silently changes the time.
4. Read the "Posting at <day>, <date>, <time>" line under the fields right before confirming;
   it's the dialog's own statement of what it understood.
5. **Confirm** returns to the composer, where **Post** has become **Schedule**. Click it
   and look for the "Post scheduled" toast.

## Close the loop

Report the verified date and time. Flip the page's icon from ⬜ to ✅ — a scheduled post is
done as far as the SFC calendar is concerned — record the slot in `Time`, and update `Date`
if what was scheduled differs from the page.

Shaw sometimes edits a post in LinkedIn after it's scheduled. To resync the pages, open the
post from the schedule dialog's **Scheduled (N)** tab (⋯ → **Edit post**) and read the
editor's `<p>` elements, mentions and `strong`; the tab itself shows only a preview. Leave
with **Back → Discard changes**. Bring each page's copy to match. LinkedIn shows links as
lnkd.in shortlinks and tags as plain names, so keep the original URLs on the page and in
any re-created post.

Media can't be swapped on a scheduled post: LinkedIn rejects the new image on save ("We
encountered a problem uploading your image"). To change media after scheduling, capture the
copy as above, delete the scheduled post, and recreate it.
