#!/usr/bin/env python3
"""Join src/ and data/ into the single offline file index.html.  Run: python3 build.py"""
import base64, gzip, json, pathlib
R = pathlib.Path(__file__).parent
rd = lambda p: (R / p).read_text(encoding="utf-8")
js = lambda p: json.dumps(json.loads(rd(p)), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
b64 = lambda f: base64.b64encode((R / "src/fonts" / f).read_bytes()).decode()
face = lambda fam, f, rng, more="": f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b64(f)}) format("woff2");unicode-range:{rng};font-display:block;{more}}}'
LATIN, EXT = "U+21-9F,U+A1-FF,U+2B0-2BB,U+2C6,U+2010-201F,U+2022-203A", "U+20,U+A0,U+100-2AF,U+300-36F,U+1E00-1EFF,U+2020"
fonts = [face("Tiro Skt", "tiro-devanagari-sanskrit.woff2", "U+900-97F,U+1CD0-1CFF,U+200C-200D,U+25CC,U+A8E0-A8FF")]
for w, more in {"400-normal": "", "400-italic": "font-style:italic", "700-normal": "font-weight:700"}.items():
    fonts += [face("Gentium Y", f"gentium-book-plus-latin-{w}.woff2", LATIN, more), face("Gentium Y", f"gentium-book-plus-latin-ext-{w}.woff2", EXT, more)]
tsv = lambda f: [l.split("\t") for l in rd(f"engine/data/{f}.tsv").splitlines()[1:] if l]
texts = {"dhatu": rd("engine/data/dhatupatha.tsv"), "sutra": {r[0]: r[1] for r in tsv("sutrapatha")},
         "varttika": {r[0]: r[1] for r in tsv("varttikas")}, "stems": sorted({r[0] for r in tsv("shabdapatha")})}
pack = lambda b: base64.b64encode(b).decode()
html = rd("src/template.html")
for k, v in {
    "__CSS__": rd("src/style.css").replace("__FONTS__", "\n".join(fonts)),
    "__SUTRAS__": js("data/sutras.json"), "__DERIVATIONS__": js("data/derivations.json"),
    "__ENGINE__": rd("src/engine.js"), "__WORDS__": rd("src/words.js"), "__APP__": rd("src/app.js"), "__ANY__": rd("src/any.js"),
    "__GLUE__": rd("engine/dist/engine.js"), "__WORKER__": rd("src/worker.js"),
    "__WASM__": pack((R / "engine/dist/engine.wasm.gz").read_bytes()),
    "__TEXTS__": pack(gzip.compress(json.dumps(texts, ensure_ascii=False).encode(), 9, mtime=0))}.items():
    html = html.replace(k, v)
(R / "index.html").write_text(html, encoding="utf-8", newline="\n")
print("index.html", len(html) // 1024, "KB")
