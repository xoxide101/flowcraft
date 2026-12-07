# Changelog

The version lives here, in `CraftBoard.version` (`js/commands.js`), in the README
and in the zip name. They should always say the same number.

## 0.9.0

- **Visio-style shapes**: Process, Decision, Start / end, Data, Document, Store,
  Prepare, Circle and Cloud, from the **Shapes ▾** toolbar menu or
  `CraftBoard.run('add', { type: 'box', shape: 'decision', label: 'Is it clear?' })`.
  A shape is a box with an outline: it moves, resizes, restacks, takes a label by
  double-click, links with arrows, exports and syncs like everything else.
- Server accepts `shape` (and an optional `color`) on boxes.

## 0.8.1

- Close board asks in an in-page `<dialog>`; `window.confirm` could hang or be
  ignored in a sandboxed frame.

## 0.8.0

- Detach (⧉) is undoable: undo removes the torn-off board, redo restores it.
- `origin: { board, at, by }` on every item, kept through sync and packet imports.
- Dead tint CSS removed.

## 0.7.0

- Every sheet is its own world (tint + layers), so sheets can be added: `+` by the
  tabs, or `sheet.add`.

## 0.6.0

- `export` takes ids; right-click → Export selection as PNG.

## 0.5.0

- Sheets as objects: list of `{ id, name, kind, shown }`, tabs drawn from it,
  double-click renames, `sheet` takes an id or a name.

## 0.4.0

- `export` command; item packets (`share` / `import`) with [rules](docs/ITEMS.md);
  sheet tabs instead of a dropdown; plan in [docs/PLAN.md](docs/PLAN.md).

## 0.3.0

- Works under `/craft/wbcraft/` (API beside the page, `WBCRAFT_BASE`);
  `window.CraftBoard` with 22 commands.

## 0.2.0

- Sample board, board JSON format, load/save/open/clear, rotation kept by the
  server.

## 0.1.0

- The board: notes, writing, boxes, ink, pictures, arrows, three sheets, undo,
  live sync, PNG export, CLI.
