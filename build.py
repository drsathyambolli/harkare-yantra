#!/usr/bin/env python3
"""Join src/ and data/ into the single offline file index.html.  Run: python3 build.py"""
import base64, json, pathlib, re
R = pathlib.Path(__file__).parent
rd = lambda p: (R / p).read_text(encoding="utf-8")
js = lambda p: json.dumps(json.loads(rd(p)), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
b64 = lambda f: base64.b64encode((R / "src/fonts" / f).read_bytes()).decode()
face = lambda fam, f, rng, more="": f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b64(f)}) format("woff2");unicode-range:{rng};font-display:block;{more}}}'
LATIN, EXT = "U+21-9F,U+A1-FF,U+2B0-2BB,U+2C6,U+2010-201F,U+2022-203A", "U+20,U+A0,U+100-2AF,U+300-36F,U+1E00-1EFF,U+2020"
fonts = []
for w in (400, 700):
    more = f"font-weight:{w}"
    fonts += [face("Noto UI", f"noto-sans-latin-{w}-normal.woff2", LATIN, more), face("Noto UI", f"noto-sans-latin-ext-{w}-normal.woff2", EXT, more),
              face("Noto Skt", f"noto-sans-devanagari-devanagari-{w}-normal.woff2", "U+900-97F,U+1CD0-1CFF,U+200C-200D,U+25CC,U+A8E0-A8FF", more)]
engine = rd("engine/prakriya-yantra.js")
roots = len(re.search(r"TABLE=`(.*?)`", engine, re.S).group(1).split("|"))
html = rd("src/template.html")
for k, v in {
    "__CSS__": rd("src/style.css").replace("__FONTS__", "\n".join(fonts)),
    "__SUTRAS__": js("data/sutras.json"), "__DERIVATIONS__": js("data/derivations.json"),
    "__R__": str(roots), "__ENGINE__": rd("src/engine.js"), "__PRAKRIYA__": engine, "__WORDS__": rd("src/words.js"),
    "__MACHINE__": rd("src/machine.js"), "__APP__": rd("src/app.js"), "__ANY__": rd("src/any.js")}.items():
    html = html.replace(k, v)
(R / "index.html").write_text(html, encoding="utf-8", newline="\n")
print("index.html", len(html) // 1024, "KB")
