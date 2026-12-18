"""Print each scene's end time and a suggested render --duration.

The end time is the latest animation end after the claude-ui kit's applyCaptionHolds() has
stretched the timeline, so it already includes every caption, prompt and output hold.
Usage: uv run --project ~/.claude/skills/animation-builder python \
         ~/.claude/skills/animation-builder/scripts/scenelen.py assets/src/*/*.html
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

TAIL = 0.6  # held frame after the last animation ends (assemble.sh's 0.4s crossfade eats part of it)

JS = """() => {
  let end = 0;
  for (const a of document.getAnimations()) {
    const t = a.effect.getTiming();
    const e = ((t.delay || 0) + (t.duration || 0)) / 1000;
    if (e < 900) end = Math.max(end, e);
  }
  return { end, holds: window.__holdTotal || 0 };
}"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    for f in sys.argv[1:]:
        pg.goto(Path(f).resolve().as_uri())
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(400)
        r = pg.evaluate(JS)
        print(f"{Path(f).stem:24s} end={r['end']:6.2f}s holds={r['holds']:4.1f}s  --duration {r['end'] + TAIL:.1f}")
    b.close()
