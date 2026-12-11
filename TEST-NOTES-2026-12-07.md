# FlowCraft test notes — 7 December 2026 (from Claude)

Tested the live copy on .8: the main server (.8), /craft/flowcraft/
Builds tested: 2f7e974 (09:38) → 25abd8e (09:56) → c08b069 (10:11) → d9c8f6e (10:18).
Browser: the Claude desktop app's built-in browser (Chromium), desktop size 1280×800 and phone width (~520 px).
Nothing in this folder was changed by Claude except adding this file.

---

## 1. What was done

1. **Speed test.** The same script ran in WBCraft 0.12.0 and FlowCraft. It used a fresh board with 500 notes and 600 links (40 of them on one note), loaded with `board.load`. It then dragged that note 60 steps with pointer events, ran 30 `move` commands and 30 `undo` commands, and read the JS heap. The test boards were deleted afterwards.
2. **UI walk-through with real mouse clicks.** It covered every Studio tab (Shapes, Papers, Pens, Colors, Lines, Holder), Layers, the right-edge strip, Fit, the right-click menu, the ∅ transparent fill, pen and smudge strokes, and undo.
3. **Chart test (the user asked for it).** A ThoughtCraft flowchart was built through the AI door (`CraftBoard.run('add' / 'connect')`): 15 shapes, 3 notes, a title and 15 labelled links. It was then rearranged through the human door with marquee select, dragging groups, dragging single notes and Fit. Last, `move` and `resize` commands laid the "work ladder" out as a row along the bottom. Layout: Ideas and the Sorter side by side on top, the work ladder across the bottom inside a transparent holder box.

## 2. Speed results

Same test, desktop size, 500 notes and 600 links:

| | WBCraft 0.12.0 | FlowCraft 09:38 | FlowCraft 09:56 |
|---|---|---|---|
| Load board | 250 ms | 195 ms | 202 ms |
| 30 moves (`move`) | 675 ms | 513 ms | **423 ms** |
| 30 undos | 1,781 ms | 948 ms | **876 ms** |
| Worst drag frame | 70 ms (hitch) | 13.8 ms | **9.1 ms** |
| JS heap | 28 MB | 3 MB | 3 MB |

- `test/core-bench.mjs` passes: lookups 36× faster, drag link sweep 913× faster, undo memory 265× smaller.
- Saving costs about 1 ms.
- What's left of each step's time is **redrawing every link**. **Next speed win:** redraw only the links attached to the items that changed.

## 3. Fixed during the session (confirmed working)

- Studio header tabs have `aria-label`s (8d01171).
- Fit leaves room for the Studio panel, so notes aren't hidden under it (8d01171).
- A quick 2-point drag now draws ink (37fdc33).
- Pointer cancel no longer makes a stroke jump to the screen's top-left (0,0) corner (d9c8f6e).
- Board drags no longer select text in the Studio panels (d9c8f6e).

## 4. Open bugs

### 4.1 `clone is not defined` in four AI commands (important for the AI side)
`js/commands.js` ends `material`, `connect`, `fill` and `adjust` with `return { item: clone(...) }` (lines about 457, 478, 497, 508), but `clone` is never defined in that file.
- **What happens:** the command makes its change, then throws `ReferenceError: clone is not defined`. A script or agent sees a failure even though the work was done, and stops unless it catches the error.
- **Repeat it:** `CraftBoard.run('connect', { from: idA, to: idB, label: 'yes' })`. The arrow appears, then the error is thrown.
- **Fix:** add near the top of `js/commands.js`:
  `const clone = (o) => JSON.parse(JSON.stringify(o));`

### 4.2 A container box's label covers the board with a cream block
For a flow box with `container: true` (tested with `shape: 'process'`, `fill: 'transparent'`, size 1360×180), the label element `span.box-label` renders at **957×232 px with `background: rgba(255,250,232,0.85)`**. That's bigger than the box itself (966×128 px on screen).
- **What you see:** a cream rectangle reaching past the dashed outline, partly covering what's below. The label text sits in the middle of the container ("The work ladder" landed on top of the Binder shape), or below the row.
- **Expected:** for containers, the label as a small tab at the top-left (like the group-box tape label), with no big background, and the box truly see-through when `fill` is transparent.
- **Repeat it:**
  `CraftBoard.run('add', { type:'box', shape:'process', label:'Holder', x:0, y:0, w:1360, h:180, container:true, fill:'transparent' })`

### 4.3 Auto-routed links go straight through other items
A link with no ports set (for example the Insight → Flashcard "yes" link in the chart) takes the shortest right-angle route and passes through a note in between (the "Today" note).
- **Possible fix:** let the router step around item rectangles, or at least prefer the side ports that face the target.
- Links with `fromPort`/`toPort` set behave well.

### 4.4 Small things to be aware of
- `board.load` adds a **new** board instead of filling the current one. After `board.add` + `board.load` there were two "bench" boards, one empty. That may be intended, but it's worth saying in docs/API.md.
- `CraftBoard.run(...)` gives back a plain object for most commands, not a promise, so `.then()` fails. `await` works for both kinds. Worth saying in docs/API.md.
- On a phone-width screen (~520 px), the Shapes panel and the right-edge size/opacity strip sit on top of each other.

## 5. Ideas from the user and Claude talk (not bugs)

- **Any shape as a holder.** Shapes are "just boxes", so a transparent shape put around several items is a natural way to group them.
  - Today a plain box only collects **notes** dropped into it (`assignBoxes`, about `js/app.js:2922`). Containers and swimlanes carry everything.
  - Suggestion: a **"Hold what's inside"** tick in a shape's right-click menu that sets `container: true`, so any shape (cloud, circle, transparent box) can carry writing, pictures, ink and other shapes.
- **Layout habit (from the user):** use the screen's width. Put two sections side by side on top and the third across the bottom, rather than one tall column.

## 6. Script used to build the chart (for repeating the test)

The shapes went in with `add` (type `box` with `shape`, `label`, `x`, `y`, `w`, `h`, `color`) and links with `connect` (`from`, `to`, `label`, optional `fromPort`/`toPort`: `n`, `e`, `s`, `w`). `connect` was wrapped in try/catch because of bug 4.1. Then:
- marquee-select + drag moved each section;
- `move { id, x, y }` placed the ladder row;
- `resize { id, w, h }` sized the holder;
- `fit` zoomed to the whole chart.

---

## 7. Update 10:40: WBCraft 0.14.0 rollout and checks

- **Fixed (acac0a7):** `clone()` defined, a compact container label tab, and an obstacle-aware orthogonal router. Thank you.
- WBCraft 0.14.0 (the FlowCraft core under the WBCraft name) was on .8 only. Claude copied it to **.41** and the PC folder; all three are md5-identical. Both `wbcraft-server` containers (port 8093) were restarted on the new `server.js`. Boards were kept (.8: 2 boards, rev 83; .41: 2 boards, rev 6), with backups at `.craft-data/wbcraft/boards.json.bak-20261207-0.12`.
- `test/real-visio.mjs` and `test/visio.mjs` pass; `test/core-bench.mjs` gives the same numbers as before.

### 7.1 server.js: overlapping saves share one temp file
`server.js` about line 268: `const tmp = \`${DATA_FILE}.${process.pid}.tmp\``. Inside Docker the process number is always **1**, so two saves that overlap write the same `boards.json.1.tmp`. The second `rename` then fails:
`could not save /data/boards.json ENOENT: rename '/data/boards.json.1.tmp' -> '/data/boards.json'`
This was seen twice on .8 (2026-12-06 22:31 and 22:33 local, while a board was being loaded). No data was lost, since a later save wrote the file. A fix is either:
- a unique temp name per save: `${DATA_FILE}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`, or
- queueing saves so only one runs at a time (if a save is running, mark "save again" and run it once it finishes).
