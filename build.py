#!/usr/bin/env python3
"""Join src/ and data/ into the single offline file index.html.  Run: python3 build.py"""
import base64, json, pathlib
R = pathlib.Path(__file__).parent
rd = lambda p: (R / p).read_text(encoding="utf-8")
js = lambda p: json.dumps(json.loads(rd(p)), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
html = rd("src/template.html")
for k, v in {
    "__CSS__": rd("src/style.css").replace("__FONT__", base64.b64encode((R / "src/tiro.woff2").read_bytes()).decode()),
    "__SUTRAS__": js("data/sutras.json"), "__DERIVATIONS__": js("data/derivations.json"),
    "__ENGINE__": rd("src/engine.js"), "__APP__": rd("src/app.js")}.items():
    html = html.replace(k, v)
(R / "index.html").write_text(html, encoding="utf-8", newline="\n")
print("index.html", len(html) // 1024, "KB")
