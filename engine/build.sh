#!/bin/sh
# Rebuild dist/ from src/. Needs Rust with the wasm32-unknown-unknown target, wasm-bindgen-cli 0.2.99 and binaryen.
set -e; cd "$(dirname "$0")"
cargo build --release --target wasm32-unknown-unknown
T="${CARGO_TARGET_DIR:-target}"
wasm-bindgen --target no-modules --out-name engine --out-dir "$T/web" "$T/wasm32-unknown-unknown/release/harkare_engine.wasm"
wasm-opt --all-features -O2 --strip-debug "$T/web/engine_bg.wasm" -o "$T/web/o.wasm"
mkdir -p dist; cp "$T/web/engine.js" dist/engine.js; gzip -9 -n -c "$T/web/o.wasm" > dist/engine.wasm.gz
