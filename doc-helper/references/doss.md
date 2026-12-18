# DoSS PDF

Day of Show Schedule for the volunteer team. Attached to the day-before team email as `claude-workshop-<city>_DoSS.pdf`. What goes in it comes from the event's DoSS doc; this file covers only how the PDF looks.

## Page order (Letter, portrait)

1. Header + team + schedule start
2. Schedule continued
3. **Supplies** (own page)
4. **Setups** (own page): F&B Setup, then Name Tag Setup
5. Parking map (the event's `parking-instructions.pdf`, merged in as-is)

If the schedule overflows page 2, tighten block padding and list spacing before moving content.

## Style

- Fonts: Manrope (headings, names), Libre Franklin light (body), JetBrains Mono (eyebrows, times, phone numbers). Not installed by default: `npm pack @fontsource/manrope @fontsource/libre-franklin @fontsource/jetbrains-mono`, unpack, and `@font-face` the `latin-*-normal.woff2` files.
- Background #fafaf8, accent teal #0e7490, rule lines #d9dadc.
- Eyebrow (mono, caps, teal): `CLAUDE SMB WORKSHOP · THU, DEC 10`. Title "Day of Show Schedule", subline `<Venue> · 1:00 to 4:00 PM`.
- Schedule: time in a narrow mono teal column, block title in Manrope, bullets below, a rule between blocks. Owners in bold. Third-level bullets as squares.
- Name tag colors: dot + bold color name, **two rows**: Green 0–3 / Blue 3–6, then Yellow 6–12 / Red 12+.
- Supplies: three columns (Room | Tech + Drinks | Food), checkbox bullets.
- Footer `aibuilder.academy` (mono, grey) bottom-left on every page.

## Setups page

- Fill the doc's `[insert … photo]` placeholders with the photos from last week's PDF (`pdfimages -j`).
- Photos ~5.6in wide, centered, captions centered under them.

## Build

- HTML → `google-chrome --headless=new --no-sandbox --no-pdf-header-footer --allow-file-access-from-files --print-to-pdf=out.pdf doss.html`
- Merge: `pypdf.PdfWriter().append()` the DoSS pages then `parking-instructions.pdf`.
- Keep the HTML around: Shaw iterates many times in one sitting, and each round is a small edit plus a re-render.
