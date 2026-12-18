# Scheduling YT Community Posts

Repurpose mode ends with a staged 🔴 SFC page; this file is the execution layer that ships
it. Use it when Shaw says to schedule (or post) a YT Community page — it covers pulling the
copy off the page, prepping media, and driving the YouTube composer via the Claude in Chrome
tools — Chrome, not the desktop app's built-in browser (Shaw's call). Distilled from real runs, including one Shaw demonstrated by hand — the details below
exist because the obvious routes failed.

## Inputs

- **Every queued page, not just this session's.** A 🔴 page is staged, not scheduled — Shaw
  stages pages himself and expects them to ship. So a scheduling pass starts by listing the
  future-dated SFC rows whose `Channel` is YT Community and comparing them against YouTube's
  Scheduled tab; every 🔴 page with no matching entry gets scheduled in the same pass, at its
  own `Date` and `Time`. A page whose note calls for a video goes as far as the hand-off
  below. Report which queued pages you found and scheduled alongside the ones you staged.
- **The SFC page.** The post copy is everything below the `---` divider (older pages: a
  fenced code block) — use it verbatim. Pinned blockquote notes above it (📷 media, ⚠️ stale/mismatched copy) are production
  instructions, not content. When a note says the page is the same post as a LinkedIn page,
  that page's copy is what ships — sync this page to it if they've drifted, then type.
- **Date** comes from the page's `Date` property; **time** from Shaw (his standing pattern
  so far: 10:00 AM CT). Scheduling is publishing — if he hasn't named the date/time
  exactly, confirm before the final click.

## Prep the text

- Keep proven copy **verbatim** — it won on its wording. The edits that are safe to make
  without asking are the ones the page notes call for, plus one standing rule: drop any
  "My channel: <link>" plug and any closing "♻️ repost this" line (the audience is already on
  the channel, and YouTube has no reposts).
- **Swap lnkd.in shortlinks for direct URLs.** The source post's own SFC page usually already
  holds them (the Luma or YouTube link it was written with), so look there first. Otherwise
  resolve them by navigating to them — LinkedIn's interstitial ("this
  link will take you to a page that's not on LinkedIn") prints the destination URL.
- **Links to Shaw's own videos.** When a post is saved, YouTube turns the first YouTube URL
  in the text into a video card. The composer never previews it and offers no dismiss, so it
  first appears in the Scheduled tab. For a post that points at one video, attach that video
  instead of pasting the URL: a native attachment renders the real thumbnail, title, and view
  count. Adjust the closing line to point at the card ("You can watch the full session here
  👇") and skip any image — the card is the visual. The attach itself is Shaw's step (see
  Media). For a post that lists several links (a resource list), the auto-card picks the
  first link and reads as an attachment Shaw didn't choose. Schedule it with the URL lines
  left out, then **Edit** the scheduled post and type each URL back on its own line: an edit
  keeps the links and doesn't generate a card. Reload the Scheduled tab to confirm both, and
  run the equality check below on the edited text.
- **Verify what landed in the composer.** After typing, read the composer back
  (`#contenteditable-root`), normalize `\n\n\n` to `\n\n`, and compare it to the page's copy
  for equality, reporting the first differing index. Typing is as silent about dropped
  characters as a truncated slice is, and a screenshot confirms the text is *there*, not that
  it is identical.
- Notes may *suggest* reframing for the YT audience; surface those as options rather than
  silently rewriting a proven post.

## Media

**Images must be square.** YT Community shows a single image as a square and center-crops anything else, so a wide graphic loses its edges. Square it before upload — pad a wide graphic onto its own background color rather than cropping, which would cut content; pad a photo onto a blurred copy of itself, which also saves a portrait shot from losing its top and bottom. A scheduled post's image can't be swapped later (Edit allows only text and time), so a wrong image means delete and reschedule.

**Video: hand off one step.** The composer's Video picker is a cross-origin Google Picker
iframe; browser-automation clicks, typing, and scrolling don't reach it (keystrokes fall
through to the page, where `/` opens YouTube's search). So prep everything else — copy typed
and verified, date and time set in the schedule panel — then ask Shaw to click **Video** →
pick the named video → **Schedule**, and verify the Scheduled tab once he confirms.

**Image Shaw supplies as a file** (e.g. in a connected folder): stage it into the session and
call `file_upload` with a session path — the staged path, or a file you wrote under
`/mnt/user-data/outputs/` (the device path is rejected) — on the composer's image input — the one inside
`ytd-backstage-multi-image-select-renderer`, not the masthead's search-by-image input. This
uploads the original at full quality. The first upload can open a preview-crop editor:
keep the image with **Save Preview**, since its Cancel removes the image. After an upload
the Post button can stay disabled until the text gets an input event; type and delete a
character to wake it.

**Several images go in one file at a time.** Handing the dropzone input several files at once
shows every thumbnail but registers only the last upload, and YouTube then rejects the whole
post. Upload the first file to the dropzone input, then each further one to the single-file
input inside the add-image tile (`#add-image-button-container`), waiting for its thumbnail
before the next. The two behave differently: a file sent to the dropzone input *replaces* the
selected image, and only the add-tile input appends — so a misdirected upload silently swaps a
photo instead of adding one. Both inputs can be re-created after an upload, so `find` again each
time (the dropzone input lists first, the add-tile input second) and confirm the thumbnail count
went up by one before the next upload.
Wait until Post is no longer greyed out before opening the schedule menu: grey means an
upload is still in flight.

**Image from the source post: pull it from LinkedIn in the built-in browser.** In a
built-in browser tab on linkedin.com, call the feed API (`linkedin-post-analytics`) and read
each image's widest artifact under `content.imageComponent` (`rootUrl` +
`fileIdentifyingUrlPathSegment`). Fetch it in the page, base64 it into a `window` variable, then
return that variable from `javascript_tool`. A large result is saved to a file rather than shown
inline; decode it in the session and compare its byte length with the in-page `blob.size` before
using it. Then square it and upload it as a supplied file. This needs no folder access. It runs
in the built-in browser because Claude in Chrome's content filter blocks image URLs and base64
in tool output. A Notion attachment is not a working route from a cloud session:
`notion-get-file-download-urls` returns a link that only opens in a browser signed in to Notion,
and curl gets an error back. LinkedIn serves the original at full size for photos; graphics may
come back downscaled (755px here). If sharpness matters for a graphic, ask Shaw for the original
file.

## Compose

Go straight to **`youtube.com/@ShawhinTalebi/posts`** — the composer ("Post an update to
your fans") is at the top. (`youtube.com/post_dashboard` 404s; studio.youtube.com is a
detour.) Click the placeholder text, then type the copy, attach media, and screenshot to
confirm everything looks right.

**Confirm focus before every type call, in the composer and in each poll field.** Read
`document.activeElement` and check it is the field you mean (`#contenteditable-root` for the
post text, an `input` with placeholder "Add option" for a poll option) — and make the check
throw, so a batched sequence stops instead of typing anyway. Keystrokes sent with focus
elsewhere don't vanish: they run as YouTube's keyboard shortcuts, which can navigate off
the page and discard the draft. The page also hydrates slowly, so a first click on the
placeholder can land before the composer is live; wait and click again rather than typing.

To clear or replace the composer's text, select it through the DOM (a `Range` over
`#contenteditable-root`, then Delete), not a select-all shortcut: Shaw's Chrome is on macOS,
where `ctrl+a` selects nothing and the Delete that follows removes a character or two without
error. Read the length back before typing.

A poll re-run uses **Text poll**, which has no question field: the poll's question goes as
the last line of the post text, and each option goes in its own field. Click each field by
coordinate from a fresh screenshot — a click by `find` ref does not reliably focus these
inputs — and run the focus check above before typing into it.

## Schedule

1. Dropdown arrow next to **Post** → **Schedule post**.
2. **Timezone:** set it, don't trust it. The dropdown defaults to the browser's zone, which
   has differed between runs, so a 10:00 AM entry can land at the wrong hour. Open the
   third picker and click the `Chicago (GMT-6)` option through the DOM (same method as the
   time list in step 4, index 2). The Scheduled tab displays the browser's local time, so
   read the entry against that zone (`Intl.DateTimeFormat().resolvedOptions().timeZone`)
   before calling it a miss.
3. **Date:** click the field, click the day in the calendar — then verify the field text shows the intended date before moving on. A click that lands a hair off selects the neighboring day (has happened in a real run: aimed 19, got 18).
4. **Time:** the option list is a Polymer overlay whose 96 options are ordinary light-DOM
   elements that ignore synthetic mouse input — typing sets nothing, a drag near the list
   dismisses it, and a click on a visible option (by coordinate or accessibility ref)
   closes the list without selecting. Drive it through the DOM instead. Click the field to
   open the list, then with `javascript_tool`:
   ```js
   const mb = [...document.querySelector('ytd-date-time-picker-renderer')
     .querySelectorAll('tp-yt-paper-menu-button')][1];   // 0=date, 1=time, 2=timezone
   const opts = [...mb.querySelector('[role=listbox]').querySelectorAll('[role=option]')];
   const norm = s => s.replace(/\s+/g, ' ').trim();
   opts.find(o => norm(o.textContent) === '10:00 AM').click();   // 15-min steps from 12:00 AM
   ```
   The field updates and the list closes on its own; screenshot to confirm it stuck.
   Rendered text is never the text you typed or read — collapse every whitespace run before
   comparing. Option labels use a non-breaking space between the time and the meridiem, and
   `innerText` on the composer adds a newline per block, so a blank line reads back as
   `\n\n\n`. Normalize both sides and compare programmatically, not by eye.
5. Click **Schedule**, then verify in the **SCHEDULED** tab — the entry reads "Scheduled
   for <date>, <time> (local time)". Do this per post, before composing the next one. A
   rejected post fails quietly: the composer stays put with a small red "We weren't able to
   add your post" line under the media, and from a scrolled viewport it looks like it went
   through. An entry in the tab is the only confirmation; reload the page if the tab hasn't
   picked it up.

## Close the loop

Report back with the verified date/time. Flip the page's icon from 🔴 to ✅ — a scheduled
post is done as far as the SFC calendar is concerned, and the icon is how Shaw reads that at
a glance. Record the slot in the page's `Time` property, and
if what was scheduled differs from the page's `Date`, update that too — the row should match
what is live. Close the tabs you opened.
