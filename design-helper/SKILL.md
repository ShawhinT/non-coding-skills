---
name: design-helper
description: Make and export Shaw's still graphics (newsletter images, LinkedIn visuals, post figures) on a Claude Design canvas, then deliver them as PNGs to where they're used (the ABN Notion page, Kit, a post). Use whenever Shaw asks for a graphic, visual, image or figure for a post or newsletter, wants variations or new directions on one, or says "export it", "make it a PNG", "add it to the newsletter". Pairs with aba-brand-system, which owns colors, type and voice; this skill owns the canvas workflow and the export. Not for slide decks (slide-helper), PDFs (doc-helper) or YouTube thumbnails (youtube).
---

# Design helper

aba-brand-system decides how a graphic looks. This skill covers how it gets made on the canvas and how it leaves the canvas.

## Shaw's taste

**Less is more. Show, don't tell.** The picture makes the point, and words only name what the eye can't work out on its own.

- **Color carries the meaning.** Encode the idea in fills and shades (cerulean = yes/active, grey = no). Don't spell it out in captions, callouts or legends.
- **Text budget:** one short title that states the claim ("Manager adoption predicts team adoption"), small mono labels for roles and states (CEO, EXEC / BOUGHT IN, MANAGERS, TEAMS), and at most a couple of numbers placed on the thing they describe. Cut stat sentences, sublines, legends, source lines and footers unless he asks for them.
- **Literal before clever.** A real structure filled in with real-looking density (a full org of dots) beat metaphors (dominoes, ripples, champagne towers) and sparse box diagrams.
- **Light mode** (`#FAFAF7`) is the default for newsletter and post graphics.
- When he rejects a round, don't polish it. Try different directions, then narrow down on the one he points at.

## Making it

- **One canvas per piece.** Each round of ideas goes in its own row under a `title1` note naming the round ("Light mode cascades", "Tree 2, less text"). Later rounds go below earlier ones, and nothing gets deleted unless Shaw asks.
- **Variations run in parallel.** When Shaw asks for several directions, give each one its own fork subagent. Each fork writes only its own `.dc.html` file and does not publish. Once they're all done, publish every file in one call along with `canvas.json`. If the forks publish themselves, they conflict on the canvas version.
- **Shaw edits by hand.** Before any change or export, read the artboard again and keep his edits.

## Exporting

The canvas has no export tool here, so render the artboard yourself with `scripts/render_artboard.py`. It strips the canvas runtime, swaps Google Fonts (blocked in the workspace) for npm `@fontsource` copies, and screenshots the exact frame at 2x.

1. Read the latest artboard file from the canvas (`read_file` with `paths`), not your local copy.
2. Run `python3 scripts/render_artboard.py <file.dc.html> "<Title>.png"`. It reads the frame size from `$preview`.
3. Open the PNG and look at it before sending it anywhere.

This only works for artboards whose content is literal markup. Board-wide `{{holes}}` and `<sc-for>` render from the runtime. If a board uses them, render the canvas artboard through `artifact-emulator` instead.

## Delivering

- **Newsletter:** upload the PNG to the edition's ABN page with `notion-create-file-upload`, then a `curl -F` POST using the returned headers. Place it with `<image source="file-upload://…"/>`, replacing any placeholder line. Also send the PNG to Shaw with SendUserFile, because he pastes images into Kit himself (newsletter-writer: never draft in Kit).
- **Anywhere else:** send the PNG and say where it goes. Shaw posts it himself.
