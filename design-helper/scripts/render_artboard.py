#!/usr/bin/env python3
"""Render one Design canvas artboard (.dc.html with literal markup) to a 2x PNG.

Usage: python3 render_artboard.py <artboard.dc.html> <out.png> [--scale 2]

Strips the canvas runtime and the Google Fonts link (blocked in the workspace),
loads ABA's fonts from npm @fontsource instead, and screenshots the frame size
declared in the artboard's $preview.
"""
import json, os, re, subprocess, sys, tempfile

FONTS = [("Manrope", "manrope", [700, 800]),
         ("JetBrains Mono", "jetbrains-mono", [400, 500]),
         ("Libre Franklin", "libre-franklin", [400, 500, 600])]


def ensure_fonts(root):
    pkgs = [f"@fontsource/{d}" for _, d, _ in FONTS]
    if not all(os.path.isdir(os.path.join(root, "node_modules", p)) for p in pkgs):
        subprocess.run(["npm", "i", "--silent", "--prefix", root, *pkgs], check=True)
    base = os.path.join(root, "node_modules", "@fontsource")
    return "".join(
        f"@font-face{{font-family:'{fam}';font-weight:{w};"
        f"src:url('file://{base}/{d}/files/{d}-latin-{w}-normal.woff2') format('woff2');}}"
        for fam, d, ws in FONTS for w in ws)


def main():
    args = sys.argv[1:]
    scale = 2
    if "--scale" in args:
        i = args.index("--scale"); scale = float(args[i + 1]); del args[i:i + 2]
    src, out = args
    s = open(src).read()
    m = re.search(r'"\$preview"\s*:\s*\{\s*"width"\s*:\s*(\d+)\s*,\s*"height"\s*:\s*(\d+)', s)
    if not m:
        sys.exit("no $preview width/height in the artboard")
    w, h = int(m.group(1)), int(m.group(2))
    if re.search(r"\{\{|<sc-for|<sc-if|<dc-import", s.split("<script type=\"text/x-dc\"")[0]):
        sys.exit("artboard uses runtime templating: render it through artifact-emulator instead")
    s = re.sub(r'<script[^>]*support\.js[^>]*></script>', "", s)
    s = re.sub(r'<script type="text/x-dc".*?</script>', "", s, flags=re.S)
    s = re.sub(r'<link[^>]*fonts\.googleapis[^>]*>', "", s)
    root = os.path.expanduser("~/.cache/design-helper")
    os.makedirs(root, exist_ok=True)
    s = s.replace("<head>", "<head><style>" + ensure_fonts(root) + "body{margin:0}</style>", 1)
    tmp = tempfile.NamedTemporaryFile("w", suffix=".html", delete=False)
    tmp.write(s); tmp.close()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
        pg.goto("file://" + tmp.name)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(500)
        pg.screenshot(path=out, clip={"x": 0, "y": 0, "width": w, "height": h})
        b.close()
    print(json.dumps({"png": os.path.abspath(out), "frame": [w, h], "scale": scale}))


if __name__ == "__main__":
    main()
