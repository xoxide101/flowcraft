# WBCraft — White Board Craft

A local-first idea board that looks like a real whiteboard: torn paper notes,
hand-drawn group loops, masking-tape labels and loose pin-dot snapping. No build
step, no dependencies, no server — open it and start writing.

## Run it

The app is a single ES module, so serve the folder over HTTP rather than opening
the file directly:

    python3 -m http.server 8000

Then open http://localhost:8000.

## What is here

    index.html   app shell and layers
    app.css      surfaces, paper/tape look, toolbars
    js/app.js    the whole app (one ES module)

## Notes

- Boards autosave to `localStorage` under `wbcraft.v1`.
- Keys: V select, N note, W write on the board, B box, L link, P pen, E eraser,
  H pan, G combine, T tidy, F fit, Delete remove, Ctrl/Cmd+Z undo,
  Ctrl/Cmd+C copy, Ctrl/Cmd+V paste.
- The pen has four tips (pen, marker, fine tip, highlighter) and six inks; the
  eraser lifts whole strokes, one undo per gesture.
- The bottom bar is the status bar: sheets (board, tracing paper, clear film)
  on the left, the board status in the middle, zoom −/%/+/Fit on the right.
- A sheet is a real layer, saved with its board. Pick one under Sheet and new
  notes, ink and pictures stay on it, over or under the board's own work; the
  Tracing and Film buttons show or hide each sheet. ⧉ takes the sheet you are on
  off the board and makes it a board of its own, ready to show and add to.
- Board tabs sit above the status bar: click to switch, `+` to add, right-click
  (or long-press) a tab to rename, duplicate or close it.
- Copy a selection with Ctrl/Cmd+C, switch board, paste it there with
  Ctrl/Cmd+V. Images come from the Image button, a URL, a drop, or a paste.
- Write straight on the surface with W (no note), select the writing with the
  marquee or the pen, and right-click it to turn it into a note.
- Right-click (or long-press on touch) anywhere for the menu: write here, add a
  note, insert an image, or act on whatever is selected.
- Mouse: wheel scrolls the board, Ctrl/Cmd+wheel zooms, and holding the middle
  button pans from anywhere on the board (no browser autoscroll).
- Touch and pen: pointer events throughout, pinch to zoom, two fingers to pan,
  long-press for the menu, larger targets on coarse pointers.
- This is a separate project from Moneycraft.
