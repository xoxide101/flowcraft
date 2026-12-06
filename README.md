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
- Keys: V select, N note, W write on the board, B box, L link, P pen, H pan,
  G combine, T tidy, F fit, Delete remove, Ctrl/Cmd+Z undo.
- Write straight on the surface with W (no note), select the writing with the
  marquee or the pen, and right-click it to turn it into a note.
- Right-click anywhere for the menu: write here, add a note, or act on whatever
  is selected.
- This is a separate project from Moneycraft.
