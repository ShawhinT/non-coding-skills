# Thumbnails

The complete thumbnail strategy, visual identity, composition, and workflow.

## What thumbnails do

Thumbnails are the second half of the click. The title is the verbal hook; the thumbnail is the visual one. They have to work together, but the thumbnail shouldn't repeat the title — it should complement it by raising curiosity the title resolves (or vice versa).

Shaw's channel is shifting from "Technical Implementation" to "Strategic Authority" for a Founder/CEO audience. Thumbnails must shift with it — stop looking like tutorials, start looking like intelligence briefings.

## The strategic shift

Founders and CEOs value leverage, ROI, and market positioning. The thumbnail's visual language has to match.

| Element | Old (Technical/Builder) | New (Executive/Founder) |
|---|---|---|
| Primary hook | Functional ("How to build X") | Strategic ("Why X changes your business") |
| Visuals | Code snippets, VS Code, software UIs | Studio portraits, boardrooms, institutional logos |
| Emotional pull | Capability & learning | Authority, FOMO, & competitive edge |

## The 3-filter framework (applied to thumbnails)

Every thumbnail that ships passes all three filters in order:

1. **Would the avatar pause their scroll for this image?** Would they recognize the subject as relevant to their world?
2. **Does it capture attention with at least 2 click-driver principles stacked?**
3. **Is it specific enough to be ownable?** A generic robot brain dies. A specific Fortune 500 logo with a red downward arrow lives.

This is the visual application of the 3-filter framework. For sentence-level work on the thumbnail's hook text, the visualize / falsify / unsignable filter from `conversion-copy` still applies — same canonical home.

## Visual identity

### Color palette
Base in charcoal grey, navy, and deep slate. Accents in off-white and champagne gold for a premium "executive" feel. Use ONE saturated signal color (neon green or international orange) only for the primary hook or outlier data point — saturation everywhere = saturation nowhere.

### Lighting & aesthetic
High-contrast studio lighting with deep shadows (chiaroscuro). Prefer clean, minimalist office backgrounds or professional studio sets over abstract digital "circuit board" patterns. The aesthetic target is *Bloomberg / a16z*, not *AI hype YouTube*.

## Composition principles

### The 40% rule
The primary subject (Shaw's face or the main strategic symbol) must occupy at least 40% of the frame height. ~80% of YouTube views happen on mobile — if it's not readable at thumb-size, it doesn't exist.

### Visual hierarchy (1-2-3)
Build every thumbnail in three layers:
1. **The hook** — ONE high-contrast focal point (a "Hired" stamp, a competitor logo, a shocking data outlier).
2. **The text** — 3 words maximum. Clean, heavy sans-serif.
3. **The context** — subtle geometric grids or a professional environment in the background.

### The squint test
Squint at the design. If the core message is lost, it's too cluttered. Remove elements until only the click remains.

## Typography

- **3 words maximum.** No exceptions.
- **Never repeat the title.** The thumbnail text should *complement* the title by asking a question the title answers, or stating a claim the title qualifies.
  - Title: *"Claude Cowork Explained"* → Thumbnail: *"NO MORE INTERNS?"*
  - Title: *"Why 95% of AI Deployments Fail"* → Thumbnail: *"WHO'S LEFT?"*
- **Fonts.** Editorial, heavy sans-serif (Montserrat Black, Bebas Neue). Avoid digital/glitch or futuristic tech fonts — they signal "builder content," which actively repels the new avatar.

## Psychological hooks for thumbnails

The 19 click-drivers in `references/titles.md` apply visually too. The most relevant translations:

- **Curiosity gap** — Show a paradox the viewer needs to click to resolve. A "growth" chart that's actually a cost-reduction chart. A green arrow pointing *down*.
- **Counterintuitive subversion** — Visual contradiction. Tom Brady throwing a wobble. A CEO looking confused at a boardroom screen.
- **Specific real numbers** — One large, defensible number on the thumbnail (`$50M`, `95%`, `$2T`).
- **Stakes** — Visual symbols of consequence: red downward arrows, buildings in shadow, the word "ERASED" or "GONE."
- **Authority subversion** — Use institutional credibility: Fortune 500 logos, S&P 500 / Nasdaq tickers, clean white borders or "Intelligence Briefing" mastheads. Then break expectations with the headline.
- **Direct address** — Shaw looking directly into the camera, eye contact at portrait scale.

The institutional-credibility move (logos + index tickers + briefing-style mastheads) is the highest-leverage shift for the new avatar. It signals "high-value research" before the viewer even reads a word.

## Technical delivery

- **Resolution.** 1280x720 minimum. 1920x1080 preferred.
- **Export format.** `.png` to avoid compression artifacts on text edges. `.jpg` softens the typography enough to look amateur.
- **Contrast ratio.** Aim for 4.5:1 minimum between text and background.
- **Safe zone.** Keep all text, faces, and critical icons away from the bottom-right corner — that's where the YouTube duration timestamp lives and will obscure anything underneath.

## Thumbnail workflow

### Step 1 — Capture intent
Confirm:
- **What's the video about** in one sentence
- **The title** (if known) — thumbnail text complements it. If the title isn't decided, propose paired title + thumbnail concepts together.
- **Strongest visual asset available** — a specific company logo, chart, face, stamp/seal, screenshot of a real artifact?
- **Constraints** (face required vs. no face, on-screen number must be defensible, etc.)

If anything is unclear, ask one question.

### Step 2 — Generate 3-5 concepts
Each concept:
- Stacks 2-3 click-driver principles
- Has a different visual archetype from the others (one logo-led, one Shaw-portrait, one data-outlier, etc.)
- Passes the 3-filter framework
- Passes the squint test (one focal point, ≤3 words, readable thumb-sized)

### Step 3 — Annotate each
- **Subject** — primary image (Shaw's face / logo / chart / stamp)
- **Hook text** — the ≤3-word phrase
- **Principle stack** — which click-drivers are doing the work
- **Description** — one sentence on the visual: layout, signal color, paradox or contrast, what the eye lands on first

### Step 4 — Rank and recommend
Pick the top 1-2 to ship first. Strongest concepts usually combine institutional credibility (logos, tickers, masthead framing) with one specific defensible number or one shocking visual paradox.

## Production workflow (research → assets → rounds)

The concept step above decides *what* to say; this is how the images actually get made. It converged in ~5 rounds on a real video, so default to it when Shaw asks to design (not just brainstorm) a thumbnail.

### 1. Research with real images, ranked by outliers
Look at actual thumbnails, not titles — the visual pattern is the point. YouTube search lazy-loads images, so screenshots come back blank: pull video IDs, channel IDs, and view counts from `ytInitialData` on the results page (browser JS, ~10–15 related queries), then download `i.ytimg.com/vi/<id>/maxresdefault.jpg` (fallback `hqdefault`) and tile them into contact sheets to view. Rank by **views ÷ channel subs** (sub count is in the channel page's `"content":"X subscribers"`), not raw views — raw views mostly measure channel size. Filter tiny samples (≥10K views, ≥1K subs) and note that old videos inflate the ratio. Also pull Shaw's last ~12 thumbnails so concepts stay in-family. Save everything to a `references/` folder next to the work.

### 2. Gather Shaw's own assets first
The strongest material is usually already on disk:
- **Frames from the final video** — the real product UI (e.g., his actual cluttered calendar) beats any recreation; ffmpeg a dozen frames from `_YouTube/3-final/<slug>/`.
- **Pose library** — start from his house pose: look at his last few `_YouTube/3-final/*/thumbnail-*.png`. That's a light grey background, Shaw large on the right in a black tee, smiling into the camera or pointing at the graphic. Reaction poses (hands on head, surprised with a laptop) from `_YouTube/thumbnails/gemini-headshots/` and `gemini-gens/` are for when he asks for one. A pose that *interacts with* the graphic (pointing at it, holding the screen) consistently beats a plain headshot.
- **Real logos** — design-builder's `assets/logos/` (Claude, Google Calendar, …). Never hand-draw brand marks.

Cut poses out once, centrally (macOS Vision foreground mask — see design-builder), and check edges on a magenta background before handing them to agents.

### 3. Build in rounds with parallel agents
One sub-agent per concept, each in its own folder (`designs/roundN/<concept>/`), each loading design-builder, rendering 2–3 variants at 1280x720, and checking them at 320x180 before reporting. After every round, build one labeled side-by-side comparison image so Shaw can pick at a glance. Then iterate on what he picks: remix favorites, merge elements across concepts, and keep earlier rounds untouched so anything can be revisited.

Number every tile on a comparison sheet with one global sequence (#1–#N, left→right, top→bottom) — per-row labels like "v2" or "p1" repeat across rows, and Shaw ends up numbering them himself. When he points back to an earlier version, show the image you think he means before building on it; guessing wrong costs a whole round.

### 4. Lock layout, then explore copy
Once a layout wins, run a separate copy pass — ~10 options brainstormed, the 3 most *different* rendered (payoff / pain / numbers / pill-label). Copy only uses facts from the video; placeholders like a specific day/time get flagged, not shipped.

### 5. Finish: render it, or hand the photo pass to Shaw
Photo work is where generated thumbnails fall apart: composited or rescaled photos of Shaw read as "messed up" or soft even when the graphics are crisp, and grafting a body part from one photo onto another doesn't hold up. How the photo relates to the graphic decides the finish:
- **Simple shot of Shaw to one side** (graphic on the other half) — hand off through Canva; never composite his photo locally. Explore layouts as full renders with any cutout, but the shipped version uses his original photo inside Canva:
  1. Shaw keeps one Canva design per video, named by slug (e.g. `ai-roadmap-scorecard`, `my-ai-os`). Find a past one with the pose you need (`search-designs`, sorted newest first) and `copy-design` just that page into a new design titled with this video's slug. Some poses keep the hand as its own layer (the pointing page in `ai-roadmap-scorecard`), so the finger can sit in front of the graphic.
  2. Render the graphic without Shaw on a transparent background (design-builder `render.sh --transparent`), at 1280×720, 2x.
  3. Upload it (`create-upload-url`, then a POST of the raw bytes), delete the old text and logos, add the graphic full-page at 0,0, and send it to the back so his photo and hand sit on top. Then save.
  4. Creating and saving a new design in this workflow needs no permission. Still ask before editing one of his existing designs. Give him the link. After he edits it, export a 1280×720 PNG to `3-final/<slug>/thumbnail-a.png`.

  If the pose you need exists only inside a finished thumbnail, copy that Canva design. Don't cut it out of the exported PNG: the crop leaves a hard edge and caps how big the photo can go.
- **Photo integrated with the graphic** (UI on the laptop he's holding, a perspective-warped screen, a bubble coming out of the device) — ship the full render; that's hard to rebuild in Canva.

Finals go to `_YouTube/3-final/<slug>/thumbnail-a.png`, `-b`, `-c` as 1280x720 PNGs, matching past folders.

### What has worked visually (use-case / tutorial videos)
The Jeff Su register: light background, Shaw large, ONE big UI element, minimal words. The real interface shown dimmed so a single green payoff element (e.g., "90 min ✓ All free") pops — that one contrast carries the before→after story. A "note from Claude" chat bubble anchored to the payoff is a strong device; big real logos anchor the tools. When Shaw re-set a headline himself, he used Title Case ("Book Meetings") in a bold rather than black weight. The navy/authority treatment above still fits strategy videos — match the register to the video type.

Before/after with a number: two horizontal bars on a white card, red for before and green for after, with lengths in exact proportion (200K is two-thirds of 300K). Above them, a small lowercase label ("tokens") and the real Claude logo as a tilted app-icon tile on the card's corner. Shaw points at the gap. Keep the words to the numbers and Before/After. He dropped "LIMIT", and "Claude Code" would repeat the title. Lay out the label and the bars as separate blocks: the label pinned to the top, the bars centred in the space left, and the card only as tall as its contents.

## Output format

### Thumbnails only

```
**Topic:** <one-sentence restatement>
**Title (assumed):** <the title the thumbnail is paired with>
**Avatar:** <who's the target click>

**Thumbnail concepts:**

1. <Hook text> (≤3 words)
   - Subject: <primary image>
   - Principles: <stack>
   - Description: <1-sentence visual brief>

2. ...

**Top picks to ship first:** <1-2 concepts + brief reason>
```

### Paired (titles + thumbnails together)

```
**Topic:** <one-sentence restatement>
**Avatar:** <who's the target click>
**Outcome:** <what the viewer walks away with>

**Paired packages:**

1. **Title:** <Title>
   - Title principles: ...
   - Thumbnail hook text: <≤3 words>
   - Thumbnail subject: <primary image>
   - Thumbnail principles: ...
   - How they work together: <1 line on the title→thumbnail handoff>

2. ...

**Top pick to ship first:** <1 package + reason>
```

## Guardrails

- **Real numbers, not invented ones.** A fabricated number kills credibility on a thumbnail just as fast as in a title.
- **Avatar appropriateness.** Lean closer to Veritasium / a16z / Bloomberg aesthetic — serious, high-credibility, but still using every click-driver principle.
- **The thumbnail is not a title.** If the thumbnail text is longer than 3 words or repeats the title, it's broken. Cut.
- **One focal point.** If the squint test fails, the thumbnail is doing too much.
- **Mobile first.** ~80% of views are mobile. If it's not readable at thumb-size, it doesn't matter how good it looks at full size.
- **No jargon-as-authority.** Technical thumbnails featuring code editors or VS Code are search-bait for *builders*, not the EV-conscious CEO avatar.
- **Don't over-stack.** 2-3 principles per thumbnail is the sweet spot.

## Production note for end-screen pairing

When the video ends with a next-video CTA (see `references/script-body.md`), the thumbnail of that next video should be ready and visible at the moment the verbal CTA hits. Visual + verbal land at the same moment, or the click is lost.
