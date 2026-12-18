# ABA — web composition

Load this when building anything that renders in a browser — a marketing landing page, a course page, the LMS app, an HTML email, a docs site, an admin surface. The universal tokens in `SKILL.md` and `colors_and_type.css` are the foundation; this file covers the website-specific composition (hero stack, header, footer, hover states, motion, Tailwind rhythm) that doesn't transfer to infographics or animations.

## Register: marketing vs. app

Every web surface is one of two registers. The tokens are shared; the emphasis differs.

- **Marketing (brand register).** Landing pages, course pages, one-pagers, slides, HTML emails. Design *is* the product — voice carries the page, hierarchy is editorial, eyebrows and underline-highlights earn their keep, body copy stays at 65–75ch, white space is generous.
- **App / LMS (product register).** Course player, dashboard, settings, account, admin surfaces. Design *serves* the task — density beats decoration, status feedback beats hero treatment, eyebrows are rare, body copy can drop below 65ch in tables, badges proliferate to communicate state. Same palette and type; faster rhythm.

If a surface is ambiguous (e.g. a logged-in "explore courses" page), pick the register that matches the user's *state*: are they here to be persuaded (marketing) or to do a task (product)?

## The hero pattern (marketing only)

Every marketing hero on the live site follows the same structure:

1. Eyebrow: a small mono label pill (field radius, hairline border), optionally led by a mark, e.g. the Claude mark + `Approved Claude SMB Trainer`. An uppercase Manrope 600 eyebrow in primary ink with `0.2em` tracking is the alternative.
2. 2-line H1 with **one phrase highlighted** by a thick primary-at-80% underline behind the text (`.highlight` in `colors_and_type.css`).
3. 1-sentence subhead at 60% ink, one or two words lifted to full ink + semibold.
4. Primary CTA with trailing `→`, optionally followed by one ghost button that anchors down the page (`See our approach`).

The hero is **left-aligned** over a faint ruled-grid backdrop (56px grid in the ink color at ~7%, fading out downward); the final CTA reuses the same backdrop, centered.

This pattern is *for landing pages*. Do not transfer it to infographics or animations — see the corresponding reference files.

## Page rhythm

- Page bg: `--aba-base-100` (`#010413`).
- Content column: **1240px**, with 20 / 40 / 56px side padding at phone / tablet / desktop.
- Sections are **full-width bands** whose content stays in that column. Each band is closed by a page-width horizontal hairline (`border-b border-base-content/10`); there are no vertical rules. The last section drops its rule because the footer's top border closes the page.
- **Tinted bands** (`bg-base-200/50`) alternate with plain `base-100` bands to separate sections without extra chrome. The mid-page CTA strip is a solid `bg-base-200` band.
- Section padding: `py-20 md:py-24` for content sections, `py-16 md:py-20` for lighter ones; the hero and final CTA run taller.
- Section eyebrow is a **`SectionLabel`**: JetBrains Mono, `text-xs`, uppercase, `0.14em` tracking, 60% ink, led by a short primary rule (`h-px w-8 bg-primary`). Centered variant (final CTA) puts the rule on both sides and switches the text to primary ink. Section H2s are left-aligned under it.
- Foreground text uses opacity-on-white, not separate gray tokens. See `--fg-1` through `--fg-7` in `colors_and_type.css`.

## Components

See `references/components.md` for the annotated catalog. The components covered there are all *web-only* primitives:

- **Buttons** — `--radius-field` (0.5rem), Manrope 700, no shadow. Primary / ghost / outline / neutral variants.
- **Cards** — `rounded-box` (1rem), 1px low-opacity border, flat.
- **Joined hairline panel** — the default way to lay out a card grid: cells sit `gap-px` apart over a tinted background inside `rounded-box overflow-hidden`, so the 1px gaps read as hairlines. Services use a neutral tint (`bg-base-content/10`), pain points an error tint (`bg-error/25`, cells `bg-error/10` over base-100).
- **Fit cards** — two equal-height cards side by side, accent tint for "This is for you if" and error tint for "This is not for you if", rows aligned across both with CSS subgrid.
- **Badges** — rounded, JetBrains Mono. Free / paid / duration / live-event dot; service-card badges are tinted (`bg-primary/10 border-primary/30 text-primary-ink`).
- **Inputs** — underline-style on marketing; OTP boxes on auth.
- **Header / nav** — wordmark + nav links + sun/moon theme toggle + primary CTA, closed by a hairline bottom border.
- **Footer** — 3 columns: signature + link stacks + newsletter signup, every column headed by a mono label. On a page whose last section is a full band, the footer's top border closes the page with no extra gap.
- **FAQ accordion** — card rows (`bg-base-200`, `rounded-2xl`), or flush hairline rows on a banded page. Plus/× toggle.
- **Testimonials** — two featured cards side by side, the rest in masonry columns; attribution led by a round photo, or a short primary rule when there is none.

## Hover and focus states

ABA web motion is small and color-only.

- `a:hover` lightens by mixing 80% Cerulean with 20% white.
- Card hover: standalone cards turn their border primary (`hover:border-primary`, or `hover:border-primary/40` on testimonials). Cells inside a joined panel tint their fill instead (`hover:bg-base-200`, or a stronger error tint on pain cells). No shadow, no ring.
- Inputs on focus: `border-color: var(--aba-primary)`.
- Button hover: background lightens by 12% white-mix.

All transitions are `transition-colors` or `transition-all` at 150–200ms (`--dur-fast` / `--dur-base`), default easing `--ease-standard`.

**No bounces, no scale transforms, no spring physics, no entrance animations on marketing pages.** The theme toggle's icon swap (below) is the one transform, and it is a functional state change, not decoration.

## Light and dark

ABA web surfaces are dark (navy) by default with an opt-in light (paper) theme; values are in `SKILL.md`. Every web design must work in both:

- **Neutrals and text swap per theme; brand fills don't.** Backgrounds, cards, borders and body text come from the theme. Primary, accent and status fills look the same on navy and on paper.
- **Colored text uses the theme's ink shade** of that color, never the raw fill (lime text is ~1.9:1 on paper).
- **Text on a brand fill uses that fill's own text color** (navy on lime, white on Cerulean), in both themes.
- **Logos swap** to the variant made for the current background; partner logos render monochrome in the theme's text color.
- **Theme toggle:** a ghost icon button in the header, moon in dark and sun in light, cross-fading with a small rotate + scale (300ms, off under reduced motion). The chosen theme paints on first load with no flash. Dark is the default; OS preference is not used.

In the aibuilder.academy repo, the code (theme blocks in `static/input.css`, `components/`) is the source of truth for how this is implemented; this file is the design intent.

## Motion

- The partner-logo marquee (140s linear, infinite) is the only looping motion on a marketing page; the theme toggle's icon swap is the one transform transition.
- Smooth scrolling for in-page anchors, gated by `prefers-reduced-motion: no-preference`.
- No color gradients and no background glows on marketing surfaces. The hero's only backdrop is the faint ruled grid.

## Shape & elevation

- **Flat.** No shadows, including on hover.
- **Borders are 1px and low-opacity:** `border-base-content/10` is the default hairline (section rules, panels, cards). Tinted cards use a matching tinted border (`border-accent/30`, `border-error/30`).
- **No thick outlined buttons or cards.**
- **No backdrop-blur on marketing pages.** Transparency/blur is absent.

## Buttons

Every ABA button uses `--radius-field` (`0.5rem`, a softly rounded rectangle, not a pill), Manrope 700, no shadow, color-only hover. This is a web convention — infographics often have no CTA at all (they're not clickable), and animations don't render buttons. Don't transfer the button primitive to those surfaces.

CTA labels read like the next thing you'd say + `→`:

- `Book intro call →`
- `Get in touch →`
- `Let's talk.`

## Surfaces

| Surface | Pattern |
|---|---|
| Marketing landing | Hero → social proof → problem → approach → offer → fit → testimonials → final CTA → FAQ, as alternating plain and tinted bands. The live homepage is the current instance; read it rather than a copy here. |
| Course landing | Hero (course title + duration badge + free/paid badge) → curriculum list → instructor card → CTA |
| Login | Centered card on `base-100`, OAuth button + email OTP. Card uses `bg-base-200`, `rounded-2xl`, 1px `border-base-content/15`. |
| Contact | Single-column form, underline-style inputs, `Send` outline button. |

Grids: 1-col mobile → 2- or 3-col at tablet / desktop.

## Web-only absolute bans

In addition to the universal bans in `SKILL.md`:

- **Backdrop-blur, glassmorphism.** Transparency and blur are absent from this brand.
- **Modal as first thought** (app register). Modals are usually laziness. Exhaust inline / progressive disclosure / route-based alternatives first.
- **Gradient overlays on hero images.** The brand doesn't use hero images.
