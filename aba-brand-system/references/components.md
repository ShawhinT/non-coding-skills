# ABA Components — Annotated HTML

Drop-in component snippets. Each one uses raw HTML + inline styles or CSS variables from `colors_and_type.css`. No framework required. The page assumes a `body` with `background: #010413` (or `--aba-base-100`) and `color: white`.

To use these in a page, include the CSS variables file first:

```html
<link rel="stylesheet" href="colors_and_type.css">
<!-- or paste the :root { ... } block inline -->
```

---

## Buttons

All buttons use `--radius-field` (`0.5rem` = `border-radius: 8px`, a softly rounded rectangle, not a pill), Manrope 700, no shadow, color-only hover.

```html
<!-- Primary CTA (the canonical button on the site) -->
<button style="background:#087CA7;color:white;border:none;border-radius:8px;
               padding:14px 28px;font-family:'Manrope';font-weight:700;
               font-size:15px;cursor:pointer">
  Book intro call →
</button>

<!-- Ghost (hero secondary, e.g. "See our approach"): transparent, 20% ink border,
     hover → border 40% + bg base-200 -->

<!-- Outline (secondary forms, e.g. contact "Send") -->
<button style="background:transparent;color:white;border:1px solid rgba(255,255,255,0.3);
               border-radius:8px;padding:14px 28px;font-family:'Manrope';
               font-weight:700;font-size:15px;cursor:pointer">
  Send
</button>

<!-- Neutral (OAuth, "Continue with Google") -->
<button style="background:oklch(27% 0.041 260.031);color:white;
               border:1px solid oklch(27% 0.041 260.031);border-radius:8px;
               padding:10px 18px;font-family:'Manrope';font-weight:600;
               font-size:13px;cursor:pointer">
  Continue with Google
</button>
```

**Sizes:** `btn-lg` → `padding:14px 28px; font-size:15px`. Default → `padding:10px 20px; font-size:14px`. Don't go smaller than this on CTAs.

**Hover:** primary lightens ~12% (`color-mix(in srgb, #087CA7 88%, white)`). Outline shows a subtle `bg:rgba(255,255,255,0.05)`. No transform, no shadow.

---

## Header / Nav

```html
<nav style="display:flex;align-items:center;justify-content:space-between;
            padding:14px 24px;background:#010413;max-width:80rem;margin:0 auto;
            border-bottom:1px solid rgba(255,255,255,0.1)">
  <!-- Logo -->
  <a style="display:flex;align-items:center;gap:10px;text-decoration:none">
    <img src="assets/logo-square-dark-192.png"
         style="width:36px;height:36px;border-radius:6px">
    <span style="font-family:'Manrope';font-weight:700;font-size:14px;color:white">
      AI Builder Academy
    </span>
  </a>

  <!-- Center nav links -->
  <div style="display:flex;gap:24px;align-items:center">
    <a style="font-family:'Libre Franklin';font-size:14px;font-weight:500;
              color:rgba(255,255,255,0.9);text-decoration:none">Events</a>
    <a style="font-family:'Libre Franklin';font-size:14px;font-weight:500;
              color:rgba(255,255,255,0.9);text-decoration:none">Courses</a>
    <a style="font-family:'Libre Franklin';font-size:14px;font-weight:500;
              color:rgba(255,255,255,0.9);text-decoration:none">Services</a>
  </div>

  <!-- Theme toggle (see below), then the right CTA -->
  <button style="background:#087CA7;color:white;border:none;border-radius:8px;
                 padding:10px 18px;font-family:'Manrope';font-weight:700;
                 font-size:13px;cursor:pointer">
    Get in touch
  </button>
</nav>
```

The wide-wordmark variant uses `<img src="logo-wide-dark.png" style="height:54px">` in place of the square mark + text.

### Theme toggle

A ghost icon button left of the CTA: 36px square, field radius, 80% ink, hover → full ink + a 5% ink fill, primary focus ring. The moon (dark) and sun (light) are 20px icons stacked in one grid cell that swap with a fade + 90° rotate + scale (300ms ease-out, none under reduced motion). The current theme's icon shows on first paint with no animation. The button carries `aria-label="Light theme"` and `aria-pressed` (true in light).

---

## Hero

Left-aligned, over the `grid-bg` ruled backdrop. Mono label pill with the Claude mark → 2-line H1 with a `marker` phrase → subhead → primary + ghost CTA.

```html
<section style="position:relative;overflow:hidden;border-bottom:1px solid rgba(255,255,255,0.1)">
  <!-- grid-bg backdrop (see colors_and_type.css) -->
  <div class="grid-bg" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"></div>

  <div style="position:relative;max-width:1240px;margin:0 auto;padding:96px 56px 80px">
    <!-- Label pill: mono, hairline border, field radius, Claude mark in #D97757 -->
    <span style="display:inline-flex;align-items:center;gap:8px;margin-bottom:32px;
                 font-family:'JetBrains Mono';font-size:12px;color:rgba(255,255,255,0.7);
                 border:1px solid rgba(255,255,255,0.1);background:#010413;
                 border-radius:8px;padding:6px 12px">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#D97757"><path d="...claude path from icons.md..."/></svg>
      Approved Claude SMB Trainer
    </span>

    <h1 style="font-family:'Manrope';font-weight:800;font-size:72px;letter-spacing:-0.025em;
               line-height:1.04;margin:0 0 48px;color:white">
      <span style="display:block">Install AI in your company,</span>
      <span style="display:block"><span class="marker">without hiring</span> an internal team.</span>
    </h1>

    <p style="font-size:20px;line-height:1.6;color:rgba(255,255,255,0.6);max-width:44rem;margin:0 0 40px">
      For B2B tech companies with 50 to 200 employees. Get
      <span style="color:white;font-weight:600">every team</span> automating their work with Claude.
    </p>

    <div style="display:flex;flex-wrap:wrap;gap:12px">
      <a style="background:#087CA7;color:white;border-radius:8px;padding:16px 32px;
                font-family:'Manrope';font-weight:700;font-size:15px;text-decoration:none">
        Book intro call →</a>
      <a style="border:1px solid rgba(255,255,255,0.2);color:white;border-radius:8px;padding:16px 32px;
                font-family:'Manrope';font-weight:700;font-size:15px;text-decoration:none">
        See our approach</a>
    </div>
  </div>
</section>
```

The final CTA reuses this shell centered: `grid-bg` backdrop, centered `SectionLabel`, a large H2, one subhead line, one primary button.

---

## Section chrome: band, hairline, section label

Every homepage section is a full-width band holding a 1240px column, closed by a page-width hairline. Alternate bands are tinted.

```html
<section style="border-bottom:1px solid rgba(255,255,255,0.1);padding:96px 0;
                background:rgba(15,23,43,0.5)">  <!-- tinted band: base-200 at 50%; omit on plain bands -->
  <div style="max-width:1240px;margin:0 auto;padding:0 56px">
    <!-- SectionLabel: mono eyebrow led by a short primary rule -->
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;
                font-family:'JetBrains Mono';font-size:12px;text-transform:uppercase;
                letter-spacing:0.14em;color:rgba(255,255,255,0.6)">
      <span style="height:1px;width:32px;background:#087CA7"></span>
      The problem
    </div>
    <h2 style="font-family:'Manrope';font-weight:800;font-size:44px;letter-spacing:-0.025em;
               line-height:1.08;margin:0 0 48px">Where most teams get stuck</h2>
    <!-- section content -->
  </div>
</section>
```

---

## Joined hairline panel (pain points, services)

A card grid with no gaps between cards: cells sit `1px` apart over a tinted panel background, inside one rounded box, so the gaps read as hairlines. Cells must have an opaque background.

```html
<!-- Pain points: error tint. Cells layer error/10 over base-100. -->
<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:1px;
            background:rgba(238,99,82,0.25);border:1px solid rgba(238,99,82,0.25);
            border-radius:16px;overflow:hidden">
  <div style="grid-column:span 2;padding:28px;
              background:linear-gradient(rgba(238,99,82,0.1),rgba(238,99,82,0.1)),#010413">
    <h3 style="display:flex;align-items:center;gap:10px;margin:0 0 8px;
               font-family:'Manrope';font-weight:700;font-size:18px;color:#EE6352">
      <span style="width:6px;height:6px;border-radius:50%;background:white"></span>
      AI is nobody's actual job.
    </h3>
    <p style="margin:0;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.6)">
      You're stuck learning AI on nights and weekends so you can help your team use it.
    </p>
  </div>
  <!-- 5 cells: first three span 2, last two span 3. Hover: tint rises to 15%. -->
</div>
```

On the site the cell is `bg-base-100 bg-linear-to-r from-error/10 to-error/10` (a flat tint layered over an opaque base, not a visible gradient). Services use the same panel with a neutral tint (`bg-base-content/10`); see the service card below.

---

## Service card

A cell in the joined hairline panel (`grid md:grid-cols-3 gap-px bg-base-content/10 border border-base-content/10 rounded-box overflow-hidden`). No thumbnail: the tier icon sits in the top-right corner in primary ink.

```html
<a style="position:relative;display:flex;flex-direction:column;height:100%;
          padding:28px;background:#010413;text-decoration:none;transition:background 150ms">
  <!-- hover: background → base-200 -->
  <svg style="position:absolute;top:28px;right:28px;color:#3FA9D6" width="28" height="28"
       viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
       stroke-linecap="round" stroke-linejoin="round"><path d="...icon path from icons.md..."/></svg>

  <!-- Stage badge: tinted, mono (scarcity badge uses the error tint) -->
  <div style="display:flex;gap:8px;margin-bottom:16px;padding-right:48px">
    <span style="background:rgba(8,124,167,0.1);border:1px solid rgba(8,124,167,0.3);color:#3FA9D6;
                 padding:2px 8px;border-radius:16px;font-family:'JetBrains Mono';font-size:12px">
      Start here</span>
  </div>

  <h3 style="font-family:'Manrope';font-weight:800;font-size:18px;margin:0 0 8px;
             padding-right:48px;color:white">1:1 Workshops</h3>
  <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.6)">
    Live session on one real workflow. Walk out with one AI skill running on your real work.</p>

  <!-- Mono CTA in accent ink, pinned to the bottom -->
  <span style="margin-top:auto;font-family:'JetBrains Mono';font-size:14px;color:#8FC93A">
    Book intro call →</span>
</a>
```

A sold-out tier renders at 60% opacity, not clickable, with `Sold Out` in 60% ink in place of the CTA.

---

## Fit cards ("Is this for you?")

Two equal-height cards side by side: accent tint for "This is for you if" (check icons), error tint for "This is not for you if" (× icons). Each card is a CSS subgrid spanning the parent's rows, so row N of one card lines up with row N of the other.

```html
<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
  <div style="display:grid;grid-template-rows:subgrid;grid-row:span 5;
              background:rgba(143,201,58,0.1);border:1px solid rgba(143,201,58,0.3);
              border-radius:16px;padding-bottom:20px">
    <div style="display:flex;align-items:center;gap:8px;padding:32px 32px 8px">
      <span style="width:8px;height:8px;border-radius:50%;background:#8FC93A"></span>
      <span style="font-family:'JetBrains Mono';font-size:12px;text-transform:uppercase;
                   letter-spacing:0.14em;color:#8FC93A">This is for you if</span>
    </div>
    <div style="display:flex;gap:12px;margin:0 32px;padding:14px 0">✓ First criterion</div>
    <div style="display:flex;gap:12px;margin:0 32px;padding:14px 0;
                border-top:1px solid rgba(255,255,255,0.1)">✓ Next criterion</div>
    <!-- ... -->
  </div>
  <!-- Second card: same, with error tint (rgba(238,99,82,…)) and × icons -->
</div>
```

`grid-row: span N` uses N = 1 header row + the longer list's length.

---

## Testimonial card

Optional impact headline (our framing) → the quote with inline curly quotes → attribution led by a round photo, above a hairline. In a testimonial section the first two are featured side by side (larger type, more padding) and the rest flow in masonry columns (`columns-1 md:columns-2 lg:columns-3`).

```html
<figure style="margin:0;display:flex;flex-direction:column;background:#010413;
               border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:24px;
               transition:border-color 150ms">  <!-- hover: border primary at 40% -->
  <h3 style="font-family:'Manrope';font-weight:800;font-size:18px;letter-spacing:-0.02em;
             line-height:1.35;margin:0 0 16px">20 hours of document formatting automated in one session</h3>
  <blockquote style="margin:0 0 24px;font-size:15px;line-height:1.6;color:rgba(255,255,255,0.8)">
    &ldquo;In one session, we automated a task that was taking me 20 hours.&rdquo;
  </blockquote>
  <figcaption style="margin-top:auto;display:flex;align-items:center;gap:12px;padding-top:20px;
                     border-top:1px solid rgba(255,255,255,0.1)">
    <!-- Avatar: round photo, or a short primary rule when there is no photo -->
    <img src="/static/testimonials/[client-photo].jpg" alt="[Client Name]"
         style="width:40px;height:40px;border-radius:50%;object-fit:cover;
                border:1px solid rgba(255,255,255,0.1)">
    <!-- fallback: <span style="height:1px;width:20px;background:#087CA7"></span> -->
    <div>
      <p style="margin:0;font-size:14px;font-weight:600;color:white">[Client Name]</p>
      <p style="margin:2px 0 0;font-family:'JetBrains Mono';font-size:12px;
                color:rgba(255,255,255,0.6)">Founder, [Company]</p>
    </div>
  </figcaption>
</figure>
```

Anonymous quotes (no name) get the primary rule and lead with the role as the primary line.

---

## Badges (chips)

Pill-shaped, **JetBrains Mono 11px**. The mono font is what tells you it's a data badge, not prose.

```html
<!-- Duration / default → primary blue -->
<span style="background:#087CA7;color:white;padding:4px 10px;border-radius:32px;
             font-family:'JetBrains Mono';font-size:11px;font-weight:500">
  90 min
</span>

<!-- Free → lime + black text -->
<span style="background:#8FC93A;color:black;padding:4px 10px;border-radius:32px;
             font-family:'JetBrains Mono';font-size:11px;font-weight:500">
  Free
</span>

<!-- Paid price → goldenrod -->
<span style="background:#D19C1D;color:white;padding:4px 10px;border-radius:32px;
             font-family:'JetBrains Mono';font-size:11px;font-weight:500">
  $275
</span>

<!-- "Coming Soon" / "Half Day" → primary blue (same as duration) -->
```

### Live-event dot row

```html
<div style="display:flex;align-items:center;gap:6px">
  <span style="width:10px;height:10px;background:#8FC93A;border-radius:50%"></span>
  <span style="font-family:'JetBrains Mono';font-size:11px;color:#8FC93A;
               letter-spacing:0.02em">
    LIVE TUE, MAY 5
  </span>
</div>
```

---

## Inputs

```html
<!-- Standard text field — underline / soft style -->
<div>
  <label style="display:block;font-size:13px;color:rgba(255,255,255,0.6);
                margin-bottom:4px">
    Email <span style="color:rgba(255,255,255,0.3)">(required)</span>
  </label>
  <input type="email" placeholder="you@example.com"
         style="width:100%;background:transparent;
                border:1px solid rgba(255,255,255,0.2);border-radius:8px;
                color:white;padding:10px 14px;font-family:'Libre Franklin';
                font-size:14px;outline:none">
</div>

<!-- Focused state → border:1px solid #087CA7 -->

<!-- OTP box -->
<input maxlength="1"
       style="width:48px;height:56px;
              background:oklch(20% 0.042 265.755);
              border:1px solid oklch(27% 0.041 260.031);border-radius:8px;
              text-align:center;color:#087CA7;font-family:'JetBrains Mono';
              font-size:22px;outline:none">
```

---

## FAQ accordion

```html
<!-- Closed -->
<div style="border:1px solid rgba(255,255,255,0.08);border-radius:12px;
            padding:16px 20px;display:flex;justify-content:space-between;
            align-items:center;cursor:pointer">
  <div style="font-family:'Manrope';font-weight:600;font-size:15px;color:white">
    Do I need to be technical?
  </div>
  <div style="color:rgba(255,255,255,0.4);font-size:20px">+</div>
</div>

<!-- Open -->
<div style="border:1px solid rgba(255,255,255,0.08);border-radius:12px;
            padding:16px 20px">
  <div style="display:flex;justify-content:space-between;align-items:center;
              cursor:pointer">
    <div style="font-family:'Manrope';font-weight:600;font-size:15px;color:white">
      What's the time commitment?
    </div>
    <div style="color:rgba(255,255,255,0.4);font-size:20px">×</div>
  </div>
  <p style="margin:10px 0 0;font-size:14px;color:rgba(255,255,255,0.5);
            line-height:1.55">
    The 1:1 Workshop is one 90-minute session plus a 30-minute check-in
    seven days later. You walk out with a working AI skill on day one.
  </p>
</div>
```

**Flush variant** (on a banded page): no card. Rows are separated by hairlines (`border-b border-base-content/10`, with a top border on the list), zero horizontal padding, 17px semibold questions, 15px answers. On the homepage it sits in the right 8 of 12 columns beside a sticky left column holding the `SectionLabel`, H2, and a "Don't see yours?" link.

---

## Footer

```html
<!-- drop margin-top when the page's last section is a full band -->
<footer style="border-top:1px solid rgba(255,255,255,0.1);margin-top:64px">
  <div style="padding:40px 24px;max-width:80rem;margin:0 auto">
    <div style="display:grid;grid-template-columns:1fr;gap:40px">
      <!-- on md+: grid-template-columns: 1fr 1fr 1fr -->

      <!-- Col 1: Logo + signature + socials -->
      <div>
        <a style="display:flex;align-items:center;gap:12px;text-decoration:none">
          <img src="assets/logo-square-dark-192.png"
               style="width:40px;height:40px;border-radius:8px">
          <span style="font-family:'Manrope';font-weight:600;font-size:18px;color:white">
            AI Builder Academy
          </span>
        </a>
        <p style="font-family:'JetBrains Mono';font-size:12px;
                  color:rgba(255,255,255,0.4);margin:16px 0 0">
          Built with 🥖 by
          <span style="text-decoration:underline;color:rgba(255,255,255,0.5)">
            Shaw Talebi
          </span>
        </p>
        <div style="display:flex;gap:16px;margin-top:16px;color:rgba(255,255,255,0.4)">
          <!-- Social icons go here (see icons.md) -->
        </div>
      </div>

      <!-- Col 2: Link stacks, each headed by a mono label (Site / Free / Legal) -->
      <div style="display:flex;flex-wrap:wrap;gap:40px">
        <div style="display:flex;flex-direction:column;gap:10px">
          <span style="font-family:'JetBrains Mono';font-size:11px;text-transform:uppercase;
                       letter-spacing:0.14em;color:rgba(255,255,255,0.6);margin-bottom:4px">Site</span>
          <a style="font-size:14px;color:rgba(255,255,255,0.6);text-decoration:none">Events</a>
          <!-- ... hover → full ink -->
        </div>
        <!-- ... Free, Legal -->
      </div>

      <!-- Col 3: Newsletter -->
      <div style="display:flex;flex-direction:column;gap:12px">
        <span style="font-family:'JetBrains Mono';font-size:11px;text-transform:uppercase;
                     letter-spacing:0.14em;color:rgba(255,255,255,0.6)">
          Stay in the loop
        </span>
        <div style="display:flex;gap:8px">
          <input placeholder="Your email"
                 style="padding:8px 12px;font-size:14px;border-radius:6px;
                        outline:none;flex:1;
                        background:oklch(20% 0.042 265.755);
                        border:1px solid oklch(27% 0.041 260.031);
                        color:white;max-width:12rem">
          <button style="padding:8px 14px;font-size:12px;font-weight:700;
                         color:white;border-radius:8px;background:#087CA7;
                         border:none;cursor:pointer">
            Subscribe
          </button>
        </div>
        <p style="font-family:'JetBrains Mono';font-size:11px;
                  color:rgba(255,255,255,0.3);margin:0">
          Free. No spam. Unsubscribe anytime.
        </p>
      </div>
    </div>

    <!-- Copyright row: mono, split left/right -->
    <div style="display:flex;justify-content:space-between;gap:8px;margin-top:40px;
                padding-top:24px;border-top:1px solid rgba(255,255,255,0.1);
                font-family:'JetBrains Mono';font-size:11px;color:rgba(255,255,255,0.6)">
      <span>© 2026 AI Builder Academy. All rights reserved.</span>
      <span>aibuilder.academy</span>
    </div>
  </div>
</footer>
```

---

## Logo marquee (social proof)

A tinted band: a mono label column on the left (`Trained leaders, operators, and engineers at`, `md:grid-cols-[17rem_1fr]`), and the strip on the right. Logos are monochrome at 60% opacity, scrolling on a 140s loop, faded out at both edges by `fade-x`.

```html
<style>
  @keyframes marquee {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }
  .marquee {
    overflow: hidden;
    /* fade-x */
    mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
  }
  .marquee-track {
    display: flex;
    align-items: center;
    width: max-content;
    animation: marquee 140s linear infinite;
  }
  .marquee img {
    height: 32px;
    margin: 0 20px;
    filter: brightness(0) invert(1);   /* monochrome; drop invert(1) on paper */
    opacity: 0.6;
    transition: opacity 150ms;
  }
  .marquee img:hover { opacity: 0.8; }
</style>

<div class="marquee">
  <div class="marquee-track">
    <img src="logo-google.svg" alt="Google">
    <img src="logo-microsoft.svg" alt="Microsoft">
    <!-- ... duplicate the row of logos so the loop seams cleanly ... -->
  </div>
</div>
```

---

## Card-on-hover behavior (shared)

Standalone cards turn their border primary; cells inside a joined panel tint their fill instead.

```css
.aba-card { transition: border-color 200ms; }
.aba-card:hover { border-color: #087CA7; }          /* hover:border-primary */

.aba-panel-cell { transition: background 150ms; }
.aba-panel-cell:hover { background: #0F172B; }      /* hover:bg-base-200 */
```

No `transform`, no `scale`, no lift, no shadow, no ring. Testimonials use a softer `hover:border-primary/40`.
