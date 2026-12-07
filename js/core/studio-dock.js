// FlowCraft Core: Unified Touch-Friendly Studio Dock
// Organizes Shapes, Papers & Materials (Post-its, Index Cards, Tracing Paper, Clear Film),
// Pens & Eraser, Lines & Connectors, and the Custom Shape Holder into one tactile Fabric drawer
// designed for tablets, flip phones, and desktop mouse/keyboard.

const HOLDER_KEY = 'flowcraft.holder.v1';

function loadHolder() {
  try {
    const raw = localStorage.getItem(HOLDER_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function saveHolder(list) {
  try {
    localStorage.setItem(HOLDER_KEY, JSON.stringify(list));
  } catch (e) {}
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function initStudioDock(ctx) {
  const {
    dock,
    tabsEl,
    bodyEl,
    toggleBtn,
    SHAPE_PACKS,
    PALETTE,
    INKS,
    stencilPreview,
    beginStencilDrag,
    addFlow,
    addMaterial,
    setTool,
    setNoteColor,
    setPenConfig,
    setRuleConfig,
    styleLinks,
    getSelectionItems,
    stampHolderItem,
    toastStatus,
  } = ctx;

  if (!dock || !tabsEl || !bodyEl) return null;

  const TABS = [
    { id: 'shapes', icon: '🔷', label: 'Shapes' },
    { id: 'papers', icon: '📄', label: 'Papers' },
    { id: 'pens', icon: '✏️', label: 'Pens' },
    { id: 'lines', icon: '↗', label: 'Lines' },
    { id: 'holder', icon: '⭐', label: 'Holder' },
  ];

  let activeTab = 'shapes';
  let activePack = 'all';
  let searchQ = '';
  let curPen = 'pen';
  let curInk = 'ink';
  let curRuleStyle = 'straight';
  let curRuleWidth = 2.6;
  let holder = loadHolder();

  function renderTabs() {
    tabsEl.innerHTML = '';
    for (const t of TABS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.dataset.dockTab = t.id;
      btn.setAttribute('aria-selected', String(activeTab === t.id));
      btn.className = 'fc-main-tab' + (activeTab === t.id ? ' on' : '');
      const countBadge = t.id === 'holder' && holder.length ? ` (${holder.length})` : '';
      btn.innerHTML = `<span class="fc-mt-ico">${t.icon}</span><span class="fc-mt-lbl">${t.label}${countBadge}</span>`;
      btn.addEventListener('click', () => {
        activeTab = t.id;
        if (dock.classList.contains('collapsed')) {
          dock.classList.remove('collapsed');
          if (toggleBtn) {
            toggleBtn.setAttribute('aria-expanded', 'true');
            toggleBtn.textContent = '◂';
          }
        }
        renderTabs();
        renderBody();
      });
      tabsEl.appendChild(btn);
    }
  }

  function renderShapesTab() {
    bodyEl.innerHTML = '';
    const searchWrap = document.createElement('div');
    searchWrap.className = 'fc-dock-search-row';
    const inp = document.createElement('input');
    inp.type = 'search';
    inp.id = 'fc-dock-search';
    inp.placeholder = 'Search 31 shapes…';
    inp.value = searchQ;
    inp.setAttribute('aria-label', 'Filter shapes');
    searchWrap.appendChild(inp);

    const packRow = document.createElement('div');
    packRow.className = 'fc-dock-tabs';
    const grid = document.createElement('div');
    grid.className = 'fc-dock-grid';
    grid.id = 'fc-dock-grid';

    const drawGrid = () => {
      const q = searchQ.trim().toLowerCase();
      const packs = activePack === 'all' ? SHAPE_PACKS : SHAPE_PACKS.filter((p) => p.id === activePack);
      grid.innerHTML = '';
      for (const pack of packs) {
        for (const [id, name] of pack.shapes) {
          if (q && !name.toLowerCase().includes(q) && !pack.name.toLowerCase().includes(q)) continue;
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'fc-dock-tile';
          tile.title = `${name} (${pack.name}) — tap or drag onto board`;
          tile.innerHTML = `${stencilPreview(id, 46, 28)}<span>${esc(name)}</span>`;
          tile.addEventListener('pointerdown', (ev) => {
            if (ev.button === 0) beginStencilDrag(ev, id);
          });
          tile.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              addFlow(id);
            }
          });
          grid.appendChild(tile);
        }
      }
    };

    const packList = [{ id: 'all', name: 'All' }, ...SHAPE_PACKS];
    for (const p of packList) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fc-pack-tab' + (p.id === activePack ? ' on' : '');
      b.textContent = p.name.replace(' & Infra', '').replace(' & Arch', '').replace(' & Basic', '');
      b.addEventListener('click', () => {
        activePack = p.id;
        for (const el of packRow.children) el.classList.toggle('on', el === b);
        drawGrid();
      });
      packRow.appendChild(b);
    }
    inp.addEventListener('input', () => {
      searchQ = inp.value;
      drawGrid();
    });

    bodyEl.append(searchWrap, packRow, grid);
    drawGrid();
  }

  function renderPapersTab() {
    bodyEl.innerHTML = '';

    // Section 1: Movable Materials (Tracing Paper, Clear Film, Index Card, Frame, Text)
    const secMat = document.createElement('div');
    secMat.className = 'fc-sec';
    secMat.innerHTML = '<div class="fc-sec-title">Materials &amp; Cards</div>';
    const matGrid = document.createElement('div');
    matGrid.className = 'fc-dock-grid';

    const materials = [
      { kind: 'tracing', name: 'Tracing Paper', sub: 'Rippable / Trimmable', cls: 'mat-tracing' },
      { kind: 'film', name: 'Clear Film', sub: 'Acetate Overlay', cls: 'mat-film' },
      { kind: 'indexCard', name: 'Index Card', sub: 'Ruled 3×5 Card', cls: 'mat-index' },
      { kind: 'frame', name: 'Group Frame', sub: 'Container Box', cls: 'mat-frame' },
      { kind: 'text', name: 'Board Text', sub: 'Write Anywhere (W)', cls: 'mat-text' },
    ];
    for (const m of materials) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `fc-dock-tile fc-mat-tile ${m.cls}`;
      btn.innerHTML = `<span class="fc-mat-swatch ${m.cls}"></span><span>${esc(m.name)}</span><small>${esc(m.sub)}</small>`;
      btn.addEventListener('click', () => addMaterial(m.kind));
      matGrid.appendChild(btn);
    }
    secMat.appendChild(matGrid);

    // Section 2: Post-it Sticky Notes (tactile color cards)
    const secNotes = document.createElement('div');
    secNotes.className = 'fc-sec';
    secNotes.innerHTML = '<div class="fc-sec-title">Post-it Sticky Notes (Tap to Place)</div>';
    const noteGrid = document.createElement('div');
    noteGrid.className = 'fc-swatch-grid';

    for (const pal of PALETTE.slice(0, 12)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fc-note-swatch';
      btn.style.background = pal.bg;
      btn.style.color = pal.ink;
      btn.title = `Place ${pal.name} Post-it note`;
      btn.textContent = pal.name;
      btn.addEventListener('click', () => {
        setNoteColor(pal.id);
        addMaterial('note', pal.id);
      });
      noteGrid.appendChild(btn);
    }
    secNotes.appendChild(noteGrid);

    const tip = document.createElement('p');
    tip.className = 'fc-dock-tip';
    tip.textContent = 'Tip: Select any Tracing Paper or Clear Film on the board to Rip / Trim it, resize it, or save it to ⭐ Holder.';

    bodyEl.append(secMat, secNotes, tip);
  }

  function renderPensTab() {
    bodyEl.innerHTML = '';

    // Section 1: Tips & Eraser
    const secTips = document.createElement('div');
    secTips.className = 'fc-sec';
    secTips.innerHTML = '<div class="fc-sec-title">Drawing Tools</div>';
    const tipGrid = document.createElement('div');
    tipGrid.className = 'fc-dock-grid';

    const tips = [
      { id: 'pen', name: 'Pen', w: 3, op: 1 },
      { id: 'marker', name: 'Marker', w: 6, op: 0.85 },
      { id: 'finetip', name: 'Fine Tip', w: 1.5, op: 1 },
      { id: 'highlighter', name: 'Highlighter', w: 14, op: 0.35 },
      { id: 'eraser', name: 'Eraser (E)', eraser: true },
    ];
    for (const t of tips) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fc-dock-tile' + (curPen === t.id ? ' on' : '');
      if (t.eraser) {
        btn.innerHTML = `<span class="fc-pen-ico">🧼</span><span>${t.name}</span>`;
        btn.addEventListener('click', () => {
          curPen = 'eraser';
          setTool('eraser');
          renderPensTab();
        });
      } else {
        btn.innerHTML = `<svg viewBox="0 0 60 20" width="52" height="18" aria-hidden="true"><path d="M5 14 Q 20 4 35 12 T 55 8" fill="none" stroke="currentColor" stroke-width="${t.w}" stroke-linecap="round" opacity="${t.op}"/></svg><span>${t.name}</span>`;
        btn.addEventListener('click', () => {
          curPen = t.id;
          setPenConfig({ penType: t.id, inkColor: curInk });
          setTool('pen');
          renderPensTab();
        });
      }
      tipGrid.appendChild(btn);
    }
    secTips.appendChild(tipGrid);

    // Section 2: Ink Colours
    const secInks = document.createElement('div');
    secInks.className = 'fc-sec';
    secInks.innerHTML = '<div class="fc-sec-title">Ink Colour</div>';
    const inkRow = document.createElement('div');
    inkRow.className = 'fc-ink-row';
    for (const ink of INKS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fc-ink-dot' + (curInk === ink.id ? ' on' : '');
      btn.style.background = ink.color;
      btn.title = ink.name;
      btn.setAttribute('aria-label', ink.name);
      btn.addEventListener('click', () => {
        curInk = ink.id;
        if (curPen === 'eraser') curPen = 'pen';
        setPenConfig({ penType: curPen, inkColor: curInk });
        setTool('pen');
        renderPensTab();
      });
      inkRow.appendChild(btn);
    }
    secInks.appendChild(inkRow);

    bodyEl.append(secTips, secInks);
  }

  function renderLinesTab() {
    bodyEl.innerHTML = '';

    // Section 1: Smart Connectors
    const secConn = document.createElement('div');
    secConn.className = 'fc-sec';
    secConn.innerHTML = '<div class="fc-sec-title">Visio Connectors</div>';
    const connBtn = document.createElement('button');
    connBtn.type = 'button';
    connBtn.className = 'fc-action-btn primary';
    connBtn.textContent = '🔗 Draw Connector (L)';
    connBtn.addEventListener('click', () => setTool('link'));
    secConn.appendChild(connBtn);

    const styleRow = document.createElement('div');
    styleRow.className = 'fc-pill-row';
    [
      ['Ortho', { line: 'orthogonal' }],
      ['Curve', { line: 'curve' }],
      ['Straight', { line: 'straight' }],
      ['→ One', { ends: 'one' }],
      ['↔ Both', { ends: 'both' }],
      ['• Dot', { ends: 'dot' }],
      ['Solid', { dash: 'solid' }],
      ['Dashed', { dash: 'dashed' }],
      ['Dotted', { dash: 'dotted' }],
    ].forEach(([lbl, patch]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fc-mini-pill';
      b.textContent = lbl;
      b.addEventListener('click', () => styleLinks(patch));
      styleRow.appendChild(b);
    });
    secConn.appendChild(styleRow);

    // Section 2: Drawn Lines (point-to-point)
    const secRule = document.createElement('div');
    secRule.className = 'fc-sec';
    secRule.innerHTML = '<div class="fc-sec-title">Drawn Lines</div>';
    const ruleGrid = document.createElement('div');
    ruleGrid.className = 'fc-dock-grid';
    [
      ['straight', 'Straight', 'M4 18 54 4'],
      ['elbow', 'Elbow', 'M4 18h24V4h26'],
      ['round', 'Flowing', 'M4 17c10 0 13-12 25-12s15 10 25 4'],
      ['squiggle', 'Squiggle', 'M4 16c7-8 10 6 17-2s10 5 17-2 9 3 16-6'],
    ].forEach(([id, lbl, d]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fc-dock-tile' + (curRuleStyle === id ? ' on' : '');
      btn.innerHTML = `<svg viewBox="0 0 58 22" width="50" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span>${lbl}</span>`;
      btn.addEventListener('click', () => {
        curRuleStyle = id;
        setRuleConfig({ style: id, width: curRuleWidth });
        setTool('rule');
        renderLinesTab();
      });
      ruleGrid.appendChild(btn);
    });
    secRule.appendChild(ruleGrid);

    const wRow = document.createElement('div');
    wRow.className = 'fc-pill-row';
    [
      ['Thin', 1.6],
      ['Regular', 2.6],
      ['Bold', 4.6],
    ].forEach(([lbl, w]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fc-mini-pill' + (curRuleWidth === w ? ' on' : '');
      b.textContent = lbl;
      b.addEventListener('click', () => {
        curRuleWidth = w;
        setRuleConfig({ style: curRuleStyle, width: w });
        setTool('rule');
        renderLinesTab();
      });
      wRow.appendChild(b);
    });
    secRule.appendChild(wRow);

    bodyEl.append(secConn, secRule);
  }

  function saveSelectedToHolder() {
    const sel = getSelectionItems();
    if (!sel.length) {
      toastStatus('Select any shape, note, tracing paper, or film first to save it to your Holder.');
      return;
    }
    const it = sel[0];
    const clone = JSON.parse(JSON.stringify(it));
    delete clone.id;
    delete clone.origin;
    const defaultName = clone.label || clone.text || clone.material || clone.shape || clone.type || 'Custom';
    const name = String(defaultName).trim().slice(0, 22) || 'Custom';
    holder.unshift({ id: 'h' + Date.now().toString(36), name, item: clone });
    if (holder.length > 30) holder.pop();
    saveHolder(holder);
    activeTab = 'holder';
    renderTabs();
    renderBody();
    toastStatus(`Saved “${name}” to your Custom Shape Holder.`);
  }

  function renderHolderTab() {
    bodyEl.innerHTML = '';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'fc-action-btn primary';
    saveBtn.textContent = '＋ Save Selected to Holder';
    saveBtn.addEventListener('click', saveSelectedToHolder);
    bodyEl.appendChild(saveBtn);

    if (!holder.length) {
      const empty = document.createElement('p');
      empty.className = 'fc-dock-tip';
      empty.textContent = 'Your Custom Shape Holder is empty. Resize or rip a piece of Tracing Paper, style a Shape or Post-it, select it, and tap “Save Selected to Holder” to reuse it anytime!';
      bodyEl.appendChild(empty);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'fc-dock-grid';
    for (const entry of holder) {
      const wrap = document.createElement('div');
      wrap.className = 'fc-holder-wrap';
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'fc-dock-tile';
      tile.title = `Place “${entry.name}” onto the board`;
      const it = entry.item;
      let preview = '<span class="fc-mat-swatch mat-frame"></span>';
      if (it.material === 'tracing') preview = '<span class="fc-mat-swatch mat-tracing"></span>';
      else if (it.material === 'film') preview = '<span class="fc-mat-swatch mat-film"></span>';
      else if (it.material === 'indexCard') preview = '<span class="fc-mat-swatch mat-index"></span>';
      else if (it.shape) preview = stencilPreview(it.shape, 46, 28);
      else if (it.type === 'note') {
        const pal = PALETTE.find((p) => p.id === it.color) || PALETTE[0];
        preview = `<span class="fc-mat-swatch" style="background:${pal.bg}"></span>`;
      }
      tile.innerHTML = `${preview}<span>${esc(entry.name)}</span>`;
      tile.addEventListener('click', () => stampHolderItem(entry.item));

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'fc-holder-del';
      del.title = 'Remove from Holder';
      del.textContent = '×';
      del.addEventListener('click', (ev) => {
        ev.stopPropagation();
        holder = holder.filter((x) => x.id !== entry.id);
        saveHolder(holder);
        renderTabs();
        renderHolderTab();
      });
      wrap.append(tile, del);
      grid.appendChild(wrap);
    }
    bodyEl.appendChild(grid);
  }

  function renderBody() {
    if (activeTab === 'shapes') renderShapesTab();
    else if (activeTab === 'papers') renderPapersTab();
    else if (activeTab === 'pens') renderPensTab();
    else if (activeTab === 'lines') renderLinesTab();
    else if (activeTab === 'holder') renderHolderTab();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const collapsed = dock.classList.toggle('collapsed');
      toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      toggleBtn.textContent = collapsed ? '▸ Studio' : '◂';
    });
  }

  // Draggable floating dock on desktop/tablet (drag by header; double-click header to snap back; auto-clamp on resize)
  const head = dock.querySelector('.fc-dock-head');
  if (head) {
    let dragDock = null;
    const clampDock = () => {
      if (window.innerWidth <= 640 || !dock.dataset.floating) return;
      const parent = dock.parentElement;
      if (!parent) return;
      const pr = parent.getBoundingClientRect();
      const dr = dock.getBoundingClientRect();
      const maxL = Math.max(6, pr.width - dr.width - 6);
      const maxT = Math.max(6, pr.height - dr.height - 6);
      const curL = parseFloat(dock.style.left) || 10;
      const curT = parseFloat(dock.style.top) || 10;
      dock.style.left = `${Math.max(6, Math.min(maxL, curL))}px`;
      dock.style.top = `${Math.max(6, Math.min(maxT, curT))}px`;
    };
    head.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('button, input') || window.innerWidth <= 640) return;
      ev.preventDefault();
      const pr = dock.parentElement.getBoundingClientRect();
      const dr = dock.getBoundingClientRect();
      dragDock = {
        dx: ev.clientX - dr.left,
        dy: ev.clientY - dr.top,
        pr,
        w: dr.width,
        h: dr.height,
      };
      dock.dataset.floating = '1';
      dock.style.bottom = 'auto';
      dock.style.right = 'auto';
      dock.style.height = `${Math.min(dr.height, pr.height - 20)}px`;
      head.setPointerCapture?.(ev.pointerId);
    });
    head.addEventListener('pointermove', (ev) => {
      if (!dragDock) return;
      const l = Math.max(6, Math.min(dragDock.pr.width - dragDock.w - 6, ev.clientX - dragDock.pr.left - dragDock.dx));
      const t = Math.max(6, Math.min(dragDock.pr.height - dragDock.h - 6, ev.clientY - dragDock.pr.top - dragDock.dy));
      dock.style.left = `${Math.round(l)}px`;
      dock.style.top = `${Math.round(t)}px`;
    });
    const endDockDrag = () => { dragDock = null; };
    head.addEventListener('pointerup', endDockDrag);
    head.addEventListener('pointercancel', endDockDrag);
    head.addEventListener('dblclick', (ev) => {
      if (ev.target.closest('button, input')) return;
      delete dock.dataset.floating;
      dock.style.left = '';
      dock.style.top = '';
      dock.style.bottom = '';
      dock.style.right = '';
      dock.style.height = '';
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth <= 640) {
        delete dock.dataset.floating;
        dock.style.left = '';
        dock.style.top = '';
        dock.style.bottom = '';
        dock.style.right = '';
        dock.style.height = '';
      } else {
        clampDock();
      }
    });
  }

  renderTabs();
  renderBody();

  return {
    saveSelectedToHolder,
    openTab(id) {
      activeTab = id;
      dock.classList.remove('collapsed');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleBtn.textContent = '◂';
      }
      renderTabs();
      renderBody();
    },
  };
}
