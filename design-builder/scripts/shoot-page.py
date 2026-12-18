#!/usr/bin/env python3
"""Full-page screenshots of an HTML page at several widths, in each theme.

Usage:
    uv run --with playwright python shoot-page.py <html-path-or-url> \
        [--widths 1440 390] [--themes light dark | aba_theme=ABA aba_theme=ABA-light] \
        [--out <dir>] [--prefix NN-option] [--scale 1]

A theme is either `key=value` (written to localStorage, then the page reloads so
its own pre-paint script applies it) or a bare value (set as `data-theme` on
<html>). With no --themes, one shot per width with the page's default theme.
Output: <out>/<prefix>-<theme>-<width>.png (default out = the HTML's folder,
default prefix = the HTML basename). Theme label = the value after `=`, lowercased.

render.sh shoots a fixed canvas; this one is for pages, whose height is the
content's. If chromium is missing:
    uv run --with playwright python -m playwright install chromium
See design-builder references/modes/web-ui.md.
"""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("target")
    ap.add_argument("--widths", nargs="+", type=int, default=[1440, 390])
    ap.add_argument("--themes", nargs="*", default=[])
    ap.add_argument("--out", default=None)
    ap.add_argument("--prefix", default=None)
    ap.add_argument("--scale", type=float, default=1)
    a = ap.parse_args()

    is_url = a.target.startswith(("http://", "https://", "file://"))
    url = a.target if is_url else Path(a.target).resolve().as_uri()
    out = Path(a.out) if a.out else (Path.cwd() if is_url else Path(a.target).resolve().parent)
    out.mkdir(parents=True, exist_ok=True)
    prefix = a.prefix or (Path(a.target).stem if not is_url else "page")

    with sync_playwright() as p:
        browser = p.chromium.launch()
        for theme in a.themes or [None]:
            label = theme.split("=", 1)[-1].lower() if theme else "default"
            for w in a.widths:
                page = browser.new_page(viewport={"width": w, "height": 900}, device_scale_factor=a.scale)
                page.goto(url, wait_until="networkidle")
                if theme and "=" in theme:
                    k, v = theme.split("=", 1)
                    page.evaluate("([k, v]) => localStorage.setItem(k, v)", [k, v])
                    page.reload(wait_until="networkidle")
                elif theme:
                    page.evaluate("v => document.documentElement.setAttribute('data-theme', v)", theme)
                page.evaluate("document.fonts.ready")
                page.wait_for_timeout(300)
                path = out / f"{prefix}-{label}-{w}.png"
                page.screenshot(path=str(path), full_page=True)
                print(path)
                page.close()
        browser.close()


if __name__ == "__main__":
    main()
