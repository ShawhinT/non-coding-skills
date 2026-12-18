---
name: "slide-helper"
description: Shaw's preferences for building and revising slide decks in the Slides artifact type — look, content, numbers, polish, and the editor's mechanics. Use whenever Shaw asks to make a deck, presentation, or slides ("make a deck for X", "turn this outline into slides", "add a slide on Y"), revises one ("fix slide 4", "make this look like the example"), or leaves comments on a deck artifact. Pairs with aba-brand-system for tokens and voice.
---

# Slide Helper

How Shaw likes decks built. The Slides type's own instructions govern file format and publishing; the ABA design system and `aba-brand-system` govern colors, fonts and voice. This skill covers what sits between: layout, content, numbers and polish.

## Look

Shaw's decks come in two registers. **Executive decks** (wrap-ups, results, proposals) use the house look below. **Training decks** (workshops, team trainings) are white and simple: emoji-and-logo diagrams, one idea per slide, see `references/training-slide.html`. App logos live in `ShawhinT/claude-code-config` → `skills/keynote/assets/logos/`. Both use the ABA fonts and colors.

Build in the Slides artifact type with the **AI Builder Academy Design System** installed (Artifact `list` with type "Design System" finds it). Load `aba-brand-system` for voice and the light-surface palette.

- **Cover:** dark (`#010413`), the ABA wide wordmark top left (copy `assets/aba-logo-dark/logo-wide.png`, the white-text version, from the design system with `from_url` + `asset_ids`; its id is in `project/api/assets/aba-logo-dark.md`), title, one-line subtitle, "Presented by: Shaw Talebi" low on the slide. See `references/cover.html`.
- **Content slides:** light (`#FCFCFA`); title top left with a one-line subtitle directly under it; content in outlined cards (4px ink border, 16px radius); at most one takeaway line in the design system's `highlight` style. See `references/content-slide.html`.
- **Footer:** page number bottom right, source or method bottom left, `aibuilder.academy` centered — all small and gray. A figure that needs a source gets a numbered superscript (¹, ², numbered across the deck; the slide format has no `<sup>`, so use the characters) with the matching note bottom left.

When Shaw shares an example deck, match its positioning and proportions, not just its colors.

## Content

One idea per slide, and fewer slides beat more: a deck is talked through, so the slide carries the headline. Leave presenter notes empty unless Shaw asks; details worth knowing go in the reply. Prefer showing over listing — a chart, timeline, number cards, or a numbered list beat bullets. Small colored badges or icons (from the brand icon set) tag categories so a card scans at a glance.

Shaw presents click by click: below the title a slide starts empty, and each unit he'd talk to (a header, its graphic, one step of an exchange, a card, a row) appears on its own click, a chart whole, a takeaway last. An overview slide that only lists what's coming appears all at once. Builds only attach to pinned elements, so place each unit that will appear on its own click as its own `position:absolute` element with `data-build-in` from the start; a flex or grid container of cards has to be rebuilt before it can build.

## Numbers

Every figure on a slide should survive "what is this based on?" — that question is the first thing a client asks.

- The basis is visible: unit and period (`/yr`, `~96 hrs/qtr`), denominator (`per person`, `avg per seat`), and a footnote when a metric is normalized.
- One statistic across the deck. Mixing averages and medians makes slides contradict each other; pick one (usually the average) and mention the other in the reply if it tells a different story.
- Count from the source itself (form responses, the database) rather than a figure quoted in notes, or estimated, when the source can be counted, and give two significant figures (3.2x, not "about 3x").
- When a value has to be estimated, build it from what can be observed rather than leaving it blank: time per unit from the steps the person described, volume from evidence such as a backlog, headcount or a one-off burst. The footer gives both factors, and the reply tells Shaw which input to confirm and with whom.
- A win card's headline is its estimated value ($/yr), from per-person rates and hours on the engagement's Opportunities pages (Value line). Value claimed as a win comes out of the matching opportunity, which is then labeled remaining, so no hours count twice.
- Directional color: green for increases, red for declines, ink for flat.
- Before restating a number from earlier in a session, check it uses the same data window the slide now uses.

## Polish

Shaw reviews visually and notices alignment. Center content vertically between subtitle and footer, line up matching elements across cards (labels, values, badges at the same height), center numerals in their rows, and keep everything on the canvas — nothing clipped, nothing overflowing. Render the slide in the real viewer (artifact-emulator) and look at it after layout changes; a plain local render skips the deck's own CSS and can hide overlaps.

## Editor mechanics

- **Shaw edits live.** Re-read a slide immediately before changing it and edit what's there; a publish on a stale copy is refused or overwrites his work.
- **Build visuals from pieces Shaw can edit and build separately:** emojis as text, logos as images, arrows as connectors. A diagram flattened into one image can't be tweaked or revealed click by click.
- **Pinned elements go after flow content** in a slide's markup. Flow content paints as one layer at the first flow child, so a pinned label listed before it sits underneath and can't be clicked or edited.
- **SVG renders as an image clipped to its viewBox.** Keep every label inside it (widen the viewBox rather than relying on overflow).
- **Comments on the deck** are answered in their thread with what changed; keep the session reply to one line.
- Research that needs Gmail, Drive or transcripts goes to subagents, so the deck session's context stays on the deck.
