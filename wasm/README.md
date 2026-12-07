# WBcraft engine — Rust/WebAssembly (alpha 0.1.0)

A headless version of WBcraft's board model and hand-drawn geometry, compiled to
WebAssembly. It is meant to be embedded in other apps: the host draws, the
engine owns the board.

**Status: alpha.** The board JSON is compatible with the app's format
(`../docs/FORMAT.md`), but the API may change between 0.1.0-alpha builds.

## What it does

- Board state as JSON — items, sheets/layers pass through untouched.
- Commands: `add`, `update`, `move`, `resize`, `rm`/`remove`, `clear`, `stack`,
  `info`, `state`, `scene`, `geometry`.
- Hand-drawn geometry seeded from item ids, matching the app: `roughRectPoints`,
  `paperClip`, `arrowSketch` (curve, both/one/no/dot ends, dashed/dotted,
  widths), shape-aware arrow `edgePoint`, note tilt.
- A `scene()` for renderers: the board, computed links (`curve`, `head`, `dot`,
  dash, width, colour) and content bounds.
- Normalisation: unknown shapes dropped, arrow styles clamped, notes get
  minimum sizes, a trace without `of.item` is rejected.

It does **not** do DOM, input, persistence, undo, sync or PNG export. Those stay
with the host.

## Files

```
wasm/
  engine/            Rust crate (source of truth)
  dist/wbcraft_engine.wasm    built artifact, no imports
  dist/engine.js     ESM glue: loadEngine(), engine methods
  test/smoke.mjs     Node smoke test (25 checks)
  example.html       canvas demo, no framework
  build.sh           cargo build + copy artifact
```

## Use it

```js
import { loadEngine } from './wasm/dist/engine.js';

const engine = await loadEngine();          // fetches ./wbcraft_engine.wasm
engine.load({ id: 'b1', items: [] });

const note = engine.add({ type: 'note', text: 'Hello', x: 40, y: 40 });
engine.add({ type: 'box', shape: 'decision', label: 'Clear?', x: 260, y: 30 });
engine.apply('add', { type: 'arrow', from: note.id, to: 'w2', dash: 'dashed', ends: 'both' });

const scene = engine.scene();                // { board, links, bounds, version }
```

Node, without fetch:

```js
import { readFileSync } from 'node:fs';
import { loadEngine } from './wasm/dist/engine.js';
const engine = await loadEngine(readFileSync('./wasm/dist/wbcraft_engine.wasm'));
```

Errors throw an `Error` with the engine's message (`no item with id …`,
`stroke.points needs…`). `state()` returns the board, so JSON is the contract.

### Scene links

```json
{ "id": "w3", "curve": "M… Q… …", "head": "M…L…L…", "dot": null,
  "line": "curve", "ends": "one", "dash": "solid", "dashArray": "",
  "width": 2.4, "color": "#8a5a2b" }
```

`curve` and `head` are SVG path data; a canvas host can use `Path2D`. `dot` is
`{x,y,r}` for `ends: "dot"`.

## Build

```bash
wasm/build.sh          # rustup target add wasm32-unknown-unknown; cargo build --release
node wasm/test/smoke.mjs
```

The crate uses only `serde_json`, has no wasm-bindgen and no JS imports, so the
`.wasm` can be loaded by any host with a tiny JSON ABI: `alloc`, `dealloc`,
`load`, `apply`, `state`, `scene_out`, `out_ptr`, `out_len`.

## Demo

Serve the folder over HTTP (browsers will not fetch `.wasm` from `file://`) and
open `/wasm/example.html`. Buttons add notes and a decision, link the last two,
fit and clear; the right-hand pane is the live `scene()` JSON.

## Limits (alpha)

- No undo, packets, provenance timestamps or sheet visibility rules — commands
  change state directly; a host that needs undo should snapshot `state()`.
- `stack` only supports front/back (not forward/backward by type).
- Arrow geometry is recomputed against item centres/edges at scene time; no
  waypoints or orthogonal routing yet.
- Traces are accepted as items but not resolved to their source in `scene()`.
- No `updatedAt`; no `export` (host renders `scene()` itself).
- The wasm is ~240 KB unoptimised for size beyond `opt-level="s"` + LTO; a
  `wasm-opt` pass and `serde_json` alternatives can shrink it later.

## License

MIT (see `LICENSE` in this folder).
