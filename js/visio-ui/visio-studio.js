// FlowCraft Visio Studio Shell:
// Authentic Microsoft Visio / Office Ribbon (7 tabs), Live Rulers, Page Sheet Frame,
// Right Format Shape / Shape Data / Minimap Task Pane, Themes, Templates, Auto-Layout,
// Process Validation, AutoConnect, and Real .vsdx Export — powered by WBCraft Core.

import {
  VISIO_THEMES,
  PAGE_SIZES,
  makeTemplateItems,
  autoLayoutItems,
  validateDiagram,
} from './themes-templates.js?v=1';
import { exportVsdxBytes } from './vsdx-export.js?v=1';

function el(tag, attrs, ...kids) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const kid of kids.flat()) {
    if (kid != null && kid !== false) {
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
  }
  return node;
}

export function initVisioStudio(api) {
  const {
    stage,
    world,
    getState,
    board,
    uid,
    pushUndo,
    undo,
    redo,
    save,
    render,
    fitView,
    setTool,
    setSurface,
    addItem,
    addFlow,
    addMaterial,
    runArrange,
    getSelection,
    setSelection,
    itemById,
    studioDock,
    exportSvg,
    exportPng,
    openBoardFile,
    saveBoardJson,
    newBoard,
    setStatus,
    duplicateSelection,
    deleteSelection,
    reorderSelection,
  } = api;

  const ui = {
    tab: 'home',
    showRulers: true,
    showGrid: true,
    showPageFrame: true,
    pageSize: 'letter',
    landscape: true,
    rightOpen: false,
    rightTab: 'format',
  };

  // Mark document as Visio Studio mode
  document.body.classList.add('visio-studio');

  // ------------------------------------------------------- 1. Visio Office Ribbon
  const ribbonShell = el('section', { id: 'vs-ribbon-shell', 'aria-label': 'Visio Ribbon' });
  const tabBar = el('nav', { id: 'vs-tabbar', role: 'tablist', 'aria-label': 'Ribbon tabs' });
  const ribbonBody = el('div', { id: 'vs-ribbon', role: 'toolbar', 'aria-label': 'Ribbon commands' });

  const TABS = [
    ['file', 'File'],
    ['home', 'Home'],
    ['insert', 'Insert'],
    ['design', 'Design'],
    ['data', 'Data'],
    ['process', 'Process'],
    ['view', 'View'],
  ];

  function applyTheme(theme) {
    const b = board();
    if (!b) return;
    pushUndo();
    let idx = 0;
    for (const it of b.items) {
      if (it.type === 'box' && !it.material) {
        it.fill = it.container ? 'transparent' : theme.fills[idx % theme.fills.length];
        it.stroke = theme.stroke;
        it.ink = theme.ink;
        idx += 1;
      } else if (it.type === 'arrow') {
        it.color = theme.link;
      }
    }
    save();
    render();
    setStatus(`Applied Visio theme: ${theme.name}.`);
  }

  function loadTemplate(tplId) {
    const tpl = makeTemplateItems(tplId, uid);
    const b = board();
    pushUndo();
    b.name = tpl.name;
    b.items = tpl.items;
    setSelection([]);
    save();
    render();
    fitView();
    setStatus(`Loaded template: ${tpl.name}.`);
  }

  function downloadVsdx() {
    const st = getState();
    const bytes = exportVsdxBytes(st.boards);
    const blob = new Blob([bytes], { type: 'application/vnd.ms-visio.drawing' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (board().name || 'diagram').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'diagram';
    a.download = `flowcraft-${slug}.vsdx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setStatus(`Exported real Visio .vsdx (${st.boards.length} page${st.boards.length > 1 ? 's' : ''}).`);
  }

  function exportShapeDataCsv() {
    const shapes = board().items.filter((it) => it.type === 'box' || it.type === 'note');
    const keys = new Set(['id', 'type', 'shape', 'label']);
    for (const s of shapes) {
      if (s.data) Object.keys(s.data).forEach((k) => keys.add(k));
    }
    const cols = [...keys];
    const escCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [cols.map(escCsv).join(',')];
    for (const s of shapes) {
      rows.push(cols.map((c) => {
        if (c === 'id') return escCsv(s.id);
        if (c === 'type') return escCsv(s.type);
        if (c === 'shape') return escCsv(s.shape || '');
        if (c === 'label') return escCsv(s.label ?? s.text ?? '');
        return escCsv(s.data?.[c] ?? '');
      }).join(','));
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'flowcraft-shape-data.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setStatus(`Exported Shape Data CSV (${shapes.length} shapes).`);
  }

  function autoConnectNext(dir = 'e', shape = 'process') {
    const sel = [...getSelection()].map(itemById).filter((it) => it && it.type === 'box');
    const src = sel[0];
    if (!src) {
      addFlow(shape);
      return;
    }
    pushUndo();
    const w = shape === 'decision' ? 140 : (src.w || 160);
    const h = shape === 'decision' ? 92 : (src.h || 68);
    const gap = 80;
    const x = dir === 'e' ? src.x + src.w + gap : src.x + Math.round((src.w - w) / 2);
    const y = dir === 's' ? src.y + src.h + gap : src.y + Math.round((src.h - h) / 2);
    const next = {
      id: uid(),
      type: 'box',
      shape,
      x,
      y,
      w,
      h,
      label: shape === 'decision' ? 'Decision?' : 'Next Step',
      fill: src.fill || '#edf2fa',
      stroke: src.stroke || '#2f5597',
      ink: src.ink || '#1f2d4a',
    };
    const arrow = {
      id: uid(),
      type: 'arrow',
      from: src.id,
      fromPort: dir,
      to: next.id,
      toPort: dir === 'e' ? 'w' : 'n',
      line: 'orthogonal',
      color: src.stroke || '#2f5597',
    };
    addItem(next);
    addItem(arrow);
    setSelection([next.id]);
    save();
    render();
    setStatus(`AutoConnected ${next.label}.`);
  }

  function runAutoLayout(dir) {
    pushUndo();
    const ok = autoLayoutItems(board().items, dir);
    if (!ok) return setStatus('Place at least 2 shapes to auto-layout.');
    save();
    render();
    fitView();
    setStatus(`Re-laid out diagram (${dir === 'TB' ? 'Top-Down' : 'Left-Right'}).`);
  }

  function runValidate() {
    const issues = validateDiagram(board().items);
    if (!issues.length) {
      setStatus('✓ Diagram check passed — all shapes connected and decision branches labelled.');
    } else {
      setStatus(`⚠ ${issues.length} issue${issues.length > 1 ? 's' : ''}: ${issues[0]}`);
      window.alert(`FlowCraft Diagram Check (${issues.length} issue${issues.length > 1 ? 's' : ''}):\n\n• ${issues.join('\n• ')}`);
    }
  }

  function grp(title, ...buttons) {
    return el('div', { class: 'vs-group' },
      el('div', { class: 'vs-group-btns' }, ...buttons),
      el('div', { class: 'vs-group-lbl', text: title }),
    );
  }

  function rbtn(ico, lbl, onclick, opts = {}) {
    return el('button', {
      type: 'button',
      class: 'vs-rbtn' + (opts.on ? ' on' : '') + (opts.primary ? ' primary' : ''),
      title: opts.tip || lbl,
      onclick,
    },
      el('span', { class: 'vs-rico', text: ico }),
      el('span', { class: 'vs-rlbl', text: lbl }),
    );
  }

  function renderRibbon() {
    tabBar.innerHTML = '';
    for (const [id, lbl] of TABS) {
      tabBar.append(el('button', {
        type: 'button',
        role: 'tab',
        'aria-selected': String(ui.tab === id),
        class: 'vs-tab' + (id === 'file' ? ' is-file' : '') + (ui.tab === id ? ' on' : ''),
        text: lbl,
        onclick: () => { ui.tab = id; renderRibbon(); },
      }));
    }

    ribbonBody.innerHTML = '';
    if (ui.tab === 'file') {
      ribbonBody.append(
        grp('Templates',
          rbtn('🔀', 'Flowchart', () => loadTemplate('flowchart')),
          rbtn('🏊', 'Swimlanes', () => loadTemplate('swimlane')),
          rbtn('🌐', 'Network', () => loadTemplate('network')),
          rbtn('👥', 'Org Chart', () => loadTemplate('orgchart')),
          rbtn('🧩', 'UML Arch', () => loadTemplate('uml')),
        ),
        grp('Open & Save',
          rbtn('📂', 'Open .vsdx', () => openBoardFile(), { tip: 'Open a Microsoft Visio (.vsdx) or JSON file' }),
          rbtn('📘', 'Save .vsdx', downloadVsdx, { primary: true, tip: 'Export real Microsoft Visio (.vsdx) drawing' }),
          rbtn('💾', 'Save JSON', () => saveBoardJson()),
        ),
        grp('Export & Print',
          rbtn('📐', 'SVG', () => exportSvg()),
          rbtn('🖼', 'PNG', () => exportPng()),
          rbtn('🖨', 'Print', () => window.print()),
        ),
      );
    } else if (ui.tab === 'home') {
      ribbonBody.append(
        grp('Tools',
          rbtn('🖱', 'Pointer', () => setTool('select'), { tip: 'Select & Move (V)' }),
          rbtn('🔗', 'Connector', () => setTool('link'), { tip: 'Visio Orthogonal Connector (L)' }),
          rbtn('Aa', 'Text', () => setTool('write'), { tip: 'Write Text (W)' }),
          rbtn('📏', 'Line', () => setTool('rule'), { tip: 'Draw Line' }),
          rbtn('✏️', 'Pen', () => setTool('pen'), { tip: 'Freehand Pen (P)' }),
          rbtn('🪣', 'Fill', () => setTool('fill'), { tip: 'Fill Bucket (K)' }),
          rbtn('✋', 'Pan', () => setTool('pan'), { tip: 'Hand / Pan (H)' }),
        ),
        grp('Clipboard',
          rbtn('↶', 'Undo', () => undo()),
          rbtn('↷', 'Redo', () => redo()),
          rbtn('⧉', 'Duplicate', () => duplicateSelection()),
          rbtn('🗑', 'Delete', () => deleteSelection()),
        ),
        grp('Shape Style',
          rbtn('∅', 'Outline Only', () => {
            const items = [...getSelection()].map(itemById).filter((i) => i && i.type === 'box');
            if (!items.length) return setStatus('Select a shape first.');
            pushUndo();
            for (const i of items) { i.fill = 'transparent'; delete i.color; delete i.material; }
            save(); render();
          }),
          rbtn('🎨', 'Format Pane', () => openRightPane('format'), { on: ui.rightOpen && ui.rightTab === 'format' }),
        ),
        grp('Arrange',
          rbtn('⫷', 'Align L', () => runArrange('align', 'left')),
          rbtn('⫿', 'Align C', () => runArrange('align', 'center')),
          rbtn('⊤', 'Align T', () => runArrange('align', 'top')),
          rbtn('⊟', 'Align M', () => runArrange('align', 'middle')),
          rbtn('⇔', 'Dist H', () => runArrange('dist', 'h')),
          rbtn('⇕', 'Dist V', () => runArrange('dist', 'v')),
          rbtn('⊞', 'Match Size', () => runArrange('match', 'both')),
          rbtn('⬆', 'Front', () => reorderSelection('front')),
          rbtn('⬇', 'Back', () => reorderSelection('back')),
        ),
      );
    } else if (ui.tab === 'insert') {
      ribbonBody.append(
        grp('Diagram Parts',
          rbtn('🏊', 'Swimlane', () => addFlow('swimlane')),
          rbtn('📦', 'Container', () => addMaterial('frame')),
          rbtn('🔷', 'Shapes', () => studioDock?.openTab('shapes')),
          rbtn('⭐', 'Holder', () => studioDock?.openTab('holder')),
        ),
        grp('Papers & Overlays',
          rbtn('📄', 'Tracing Paper', () => addMaterial('tracing')),
          rbtn('🎞', 'Clear Film', () => addMaterial('film')),
          rbtn('🗂', 'Index Card', () => addMaterial('indexCard')),
          rbtn('📝', 'Sticky Note', () => addMaterial('note')),
        ),
        grp('Pages',
          rbtn('➕', 'New Page', () => newBoard()),
        ),
      );
    } else if (ui.tab === 'design') {
      ribbonBody.append(
        grp('Visio Themes',
          ...VISIO_THEMES.map((t) => el('button', {
            type: 'button',
            class: 'vs-theme-btn',
            title: `Apply ${t.name}`,
            onclick: () => applyTheme(t),
          },
            el('span', { class: 'vs-theme-swatch', style: `background:${t.fills[0] === 'transparent' ? '#fff' : t.fills[0]};border-color:${t.stroke}` }),
            el('span', { text: t.name.split(' ')[0] }),
          )),
        ),
        grp('Page Setup',
          rbtn('📄', PAGE_SIZES[ui.pageSize].name.split(' ')[0], () => {
            const keys = Object.keys(PAGE_SIZES);
            ui.pageSize = keys[(keys.indexOf(ui.pageSize) + 1) % keys.length];
            syncPageFrame();
            renderRibbon();
            setStatus(`Page size: ${PAGE_SIZES[ui.pageSize].name}`);
          }),
          rbtn('🔄', ui.landscape ? 'Landscape' : 'Portrait', () => {
            ui.landscape = !ui.landscape;
            syncPageFrame();
            renderRibbon();
          }),
          rbtn('◐', board().surface === 'black' ? 'Dark Board' : 'White Board', () => {
            setSurface(board().surface === 'black' ? 'white' : 'black');
            renderRibbon();
          }),
        ),
        grp('Auto-Layout',
          rbtn('⬇', 'Top-Down', () => runAutoLayout('TB')),
          rbtn('➡', 'Left-Right', () => runAutoLayout('LR')),
        ),
      );
    } else if (ui.tab === 'data') {
      ribbonBody.append(
        grp('Shape Data',
          rbtn('📊', 'Shape Data', () => openRightPane('data'), { on: ui.rightOpen && ui.rightTab === 'data' }),
          rbtn('📥', 'Export CSV', exportShapeDataCsv),
        ),
        grp('Quick Fields',
          rbtn('🌐', '+ IP Field', () => addQuickProp('IP', '192.168.43.8')),
          rbtn('👤', '+ Owner', () => addQuickProp('Owner', 'Team')),
          rbtn('🏷', '+ Status', () => addQuickProp('Status', 'Active')),
        ),
      );
    } else if (ui.tab === 'process') {
      ribbonBody.append(
        grp('AutoConnect',
          rbtn('➡', 'Add Step →', () => autoConnectNext('e', 'process')),
          rbtn('⬇', 'Add Step ↓', () => autoConnectNext('s', 'process')),
          rbtn('◆', 'Add Decision', () => autoConnectNext('s', 'decision')),
        ),
        grp('Validation',
          rbtn('✅', 'Check Diagram', runValidate, { primary: true }),
          rbtn('🏊', 'Add Swimlane', () => addFlow('swimlane')),
        ),
      );
    } else if (ui.tab === 'view') {
      ribbonBody.append(
        grp('Show',
          rbtn('📏', 'Rulers', () => { ui.showRulers = !ui.showRulers; syncRulers(); renderRibbon(); }, { on: ui.showRulers }),
          rbtn('▦', 'Page Sheet', () => { ui.showPageFrame = !ui.showPageFrame; syncPageFrame(); renderRibbon(); }, { on: ui.showPageFrame }),
          rbtn('◧', 'Shapes Pane', () => studioDock?.openTab('shapes')),
          rbtn('◨', 'Right Pane', () => { ui.rightOpen = !ui.rightOpen; syncRightPane(); renderRibbon(); }, { on: ui.rightOpen }),
        ),
        grp('Zoom',
          rbtn('⛶', 'Fit Window', () => fitView()),
          rbtn('1:1', '100%', () => { board().view.scale = 1; render(); }),
          rbtn('🗺', 'Minimap', () => openRightPane('map'), { on: ui.rightOpen && ui.rightTab === 'map' }),
        ),
      );
    }
  }

  function addQuickProp(k, v) {
    const sel = [...getSelection()].map(itemById).filter((i) => i && (i.type === 'box' || i.type === 'note'));
    if (!sel.length) return setStatus('Select a shape first to add Shape Data.');
    pushUndo();
    for (const it of sel) {
      if (!it.data || typeof it.data !== 'object') it.data = {};
      it.data[k] = v;
    }
    save();
    openRightPane('data');
    setStatus(`Added Shape Data field "${k}".`);
  }

  ribbonShell.append(tabBar, ribbonBody);
  const topbar = document.querySelector('header.topbar');
  if (topbar && topbar.parentNode) {
    topbar.parentNode.insertBefore(ribbonShell, topbar.nextSibling);
  }

  // ------------------------------------------------------- 2. Live Rulers & Page Sheet Frame
  const rulerH = el('canvas', { id: 'vs-ruler-h', height: '20', 'aria-hidden': 'true' });
  const rulerV = el('canvas', { id: 'vs-ruler-v', width: '20', 'aria-hidden': 'true' });
  const rulerCorner = el('div', { id: 'vs-ruler-corner', 'aria-hidden': 'true', text: 'px' });
  stage.append(rulerCorner, rulerH, rulerV);

  const pageSheet = el('div', { id: 'vs-page-sheet', 'aria-hidden': 'true' });
  world.insertBefore(pageSheet, world.firstChild);

  function syncPageFrame() {
    const spec = PAGE_SIZES[ui.pageSize];
    if (!ui.showPageFrame || !spec || !spec.w) {
      pageSheet.hidden = true;
      return;
    }
    pageSheet.hidden = false;
    const w = ui.landscape ? Math.max(spec.w, spec.h) : Math.min(spec.w, spec.h);
    const h = ui.landscape ? Math.min(spec.w, spec.h) : Math.max(spec.w, spec.h);
    pageSheet.style.width = `${w}px`;
    pageSheet.style.height = `${h}px`;
  }

  function syncRulers() {
    rulerH.hidden = !ui.showRulers;
    rulerV.hidden = !ui.showRulers;
    rulerCorner.hidden = !ui.showRulers;
    document.body.classList.toggle('vs-has-rulers', ui.showRulers);
    if (!ui.showRulers) return;
    const b = board();
    if (!b) return;
    const sr = stage.getBoundingClientRect();
    const scale = b.view.scale || 1;
    const step = scale < 0.45 ? 200 : scale < 0.85 ? 100 : 50;

    // Horizontal ruler
    const hw = Math.max(100, Math.round(sr.width - 20));
    if (rulerH.width !== hw) rulerH.width = hw;
    const hctx = rulerH.getContext('2d');
    const dark = b.surface === 'black';
    hctx.clearRect(0, 0, hw, 20);
    hctx.fillStyle = dark ? '#252423' : '#f3f2f1';
    hctx.fillRect(0, 0, hw, 20);
    hctx.strokeStyle = dark ? '#605e5c' : '#a19f9d';
    hctx.fillStyle = dark ? '#c8c6c4' : '#605e5c';
    hctx.font = '9px Segoe UI, system-ui, sans-serif';
    const startX = Math.floor((-b.view.x) / scale / step) * step;
    const endX = Math.ceil((hw - b.view.x) / scale / step) * step;
    for (let wx = startX; wx <= endX; wx += step) {
      const sx = Math.round(wx * scale + b.view.x - 20);
      if (sx < 0 || sx > hw) continue;
      hctx.beginPath(); hctx.moveTo(sx + 0.5, 10); hctx.lineTo(sx + 0.5, 20); hctx.stroke();
      hctx.fillText(String(wx), sx + 3, 9);
    }

    // Vertical ruler
    const vh = Math.max(100, Math.round(sr.height - 20));
    if (rulerV.height !== vh) rulerV.height = vh;
    const vctx = rulerV.getContext('2d');
    vctx.clearRect(0, 0, 20, vh);
    vctx.fillStyle = dark ? '#252423' : '#f3f2f1';
    vctx.fillRect(0, 0, 20, vh);
    vctx.strokeStyle = dark ? '#605e5c' : '#a19f9d';
    vctx.fillStyle = dark ? '#c8c6c4' : '#605e5c';
    vctx.font = '9px Segoe UI, system-ui, sans-serif';
    const startY = Math.floor((-b.view.y) / scale / step) * step;
    const endY = Math.ceil((vh - b.view.y) / scale / step) * step;
    for (let wy = startY; wy <= endY; wy += step) {
      const sy = Math.round(wy * scale + b.view.y - 20);
      if (sy < 0 || sy > vh) continue;
      vctx.beginPath(); vctx.moveTo(10, sy + 0.5); vctx.lineTo(20, sy + 0.5); vctx.stroke();
      vctx.save();
      vctx.translate(8, sy + 3);
      vctx.rotate(-Math.PI / 2);
      vctx.fillText(String(wy), 0, 0);
      vctx.restore();
    }
  }

  // ------------------------------------------------------- 3. Right Visio Task Pane
  const rightPane = el('aside', { id: 'vs-right-pane', 'aria-label': 'Format Shape and Data', hidden: true });
  const rightHead = el('div', { class: 'vs-rp-head' });
  const rightTabs = el('div', { class: 'vs-rp-tabs' });
  const rightBody = el('div', { class: 'vs-rp-body' });
  rightPane.append(rightHead, rightTabs, rightBody);
  stage.append(rightPane);

  function openRightPane(tab) {
    ui.rightTab = tab || ui.rightTab;
    ui.rightOpen = true;
    syncRightPane();
    renderRibbon();
  }

  function syncRightPane() {
    rightPane.hidden = !ui.rightOpen;
    if (!ui.rightOpen) return;
    rightHead.innerHTML = '';
    rightHead.append(
      el('span', { text: ui.rightTab === 'format' ? 'Format Shape' : ui.rightTab === 'data' ? 'Shape Data' : 'Pan & Zoom' }),
      el('button', { type: 'button', class: 'fc-dock-toggle', text: '✕', onclick: () => { ui.rightOpen = false; syncRightPane(); renderRibbon(); } }),
    );
    rightTabs.innerHTML = '';
    [['format', 'Format'], ['data', 'Data'], ['map', 'Minimap']].forEach(([k, lbl]) => {
      rightTabs.append(el('button', {
        type: 'button',
        class: 'fc-pack-tab' + (ui.rightTab === k ? ' on' : ''),
        text: lbl,
        onclick: () => { ui.rightTab = k; syncRightPane(); },
      }));
    });
    renderRightBody();
  }

  function renderRightBody() {
    rightBody.innerHTML = '';
    const sel = [...getSelection()].map(itemById).filter(Boolean);
    const it = sel[0];

    if (ui.rightTab === 'map') {
      const mini = el('canvas', { width: '216', height: '160', class: 'vs-minimap' });
      const b = board();
      const mctx = mini.getContext('2d');
      mctx.fillStyle = b.surface === 'black' ? '#1b1a19' : '#faf9f8';
      mctx.fillRect(0, 0, 216, 160);
      const boxes = b.items.filter((x) => x.w != null && x.h != null);
      let minX = 0, minY = 0, maxX = 1100, maxY = 820;
      for (const x of boxes) {
        minX = Math.min(minX, x.x - 40);
        minY = Math.min(minY, x.y - 40);
        maxX = Math.max(maxX, x.x + x.w + 40);
        maxY = Math.max(maxY, x.y + x.h + 40);
      }
      const sc = Math.min(204 / Math.max(1, maxX - minX), 148 / Math.max(1, maxY - minY));
      for (const x of boxes) {
        mctx.fillStyle = x.fill && x.fill !== 'transparent' ? x.fill : '#d9e2f3';
        mctx.strokeStyle = x.stroke || '#2f5597';
        const rx = 6 + (x.x - minX) * sc;
        const ry = 6 + (x.y - minY) * sc;
        const rw = Math.max(3, x.w * sc);
        const rh = Math.max(2, x.h * sc);
        mctx.fillRect(rx, ry, rw, rh);
        mctx.strokeRect(rx, ry, rw, rh);
      }
      mini.addEventListener('click', (ev) => {
        const mr = mini.getBoundingClientRect();
        const wx = minX + (ev.clientX - mr.left - 6) / sc;
        const wy = minY + (ev.clientY - mr.top - 6) / sc;
        const sr = stage.getBoundingClientRect();
        b.view.x = sr.width / 2 - wx * b.view.scale;
        b.view.y = sr.height / 2 - wy * b.view.scale;
        render();
      });
      rightBody.append(
        mini,
        el('p', { class: 'fc-dock-tip', text: 'Click anywhere on the minimap to jump the canvas there.' }),
      );
      return;
    }

    if (!it) {
      rightBody.append(el('p', { class: 'fc-dock-tip', text: 'Select a shape or note on the canvas to inspect its Size, Position, Style, or Shape Data.' }));
      return;
    }

    if (ui.rightTab === 'format') {
      const numRow = (lbl, key, val) => {
        const inp = el('input', { type: 'number', value: Math.round(Number(val) || 0), class: 'vs-num' });
        inp.addEventListener('change', () => {
          pushUndo();
          it[key] = Number(inp.value) || 0;
          save(); render();
        });
        return el('label', { class: 'vs-field' }, el('span', { text: lbl }), inp);
      };
      const grid = el('div', { class: 'vs-pos-grid' },
        numRow('X', 'x', it.x),
        numRow('Y', 'y', it.y),
        numRow('W', 'w', it.w),
        numRow('H', 'h', it.h),
        numRow('Angle°', 'angle', it.angle || 0),
        numRow('Border', 'strokeWidth', it.strokeWidth || 2.4),
      );
      const holdChk = el('input', { type: 'checkbox', checked: Boolean(it.container) });
      holdChk.addEventListener('change', () => {
        pushUndo();
        it.container = holdChk.checked;
        save(); render();
      });
      rightBody.append(
        el('div', { class: 'fc-sec-title', text: 'Size & Position' }),
        grid,
        it.type === 'box' ? el('label', { class: 'vs-check' }, holdChk, el('span', { text: 'Hold what’s inside (Container)' })) : null,
      );
      return;
    }

    // Shape Data tab
    if (!it.data || typeof it.data !== 'object') it.data = {};
    const list = el('div', { class: 'vs-data-list' });
    for (const [k, v] of Object.entries(it.data)) {
      const valIn = el('input', { type: 'text', value: String(v ?? ''), class: 'vs-data-val' });
      valIn.addEventListener('change', () => {
        pushUndo();
        it.data[k] = valIn.value;
        save();
      });
      const del = el('button', {
        type: 'button', class: 'fc-mini-pill', text: '×',
        onclick: () => { pushUndo(); delete it.data[k]; save(); renderRightBody(); },
      });
      list.append(el('div', { class: 'vs-data-row' }, el('b', { text: k }), valIn, del));
    }
    const keyIn = el('input', { type: 'text', placeholder: 'Field (e.g. IP, Owner)', class: 'vs-num' });
    const newVal = el('input', { type: 'text', placeholder: 'Value', class: 'vs-num' });
    const addBtn = el('button', {
      type: 'button', class: 'fc-action-btn primary', text: '＋ Add Property',
      onclick: () => {
        const k = keyIn.value.trim();
        if (!k) return;
        pushUndo();
        it.data[k] = newVal.value.trim();
        save();
        renderRightBody();
      },
    });
    rightBody.append(
      el('div', { class: 'fc-sec-title', text: `Properties (${it.label || it.shape || it.type})` }),
      list,
      el('div', { class: 'vs-data-add' }, keyIn, newVal, addBtn),
    );
  }

  // Initial sync + observe resize
  renderRibbon();
  syncPageFrame();
  syncRulers();
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => syncRulers()).observe(stage);
  }

  return {
    syncView() {
      syncRulers();
      if (ui.rightOpen && ui.rightTab === 'map') renderRightBody();
    },
    syncSelection() {
      if (ui.rightOpen) renderRightBody();
    },
    downloadVsdx,
    openRightPane,
  };
}
