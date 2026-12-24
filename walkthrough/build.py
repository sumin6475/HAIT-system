#!/usr/bin/env python3
"""Build hait-walkthrough.html: one self-contained file (fonts, images, data, code inline)."""
import base64, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
SRC, ASSETS = ROOT / "src", ROOT / "assets"
read = lambda p: p.read_text(encoding="utf-8")
b64 = lambda name: base64.b64encode((ASSETS / name).read_bytes()).decode()
uri = lambda name, mime: f"data:{mime};base64,{b64(name)}"
js = lambda obj: json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

fonts = "".join(
    f'@font-face{{font-family:"{fam}";font-style:normal;font-weight:{w};font-display:block;src:url({uri(f, "font/woff2")}) format("woff2")}}'
    for fam, w, f in [("Inter", "400 900", "inter.woff2"), ("DM Sans", "300 700", "dmsans.woff2"), ("JetBrains Mono", "400 700", "jbmono.woff2")]
)
assets = {
    "cover": uri("cover.webp", "image/webp"),
    "avX": uri("av-x.webp", "image/webp"),
    "avY": uri("av-y.webp", "image/webp"),
    "avAlex": uri("av-alex.webp", "image/webp"),
    "usmap": {"dots": json.loads(read(ASSETS / "usmap.json"))["dots"]},
}
html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>HAIT — system walk-through</title>
<style>{fonts}</style>
<style>{read(SRC / "tailwind.css")}</style>
<style>{read(SRC / "shell.css")}</style>
</head>
<body>
<div id="fit">
  <div id="hud"><i></i></div>
  <div id="chapter"></div>
  <div id="keys"><kbd>→</kbd><kbd>Space</kbd> next <kbd>←</kbd> back <kbd>1</kbd>–<kbd>9</kbd> scene <kbd>H</kbd> hide marks · demo: <kbd>A</kbd> <kbd>D</kbd> <kbd>W</kbd> <kbd>T</kbd> layout <kbd>P</kbd> pause chat <kbd>F</kbd> finish chat</div>
  <div id="cbubble"></div>
  <div id="peek"><img alt=""></div>
</div>
<script>window.__DATA__={js(json.loads(read(SRC / "data.json")))};window.__A={js(assets)};</script>
<script>{read(SRC / "app.js")}</script>
<script>{read(SRC / "deck.js")}</script>
<script>{read(SRC / "stage.js")}</script>
<script>DECK.start();</script>
</body>
</html>
"""
out = ROOT / "hait-walkthrough.html"
out.write_text(html, encoding="utf-8")
print(f"{out.name}: {out.stat().st_size / 1024:.0f} KB")
