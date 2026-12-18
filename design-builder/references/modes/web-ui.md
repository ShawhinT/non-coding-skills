# Mode: web-ui

A design for a web page, a page section, or a UI component on a site, or several options for one. Also covers design-system one-pagers and proposals. The shared process (scratch folder, one sub-agent per philosophy, faithful refresh, master view, narrow → variants → refine as new files) is SKILL.md § "Exploring options". This file covers only what differs for the web: the brief, the folder and screenshot layout, the master index, and the port into the codebase.

A web design is judged as it ships: at real viewport widths, in every theme the site has, with the site's real copy. A still graphic is judged at one canvas size, so the graphic rules on wordlessness and canvas presets don't apply here.

## Brief constraints

State these in every sub-agent brief, alongside the SKILL.md § "Exploring options" rules:

- **The site's design system wins.** Its tokens, fonts, and components are the material, unless the brief explicitly opens one of them for exploration ("try a new display font"). Name the off-limits items in the brief ("don't change fonts", "keep the header as is"). An agent that hasn't been told will repaint the palette, and that option can't be compared with the others.
- **Every option works in every theme the site ships** (e.g. light and dark), built only from the site's semantic tokens. No per-theme special-casing: if an option needs a hand-tuned override to read in one theme, the design is wrong.
- **Load the conventions by invoking them, not by reading the files.** Tell each agent to invoke the brand skill (e.g. `aba-brand-system`) and to read the project's `CLAUDE.md` for its design-system section.
- **One direction is always the faithful refresh of the current live page**: same structure and copy, upgraded execution. Same rule as SKILL.md, applied to the live page.

## Folder and screenshots

```
~/Downloads/<slug>/
  index.html                 master view, rebuilt every round
  A/  A.html  01-A-light-1440.png  01-A-light-390.png  01-A-dark-1440.png  01-A-dark-390.png
  B/  B2/  B3/ ...           each iteration or mix is a new folder
```

- Each option is a standalone HTML page in its own folder, plus full-page screenshots at desktop **1440** and phone **390** in each theme, named `NN-<option>-<theme>-<width>.png`.
- A small component's options (a toggle, a card, a button set) go on **one sheet** that shows every option in each theme, rather than one page per option.
- Iterations and mixes are **new folders** (B → B2 → B3), never overwrites. A mix records which parts came from which option in a `NOTES.md` in its folder (e.g. "hero from A, services grid from B2, footer unchanged").

## Rendering — `scripts/shoot-page.py`

`render.sh` shoots a fixed canvas, which crops a page. For pages, use the Playwright script, which sizes each shot to the content:

```bash
uv run --with playwright python ~/.claude/skills/design-builder/scripts/shoot-page.py \
  ~/Downloads/<slug>/B2/B2.html --widths 1440 390 --themes light dark --prefix 03-B2
```

- `--themes` takes either a bare value, set as `data-theme` on `<html>`, or `key=value`, written to localStorage before a reload so the page's own theme script applies it (ABA: `aba_theme=ABA aba_theme=ABA-light`). Use the localStorage form on a live or dev-server URL, so you shoot what a visitor actually sees.
- It accepts an HTML path or a URL; `--out` sets the folder (default: the HTML's folder).
- If Chromium is missing: `uv run --with playwright python -m playwright install chromium`.
- Open the shots before reporting, at both widths and in every theme. Most problems show up only at 390 or only in the second theme.

## Master view — `index.html`

An `index.html` in the slug root shows every option's shots side by side, a row per option with its theme × width shots, each linking to its PNG and its HTML. Rebuild it every round, latest round first, and give its path first in the report. It does the job the `_master/` contact sheet does for graphics.

## Port step

Once Shaw picks, the destination is the codebase, not a filed PNG.

1. **Write a port plan before touching code.** Map each mockup section to the existing components and tokens it uses, and list what is genuinely new (a component, a token, an icon). A plan that is mostly "new" means the mockup drifted from the system; flag it.
2. **The site's system wins on any conflict** (palette, radius, weights, spacing scale), unless Shaw picked that specific detail from the mockup. The mockup proposes the idea; the codebase supplies the material.
3. **Implement**, following the project's own placement rules (in ABA: icons in `components/icons.py`, no helpers in `main.py`, never edit `output.css`).
4. **Verify with the project's UI-check skill if it has one** (aba repo: `ui-check`), at both widths and in every theme, and compare against the picked mockup's shots.
