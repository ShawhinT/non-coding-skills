# Descriptions

The YouTube description is a growth + conversion surface, not metadata. Treat it the way you treat a title: the top earns the click-through to the *next* action, and every line respects the avatar's time.

**Shaw's published descriptions are the voice source** — `description-examples.md` holds recent ones. Read them before drafting; when they disagree with anything below, they win.

**Pull the newest upload's live description before drafting, every time.** The saved examples go stale, and the first line (the CTA) is the part that changes most: a draft written from the examples on 2026-11-15 carried a workshop CTA he had already replaced on every recent video. Find the newest upload from the channel feed, then read its description:

```
# any video ID from description-examples.md gives the channel ID
curl -s -A "Mozilla/5.0" "https://www.youtube.com/watch?v=<known-video-id>" | grep -o '"channelId":"UC[^"]*"' | head -1
# newest uploads, newest first
curl -s "https://www.youtube.com/feeds/videos.xml?channel_id=<channel-id>" | grep -o '<yt:videoId>[^<]*' | head -3
# its description: parse "shortDescription" from the watch page's embedded JSON
curl -s -A "Mozilla/5.0" "https://www.youtube.com/watch?v=<newest-video-id>"
```

When the newest description differs in structure from the saved examples, add it to `description-examples.md`.

## Structure (top-down)

Draft in this order. Each block is short; the chapters carry the detail.

1. **Business CTA — first line, above the fold.** The single most valuable line of the description is the one visible before "...more". Spend it on the channel's current conversion goal, not on a synopsis. The goal and the wording change (a workshop line through October 2026, the 100 AI Terms Guide lead magnet, then a 1:1 intro call from 2026-11-15), so copy the first line of the newest upload's live description and swap in the new video's ID; don't write it from memory or from an older example. Its link ends in `/yt/<video-id>`, which attributes leads to the video, so leave `<video-id>` as an obvious marker until the upload exists.
2. **Two-sentence summary, derived from the title and the hook — not from the body.** Sentence one is the viewer's problem in the words the video itself uses (the intro usually says it outright; take it from the transcript). Sentence two restates the title's promise as an outcome — *"Here, I walk through how you can get Claude to do this for you (reliably)"* — at the same altitude as the title. The how belongs to the chapters. On a guest video, sentence one introduces the guest instead: name, role, and the one credential that makes them worth hearing (*"[Guest Name] is the Founder of [Company], the #1 [niche] tool in [market]."*). Sentence two is the "Here, we…" promise at the title's altitude. Leave out the results numbers; the title and thumbnail already carry them.
3. **Primary resource link** — only when the video is *about* a repo, doc, or download (`My Skills Repo: <url>`).
4. **References** — only for sources the video actually cites, as a plain numbered list (`References` / `[1] <url>`). Don't add background links the video never mentions. Number them in the order they come up in the video, not the order they sit in his notes, and say which placements were a spoken mention and which you inferred from the section they support. Strip tracking parameters such as `?si=…` from the links.
5. **Chapters** — timestamps with concrete names (see below).

**Deliver it as a file.** Write the final description to `~/Downloads/<video-slug>_description.txt` and give Shaw the path, along with showing it in chat. Copying from the terminal breaks the line breaks and spacing, so the file is what he actually pastes into YouTube. When he asks for revisions, update that same file.

## Principles

These came from comparing a generated draft to Shaw's final edit. Each is a *why*, not a rule.

- **Business goal before recap.** The fold is conversion real estate. A viewer who already clicked the video doesn't need a synopsis at the top — they need the next step toward becoming a customer. The summary can wait one line.
- **Compress; don't duplicate the chapters.** If a chapter is named "Demo: create-handout-doc skill", the summary doesn't also need "(turning a slide deck into a handout doc)". Redundancy reads as padding.
- **Plain and direct, one emoji.** The emoji that opens the CTA line (plus a second CTA line if there are two offers) is the only emoji. The summary is plain, confident prose — no jokes, asides, or exclamation points. A draft with "plenty of them in 🙌" and emoji section headers was rejected as off-tone; the published examples read like a sharp abstract, not a social post.
- **Real URLs, never invented titles or `[link]` placeholders.** A bare clickable URL is worth more than a polished label that's actually a guess. If you don't have the real link, ask for it or leave an obvious `<paste link>` marker — don't dress a placeholder up as finished copy.
- **Link the durable resource, not the marketing page.** Prefer the docs overview (`platform.claude.com/docs`) over an announcement/news page (`anthropic.com/news`). Docs stay useful; announcements age.
- **Concrete artifact names in chapter titles.** "Demo: create-handout-doc skill" beats "Demo: Building a Skill Live" — more searchable, more honest, sets a clearer expectation. Name the specific thing built, not the generic activity.

## Chapters

- **Chapters are the video's outline, not a topic index of the transcript** — the places a viewer would jump to rewatch or replicate. On a tutorial that's a parent chapter followed by numbered steps (`Demo: …` → `Step 1: …`). On a live build or guest session it's the phases of the work (`The Problem` → `The Current Workflow` → `Creating the Skill` → `Testing the Skill` → `Improving the Skill` → `Final Thoughts`), and results, explanations and tangents fold into the phase where they happen. In both, side tips and asides fold into the step they occur in, and a short sign-off doesn't get a chapter. Get the outline first, then find timestamps for it.
- Shaw's chapter line format is `label - X:XX` (e.g. `Intro - 0:00`): label first, then a spaced hyphen, then the timestamp. Labels stay short and slide-like (`The Promise`, `The Domino`), not sentence-length descriptions.
- When the edit opens with a "coming up" teaser, it gets its own `Coming up - 0:00` chapter and `Intro` starts where the video proper begins.
- First chapter must be `0:00` (YouTube requires it to enable chapter UI).
- Minimum ~10s apart; at least three chapters.
- Name the concrete thing covered, not the abstract activity.
- Group multi-part sections by naming, not nesting (YouTube chapters are flat): `Step 1: ...`, `Step 2: ...` reads as a sub-sequence without needing indentation.
- **Derive timestamps from the final cut itself, never from memory of the edit.** Two sources are word-accurate. When Shaw has exported the final project (`3-final/<video>/<video>_final.fcpxmld/Info.fcpxml`), map the raw recording's existing word-level transcript through its spine: each `<asset-clip>` has `offset` (timeline position) and `start` (source in-point), so a word at source time `t` inside a clip sits at `offset + (t - start)`. That needs no new transcription and re-runs in seconds when he re-cuts. Otherwise transcribe the final render (the video-editor skill's `transcribe.py`; output is `{"words": [{"word", "start", "end"}]}` in seconds). Either way, locate each section's opening phrase for the speech start. Use the newest export: timeline math from an earlier EDL or draft drifts the moment he makes one more pass in Final Cut (on agent-skills, trimming six filler words between draft and final moved every chapter 1 to 3 seconds).
- **On slide-driven talks, verify each boundary visually with ffmpeg before finalizing.** A viewer who clicks a chapter should land on that chapter's slide, not the tail of the previous one — and slides often change a few seconds before or after the spoken transition. Two tools: extract the frame at each candidate time (`ffmpeg -ss <t> -i video.mp4 -frames:v 1 -vf scale=640:-1 f.jpg`) and read it; scene-detect a window around it (`ffmpeg -ss <t-8> -t 12 -i video.mp4 -vf "select='gt(scene,0.08)',metadata=print:file=-" -an -f null -`) to find the exact slide-change moment. When the slide reveal and the speech start disagree, snap the chapter to whichever comes first. Caveat: soft fades between mostly-white slides can slip under scene detection — when a window comes back empty, fall back to eyeballing extracted frames. On talks that cut between a full-frame camera shot and slides, scene detection also fires on every camera cut, so a hit isn't proof of a slide change — read the frames to tell them apart. On screen recordings the boundary is where the screen resets to the step's starting state (a blank chat, a fresh page), which often comes a few seconds after the spoken transition. Bonus: frame checks catch render glitches (e.g. a stray slide flashing for a few frames at a cut) worth flagging to the editor.

## When in doubt

Prefer the description that:
- Puts the conversion CTA before the synopsis
- Uses a real URL over a descriptive placeholder
- Names the specific artifact over the generic activity
- Matches the published examples over sounding clever
