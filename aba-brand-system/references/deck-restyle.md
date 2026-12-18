# ABA — restyling an existing deck

Load this when converting an existing slide deck to ABA, such as a white-theme Keynote deck. The universal tokens in `SKILL.md` still apply. This file covers the brand mapping only. How to apply it (and what Keynote can't script, such as backgrounds and shape fills) lives in the `keynote` skill's "Restyling an existing deck" section.

## Stay on the light palette

When a restyle can't change slide backgrounds, keep the white slides and use ABA's light-surface palette, rather than leaving dark text on a half-converted deck. Dark `#010413` slides (such as the dark cover on the ABA event decks) are a manual step for Shaw.

## Font mapping

| Existing use | ABA font |
|---|---|
| Titles and headings | Manrope ExtraBold |
| Labels and box text | Manrope Bold / SemiBold |
| Body text | Libre Franklin (inline bold becomes SemiBold) |
| File trees, citations, page numbers, URLs | JetBrains Mono |

## Color mapping on a light surface

| Existing use | ABA color |
|---|---|
| Primary text | `#010413` |
| Subtitles | `#3D3F49` (softer than primary) |
| Blue text, table headers, links | Cerulean `#087CA7` |
| Primary blue shape fills | Cerulean `#087CA7` |
| Secondary blue shape fills | `#4A9DBD` (a lighter cerulean) |
| Dark or teal shape fills | `#010413` |
| Green shape fills | Forest `#519872` |
| Red callouts | Cardinal `#B80C09` |
| Green callouts | `#3B7A58` (forest darkened, because `#519872` looks washed out as text on white) |
| Neon annotations on screenshots | Lime `#8FC93A` |

`#3B7A58`, `#4A9DBD` and `#3D3F49` are values of the existing tokens, chosen for legibility on white. They aren't new hues.

## What a restyle doesn't change

A restyle changes the look, not the content. Keep the slide text and build animations as they are, and raise any ABA voice conflicts with Shaw (Title Case headings, emoji in his deck style) rather than rewriting them. Compare the slide text before and after to confirm nothing changed.
