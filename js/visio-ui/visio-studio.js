// FlowCraft Visio Studio Shell:
// Authentic Microsoft Visio / Office Fluent Ribbon (crisp SVG Office icons, zero emojis),
// Shape Styles gallery, Font controls, Live Rulers, Page Sheet Frame, Right Format/Data/Minimap Pane,
// 6 Visio Themes, 5 Templates, Cycle-Safe Auto-Layout, Process Validator, AutoConnect, and Real .vsdx Export.

import {
  VISIO_THEMES,
  PAGE_SIZES,
  makeTemplateItems,
  autoLayoutItems,
  validateDiagram,
} from './themes-templates.js?v=1';
import { exportVsdxBytes } from './vsdx-export.js?v=1';

// Crisp monochrome Microsoft Office Fluent SVG icon paths (20x20 viewBox)
const ICO = {
  pointer: '<path d="M5 3l10 6.5-4.3 1.1-2.2 4.4z"/>',
  connector: '<path d="M4 5h5v10h7"/><path d="M13.5 12.5L16 15l-2.5 2.5"/>',
  text: '<path d="M4 5h12M10 5v11M7 16h6"/>',
  rect: '<rect x="3.5" y="5" width="13" height="10" rx="1.5"/>',
  line: '<path d="M4 16L16 4"/><circle cx="4" cy="16" r="1.4"/><circle cx="16" cy="4" r="1.4"/>',
  pen: '<path d="M4 16l1.4-4.2 7.2-7.2 2.8 2.8-7.2 7.2z"/>',
  fill: '<path d="M4 11l6-6 5 5-6 6z"/><path d="M15.5 12.5c1 1.3 1.5 2.2 1.5 3a1.5 1.5 0 0 1-3 0c0-.8.5-1.7 1.5-3z"/>',
  pan: '<path d="M7 10V5.5a1 1 0 0 1 2 0V9M9 9V4.8a1 1 0 0 1 2 0V9M11 9V6a1 1 0 0 1 2 0v5c0 3-1.7 5-4.4 5-1.8 0-3-1-4-2.5l-1-1.7a1 1 0 0 1 1.7-1.1l1.2 1.3"/>',
  undo: '<path d="M7.5 4.5L3.5 8.5l4 4"/><path d="M4 8.5h7a4.5 4.5 0 0 1 4.5 4.5v2"/>',
  redo: '<path d="M12.5 4.5l4 4-4 4"/><path d="M16 8.5H9A4.5 4.5 0 0 0 4.5 13v2"/>',
  dup: '<rect x="3.5" y="3.5" width="8.5" height="8.5" rx="1"/><rect x="8" y="8" width="8.5" height="8.5" rx="1"/>',
  del: '<path d="M4.5 6h11M8 6V4h4v2M6 6l.8 10h6.4L14 6"/>',
  alignL: '<path d="M4 3.5v13M7 6h9v3H7zM7 11h6v3H7z"/>',
  alignC: '<path d="M10 3.5v13M5 6h10v3H5zM6.5 11h7v3h-7z"/>',
  alignT: '<path d="M3.5 4h13M6 7h3v9H6zM11 7h3v6h-3z"/>',
  alignM: '<path d="M3.5 10h13M6 5h3v10H6zM11 6.5h3v7h-3z"/>',
  distH: '<path d="M4 4v12M16 4v12M8.5 6.5h3v7h-3z"/>',
  distV: '<path d="M4 4h12M4 16h12M6.5 8.5h7v3h-7z"/>',
  size: '<rect x="3.5" y="4.5" width="6" height="5" rx="1"/><rect x="10.5" y="10.5" width="6" height="5" rx="1"/><path d="M9.5 7h4v3.5"/>',
  front: '<rect x="8" y="3.5" width="8.5" height="8.5" rx="1"/><path d="M8 12H4.5V8.5"/>',
  back: '<rect x="3.5" y="8" width="8.5" height="8.5" rx="1"/><path d="M12 8h3.5v3.5"/>',
  format: '<rect x="3.5" y="3.5" width="13" height="13" rx="2"/><path d="M11 3.5v13"/>',
  open: '<path d="M3 6.5h5l1.5 2H17v8H3z"/>',
  save: '<path d="M4 3.5h9.5l3 3v10H4z"/><path d="M7 3.5v4.5h6V3.5M7 12h6v4.5H7z"/>',
  svg: '<path d="M4 15L9 5l3 6 4-4v8z"/>',
  png: '<rect x="3.5" y="4.5" width="13" height="11" rx="1.5"/><path d="M4.5 13l3.5-3.5 2.5 2.5 2.5-2.5 2.5 3.5"/>',
  print: '<path d="M6 7V3.5h8V7M5 13.5H3.5v-5h13v5H15M6 11.5h8v5H6z"/>',
  flow: '<rect x="3" y="3.5" width="6" height="4" rx="1"/><path d="M10 10l4 2.5-4 2.5-4-2.5z"/><path d="M6 7.5v5"/>',
  swim: '<rect x="3" y="4" width="14" height="12" rx="1"/><path d="M3 8h14M3 12h14"/>',
  net: '<circle cx="10" cy="5.5" r="2"/><circle cx="5" cy="14.5" r="2"/><circle cx="15" cy="14.5" r="2"/><path d="M9 7.2L6 12.8M11 7.2l3 5.6"/>',
  org: '<rect x="7" y="3.5" width="6" height="3.5" rx="1"/><rect x="3" y="13" width="5" height="3.5" rx="1"/><rect x="12" y="13" width="5" height="3.5" rx="1"/><path d="M10 7v3M5.5 10h9M5.5 10v3M14.5 10v3"/>',
  uml: '<rect x="4" y="3.5" width="12" height="13" rx="1"/><path d="M4 7.5h12M4 12h12"/>',
  page: '<path d="M5 3.5h7l3.5 3.5v9.5H5z"/><path d="M12 3.5V7h3.5"/>',
  layoutTB: '<rect x="7.5" y="3" width="5" height="3.5" rx="1"/><rect x="3" y="13.5" width="5" height="3.5" rx="1"/><rect x="12" y="13.5" width="5" height="3.5" rx="1"/><path d="M10 6.5v3.5M5.5 10h9M5.5 10v3.5M14.5 10v3.5"/>',
  layoutLR: '<rect x="3" y="7.5" width="3.5" height="5" rx="1"/><rect x="13.5" y="3" width="3.5" height="5" rx="1"/><rect x="13.5" y="12" width="3.5" height="5" rx="1"/><path d="M6.5 10h3.5M10 5.5v9M10 5.5h3.5M10 14.5h3.5"/>',
  data: '<ellipse cx="10" cy="5.5" rx="6" ry="2.2"/><path d="M4 5.5v9c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2v-9M4 10c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2"/>',
  check: '<circle cx="10" cy="10" r="6.5"/><path d="M7 10.2l2.1 2.1 4-4.2"/>',
  stepR: '<rect x="3" y="7" width="6" height="6" rx="1"/><path d="M9 10h7.5M14 7.5L16.5 10 14 12.5"/>',
  stepD: '<rect x="7" y="3" width="6" height="6" rx="1"/><path d="M10 9v7.5M7.5 14L10 16.5 12.5 14"/>',
  ruler: '<rect x="3.5" y="6.5" width="13" height="7" rx="1"/><path d="M6.5 6.5v3M9.5 6.5v2M12.5 6.5v3"/>',
  fit: '<path d="M4 8V4h4M12 4h4v4M16 12v4h-4M8 16H4v-4"/>',
  map: '<rect x="3.5" y="4.5" width="13" height="11" rx="1.5"/><rect x="6" y="7" width="5" height="4" rx="0.5"/>',
  shapes: '<rect x="3.5" y="4" width="5.5" height="5.5" rx="1"/><circle cx="13.5" cy="13" r="3"/>',
  star: '<path d="M10 3.5l2 4.2 4.5.6-3.3 3.2.8 4.5L10 13.8 6 16l.8-4.5-3.3-3.2 4.5-.6z"/>',
  layers: '<path d="M10 3.5L16.5 7 10 10.5 3.5 7zM3.5 10.5L10 14l6.5-3.5M3.5 14L10 17.5 16.5 14"/>',
  theme: '<circle cx="10" cy="10" r="6.5"/><path d="M10 3.5v13a6.5 6.5 0 0 0 0-13z" fill="currentColor"/>',
  rotate: '<path d="M15.5 8.5A6 6 0 1 0 16 12"/><path d="M15.5 4.5v4h-4"/>',
  comment: '<path d="M3.5 4.5h13v8.5h-7l-3.5 3v-3h-2.5z"/>',
  commit: '<path d="M5 10.5l3.5 3.5L15.5 6.5"/><path d="M4 16h12"/>',
  image: '<rect x="3" y="4" width="14" height="12" rx="1.5"/><circle cx="7.5" cy="8" r="1.4"/><path d="M3.5 14l3.5-3.5 2.5 2.5 3-3 4 4"/>',
  linkUrl: '<path d="M8.5 11.5l3-3"/><path d="M7 13l-1.5 1.5a2.5 2.5 0 0 1-3.5-3.5L3.5 9.5"/><path d="M13 7l1.5-1.5a2.5 2.5 0 0 1 3.5 3.5L16.5 10.5"/>',
  copyImg: '<rect x="5" y="5" width="10" height="11" rx="1.5"/><path d="M7.5 5V3.5h5V5"/>',
  chain: '<circle cx="4.5" cy="10" r="2"/><circle cx="15.5" cy="10" r="2"/><path d="M6.5 10h7M11.5 7.5L14 10l-2.5 2.5"/>',
  curved: '<path d="M4 15C4 6 16 14 16 5"/><path d="M13.5 5H16v2.5"/>',
  badge: '<rect x="3" y="6.5" width="14" height="7" rx="3.5"/><circle cx="6.5" cy="10" r="1.2" fill="currentColor"/><path d="M9.5 10h4.5"/>',
};

function svgIco(name) {
  const d = ICO[name] || ICO.rect;
  const wrap = document.createElement('span');
  wrap.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">${d}</svg>`;
  return wrap.firstChild;
}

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

const SHAPE_STYLES = [
  { name: 'Classic Blue', fill: '#d9e2f3', stroke: '#2f5597', ink: '#1f2d4a' },
  { name: 'Accent Blue', fill: '#3955a3', stroke: '#2b4182', ink: '#ffffff' },
  { name: 'Soft Green', fill: '#e8f5e9', stroke: '#107c10', ink: '#1b3a1b' },
  { name: 'Warm Amber', fill: '#fff2cc', stroke: '#bf9000', ink: '#3b2f05' },
  { name: 'Coral Accent', fill: '#fbe5d6', stroke: '#c55a11', ink: '#3d1c00' },
  { name: 'Outline Only', fill: 'transparent', stroke: '#2f5597', ink: '#1f2d4a' },
];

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
    exportSelection,
    boardPng,
    openImageFile,
    linkImage,
    openBoardFile,
    saveBoardJson,
    newBoard,
    setStatus,
    duplicateSelection,
    deleteSelection,
    reorderSelection,
    shapePacks = [],
    allShapes = {},
    setSheet,
    toggleSheet,
    copySelectionToSheet,
    moveSelectionToSheet,
    commitSheetToBoard,
    carrySheetToHolder,
  } = api;

  const ui = {
    tab: 'home',
    ribbonCollapsed: false,
    showRulers: true,
    showPageFrame: true,
    pageSize: 'letter',
    landscape: true,
    rightOpen: false,
    rightTab: 'format',
    touchMode: false,
    showAutoConnect: true,
    showDataBadges: true,
  };

  document.body.classList.add('visio-studio');

  // ------------------------------------------------------- 0. Touch / Slim Desktop Mode Toggle
  function readSavedTouch() {
    try {
      const saved = localStorage.getItem('flowcraft.touch');
      if (saved === '1') return true;
      if (saved === '0') return false;
    } catch {}
    return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches && window.innerWidth <= 900);
  }
  ui.touchMode = readSavedTouch();

  const touchBtn = el('button', {
    type: 'button',
    id: 'vs-touch-toggle',
    'aria-pressed': String(ui.touchMode),
    title: 'Toggle Touch Mode (spacious touch controls vs. slim desktop ribbon)',
    onclick: () => setTouchMode(!ui.touchMode),
  },
    el('span', { class: 'vs-touch-dot', 'aria-hidden': 'true' }),
    el('span', { text: 'TOUCH' }),
  );

  function setTouchMode(on, silent = false) {
    ui.touchMode = Boolean(on);
    document.body.classList.toggle('vs-touch', ui.touchMode);
    touchBtn.classList.toggle('on', ui.touchMode);
    touchBtn.setAttribute('aria-pressed', String(ui.touchMode));
    try { localStorage.setItem('flowcraft.touch', ui.touchMode ? '1' : '0'); } catch {}
    requestAnimationFrame(() => {
      updateRibbonArrows();
      updateTabArrows();
      syncRulers();
    });
    if (!silent) setStatus(ui.touchMode ? 'Touch Mode ON — spacious touch controls enabled.' : 'Touch Mode OFF — slim desktop Office ribbon enabled.');
  }

  // ------------------------------------------------------- 1. Office Menu Bar + Ribbon (< > Scroll Chevrons, No Scrollbars)
  const ribbonShell = el('section', { id: 'vs-ribbon-shell', 'aria-label': 'Visio Ribbon' });
  const tabBarWrap = el('div', { id: 'vs-tabbar-wrap' });
  const tabPrev = el('button', { type: 'button', id: 'vs-tab-prev', class: 'vs-tab-scroll', 'aria-label': 'Scroll tabs left', text: '‹', hidden: true });
  const tabNext = el('button', { type: 'button', id: 'vs-tab-next', class: 'vs-tab-scroll', 'aria-label': 'Scroll tabs right', text: '›', hidden: true });
  const tabBar = el('nav', { id: 'vs-tabbar', role: 'tablist', 'aria-label': 'Office menu tabs' });
  tabBarWrap.append(tabPrev, tabBar, tabNext);

  const ribbonWrap = el('div', { id: 'vs-ribbon-wrap' });
  const ribPrev = el('button', { type: 'button', id: 'vs-rib-prev', class: 'vs-scroll-btn prev', 'aria-label': 'Scroll ribbon left', text: '‹', hidden: true });
  const ribNext = el('button', { type: 'button', id: 'vs-rib-next', class: 'vs-scroll-btn next', 'aria-label': 'Scroll ribbon right', text: '›', hidden: true });
  const ribbonBody = el('div', { id: 'vs-ribbon', role: 'toolbar', 'aria-label': 'Ribbon commands' });
  ribbonWrap.append(ribPrev, ribbonBody, ribNext);

  function wireScrollChevrons(scroller, prevBtn, nextBtn, step) {
    const update = () => {
      const overflow = scroller.scrollWidth - scroller.clientWidth > 4;
      prevBtn.hidden = !overflow || scroller.scrollLeft <= 2;
      nextBtn.hidden = !overflow || scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2;
    };
    prevBtn.addEventListener('click', () => {
      scroller.scrollBy({ left: -step, behavior: 'smooth' });
      setTimeout(update, 260);
    });
    nextBtn.addEventListener('click', () => {
      scroller.scrollBy({ left: step, behavior: 'smooth' });
      setTimeout(update, 260);
    });
    scroller.addEventListener('scroll', update, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(update).observe(scroller);
    }
    window.addEventListener('resize', update, { passive: true });
    return update;
  }

  const updateRibbonArrows = wireScrollChevrons(ribbonBody, ribPrev, ribNext, 240);
  const updateTabArrows = wireScrollChevrons(tabBar, tabPrev, tabNext, 160);

  const TABS = [
    ['file', 'File'],
    ['home', 'Home'],
    ['insert', 'Insert'],
    ['design', 'Design'],
    ['data', 'Data'],
    ['process', 'Process'],
    ['review', 'Review'],
    ['view', 'View'],
  ];

  function rotateSelection(delta = 90) {
    const sel = [...getSelection()].map(itemById).filter((i) => i && (i.type === 'box' || i.type === 'note' || i.type === 'text' || i.type === 'image'));
    if (!sel.length) return setStatus('Select a shape or note to rotate.');
    pushUndo();
    for (const it of sel) {
      it.angle = (((Number(it.angle) || 0) + delta) % 360 + 360) % 360;
    }
    save();
    render();
    setStatus(`Rotated selection ${delta > 0 ? '+' : ''}${delta}°.`);
  }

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

  function applyShapeStyle(st) {
    const items = [...getSelection()].map(itemById).filter((i) => i && i.type === 'box');
    if (!items.length) return setStatus('Select one or more shapes to apply a Visio style.');
    pushUndo();
    for (const it of items) {
      it.fill = st.fill;
      it.stroke = st.stroke;
      it.ink = st.ink;
      delete it.color;
      delete it.material;
    }
    save();
    render();
    setStatus(`Applied style: ${st.name}.`);
  }

  function styleSelectedText(patch) {
    const items = [...getSelection()].map(itemById).filter((i) => i && ['box', 'note', 'text'].includes(i.type));
    if (!items.length) return setStatus('Select a shape or note to format its text.');
    pushUndo();
    for (const it of items) {
      if (patch.toggleBold) it.fontWeight = it.fontWeight === 700 ? 400 : 700;
      if (patch.toggleItalic) it.fontStyle = it.fontStyle === 'italic' ? '' : 'italic';
      if (patch.toggleUnderline) it.underline = !it.underline;
      if (patch.sizeDelta) {
        const cur = Number(it.fontSize || it.size || 14);
        const next = Math.max(9, Math.min(48, cur + patch.sizeDelta));
        if (it.type === 'text') it.size = next;
        else it.fontSize = next;
      }
      if (patch.align) it.align = patch.align;
    }
    save();
    render();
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
    setStatus(`Loaded Visio template: ${tpl.name}.`);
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
    const sel = [...getSelection()].map(itemById).filter((it) => it && (it.type === 'box' || it.type === 'note' || it.type === 'image'));
    const src = sel[0];
    if (!src) {
      addFlow(shape);
      return;
    }
    const b = board();
    const scx = src.x + (src.w || 160) / 2;
    const scy = src.y + (src.h || 68) / 2;
    const opp = { n: 's', s: 'n', e: 'w', w: 'e' }[dir] || 'w';

    // Check if an existing unlinked shape already lies in that direction (Visio smart connect!)
    let bestTarget = null;
    let bestDist = 420;
    for (const cand of b.items) {
      if (cand.id === src.id || (cand.type !== 'box' && cand.type !== 'note' && cand.type !== 'image')) continue;
      if (cand.container) continue;
      const ccx = cand.x + (cand.w || 160) / 2;
      const ccy = cand.y + (cand.h || 68) / 2;
      const dx = ccx - scx;
      const dy = ccy - scy;
      const aligned =
        (dir === 'e' && dx > 40 && Math.abs(dy) < Math.max(90, dx * 0.7)) ||
        (dir === 'w' && dx < -40 && Math.abs(dy) < Math.max(90, -dx * 0.7)) ||
        (dir === 's' && dy > 40 && Math.abs(dx) < Math.max(90, dy * 0.7)) ||
        (dir === 'n' && dy < -40 && Math.abs(dx) < Math.max(90, -dy * 0.7));
      if (!aligned) continue;
      const dist = Math.hypot(dx, dy);
      const alreadyLinked = b.items.some((a) => a.type === 'arrow' && ((a.from === src.id && a.to === cand.id) || (a.from === cand.id && a.to === src.id)));
      if (!alreadyLinked && dist < bestDist) {
        bestDist = dist;
        bestTarget = cand;
      }
    }

    pushUndo();
    if (bestTarget) {
      addItem({
        id: uid(),
        type: 'arrow',
        from: src.id,
        fromPort: dir,
        to: bestTarget.id,
        toPort: opp,
        line: 'orthogonal',
        color: src.stroke || '#2f5597',
      });
      setSelection([bestTarget.id]);
      save();
      render();
      setStatus(`Connected to ${bestTarget.label || bestTarget.text || 'shape'}.`);
      return;
    }

    const w = shape === 'decision' ? 140 : (src.w || 160);
    const h = shape === 'decision' ? 92 : (src.h || 68);
    const gap = 80;
    let x = src.x + Math.round(((src.w || 160) - w) / 2);
    let y = src.y + Math.round(((src.h || 68) - h) / 2);
    if (dir === 'e') x = src.x + (src.w || 160) + gap;
    else if (dir === 'w') x = src.x - w - gap;
    else if (dir === 's') y = src.y + (src.h || 68) + gap;
    else if (dir === 'n') y = src.y - h - gap;

    const next = {
      id: uid(),
      type: 'box',
      shape: src.type === 'box' && shape === 'process' ? (src.shape || 'process') : shape,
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
      toPort: opp,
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

  function linkSelectedChain() {
    const items = [...getSelection()].map(itemById).filter((it) => it && (it.type === 'box' || it.type === 'note' || it.type === 'image'));
    if (items.length < 2) return setStatus('Select 2 or more shapes, notes, or images to link them in sequence.');
    const spanX = Math.max(...items.map((i) => i.x)) - Math.min(...items.map((i) => i.x));
    const spanY = Math.max(...items.map((i) => i.y)) - Math.min(...items.map((i) => i.y));
    const horizontal = spanX >= spanY;
    items.sort((a, b) => (horizontal ? (a.x - b.x || a.y - b.y) : (a.y - b.y || a.x - b.x)));
    const b = board();
    pushUndo();
    let created = 0;
    for (let i = 0; i < items.length - 1; i++) {
      const a = items[i];
      const c = items[i + 1];
      const exists = b.items.some((x) => x.type === 'arrow' && ((x.from === a.id && x.to === c.id) || (x.from === c.id && x.to === a.id)));
      if (exists) continue;
      const dx = (c.x + (c.w || 120) / 2) - (a.x + (a.w || 120) / 2);
      const dy = (c.y + (c.h || 60) / 2) - (a.y + (a.h || 60) / 2);
      const fromPort = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'e' : 'w') : (dy >= 0 ? 's' : 'n');
      const toPort = { e: 'w', w: 'e', s: 'n', n: 's' }[fromPort];
      addItem({
        id: uid(),
        type: 'arrow',
        from: a.id,
        fromPort,
        to: c.id,
        toPort,
        line: 'orthogonal',
        color: a.stroke || '#2f5597',
      });
      created += 1;
    }
    save();
    render();
    setStatus(created ? `Linked ${created} connector${created === 1 ? '' : 's'} across ${items.length} objects.` : 'Selected objects are already linked.');
  }

  function setConnectorRouting(mode) {
    const b = board();
    const selArrows = [...getSelection()].map(itemById).filter((i) => i && i.type === 'arrow');
    const targets = selArrows.length ? selArrows : b.items.filter((i) => i.type === 'arrow');
    if (!targets.length) return setStatus('No connectors on this page to restyle.');
    pushUndo();
    for (const a of targets) {
      a.line = mode;
    }
    save();
    render();
    setStatus(`Set ${targets.length} connector${targets.length === 1 ? '' : 's'} to ${mode} routing.`);
  }

  async function copyDiagramPng() {
    if (!boardPng) return setStatus('PNG export not available.');
    try {
      const png = await boardPng();
      const res = await fetch(png.dataUrl);
      const blob = await res.blob();
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setStatus(`Copied ${png.width}×${png.height} diagram PNG to clipboard.`);
      } else {
        exportPng?.();
        setStatus('Clipboard image API unavailable — downloaded PNG instead.');
      }
    } catch {
      setStatus('Could not copy diagram PNG (board may be empty or clipboard blocked).');
    }
  }

  function printDiagram() {
    fitView();
    setStatus('Preparing clean full-page Visio print…');
    setTimeout(() => window.print(), 120);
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
      setStatus('Diagram check passed — all shapes connected and decision branches labelled.');
    } else {
      setStatus(`${issues.length} diagram issue${issues.length > 1 ? 's' : ''}: ${issues[0]}`);
      window.alert(`FlowCraft Diagram Check (${issues.length} issue${issues.length > 1 ? 's' : ''}):\n\n• ${issues.join('\n• ')}`);
    }
  }

  function grp(title, ...items) {
    return el('div', { class: 'vs-group' },
      el('div', { class: 'vs-group-btns' }, ...items),
      el('div', { class: 'vs-group-lbl', text: title }),
    );
  }

  function rbtn(icoName, lbl, onclick, opts = {}) {
    return el('button', {
      type: 'button',
      class: 'vs-rbtn' + (opts.on ? ' on' : '') + (opts.primary ? ' primary' : ''),
      title: opts.tip || lbl,
      onclick,
    },
      svgIco(icoName),
      el('span', { class: 'vs-rlbl', text: lbl }),
    );
  }

  function sbtn(icoName, lbl, onclick, opts = {}) {
    return el('button', {
      type: 'button',
      class: 'vs-sbtn' + (opts.on ? ' on' : ''),
      title: opts.tip || lbl,
      onclick,
    },
      icoName ? svgIco(icoName) : null,
      el('span', { text: lbl }),
    );
  }

  function stack(...btns) {
    return el('div', { class: 'vs-stack' }, ...btns);
  }

  function renderRibbon() {
    tabBar.innerHTML = '';
    for (const [id, lbl] of TABS) {
      tabBar.append(el('button', {
        type: 'button',
        role: 'tab',
        'aria-selected': String(ui.tab === id && !ui.ribbonCollapsed),
        class: 'vs-tab' + (id === 'file' ? ' is-file' : '') + (ui.tab === id && !ui.ribbonCollapsed ? ' on' : ''),
        text: lbl,
        onclick: () => {
          if (ui.tab === id && !ui.ribbonCollapsed) ui.ribbonCollapsed = true;
          else { ui.tab = id; ui.ribbonCollapsed = false; }
          renderRibbon();
        },
      }));
    }
    tabBar.append(
      el('span', { class: 'vs-tab-spacer' }),
      el('button', {
        type: 'button',
        class: 'vs-tab-collapse',
        title: ui.ribbonCollapsed ? 'Expand Ribbon' : 'Collapse Ribbon',
        text: ui.ribbonCollapsed ? '▾ Ribbon' : '▴',
        onclick: () => { ui.ribbonCollapsed = !ui.ribbonCollapsed; renderRibbon(); },
      }),
    );

    ribbonWrap.hidden = ui.ribbonCollapsed;
    ribbonBody.innerHTML = '';
    if (ui.ribbonCollapsed) {
      requestAnimationFrame(updateTabArrows);
      return;
    }

    if (ui.tab === 'file') {
      ribbonBody.append(
        grp('New from Template',
          rbtn('flow', 'Flowchart', () => loadTemplate('flowchart')),
          rbtn('swim', 'Swimlanes', () => loadTemplate('swimlane')),
          rbtn('net', 'Network', () => loadTemplate('network')),
          rbtn('org', 'Org Chart', () => loadTemplate('orgchart')),
          rbtn('uml', 'UML Arch', () => loadTemplate('uml')),
        ),
        grp('Open & Save',
          rbtn('open', 'Open .vsdx', () => openBoardFile(), { tip: 'Open a Visio (.vsdx) or FlowCraft JSON file' }),
          rbtn('save', 'Save .vsdx', downloadVsdx, { primary: true, tip: 'Export real Microsoft Visio (.vsdx) drawing' }),
          stack(
            sbtn('page', 'Save JSON', () => saveBoardJson()),
            sbtn('image', 'Import Image', () => openImageFile?.(), { tip: 'Import PNG, JPG, SVG, or WebP picture' }),
          ),
        ),
        grp('Export & Print',
          rbtn('svg', 'Export SVG', () => exportSvg()),
          rbtn('png', 'Export PNG', () => exportPng()),
          stack(
            sbtn('copyImg', 'Copy PNG', copyDiagramPng, { tip: 'Copy crisp diagram PNG to clipboard' }),
            sbtn('png', 'Selection PNG', () => exportSelection?.(), { tip: 'Export only selected shapes as PNG' }),
          ),
          rbtn('print', 'Print / PDF', printDiagram, { tip: 'Clean full-page print or Save as PDF (Ctrl+P)' }),
        ),
      );
    } else if (ui.tab === 'home') {
      const gallery = el('div', { class: 'vs-style-gallery', 'aria-label': 'Shape Styles' },
        ...SHAPE_STYLES.map((st) => el('button', {
          type: 'button',
          class: 'vs-style-chip',
          title: st.name,
          text: st.fill === 'transparent' ? '∅' : 'Aa',
          style: `background:${st.fill === 'transparent' ? 'transparent' : st.fill};border-color:${st.stroke};color:${st.ink}`,
          onclick: () => applyShapeStyle(st),
        })),
      );

      ribbonBody.append(
        grp('Clipboard',
          rbtn('undo', 'Undo', () => undo()),
          rbtn('redo', 'Redo', () => redo()),
          stack(
            sbtn('dup', 'Duplicate', () => duplicateSelection()),
            sbtn('del', 'Delete', () => deleteSelection()),
          ),
        ),
        grp('Tools',
          rbtn('pointer', 'Pointer', () => setTool('select'), { tip: 'Pointer Tool (V)' }),
          rbtn('connector', 'Connector', () => setTool('link'), { tip: 'Visio Orthogonal Connector (L)' }),
          rbtn('chain', 'Link Chain', linkSelectedChain, { tip: 'Connect 2+ selected shapes, notes, or images in sequence' }),
          rbtn('text', 'Text', () => setTool('write'), { tip: 'Text Tool (W)' }),
          stack(
            sbtn('line', 'Line', () => setTool('rule')),
            sbtn('pen', 'Draw', () => setTool('pen')),
          ),
          stack(
            sbtn('fill', 'Fill', () => setTool('fill')),
            sbtn('pan', 'Pan', () => setTool('pan')),
          ),
        ),
        grp('Font',
          stack(
            sbtn(null, 'B', () => styleSelectedText({ toggleBold: true }), { tip: 'Bold' }),
            sbtn(null, 'I', () => styleSelectedText({ toggleItalic: true }), { tip: 'Italic' }),
          ),
          stack(
            sbtn(null, 'A+', () => styleSelectedText({ sizeDelta: 2 }), { tip: 'Increase Font Size' }),
            sbtn(null, 'A−', () => styleSelectedText({ sizeDelta: -2 }), { tip: 'Decrease Font Size' }),
          ),
          stack(
            sbtn(null, 'U', () => styleSelectedText({ toggleUnderline: true }), { tip: 'Underline' }),
            sbtn(null, 'Center', () => styleSelectedText({ align: 'center' }), { tip: 'Center Text' }),
          ),
        ),
        grp('Shape Styles',
          gallery,
          rbtn('format', 'Format', () => openRightPane('format'), { on: ui.rightOpen && ui.rightTab === 'format' }),
        ),
        grp('Arrange',
          stack(
            sbtn('alignL', 'Align Left', () => runArrange('align', 'left')),
            sbtn('alignC', 'Align Center', () => runArrange('align', 'center')),
          ),
          stack(
            sbtn('alignT', 'Align Top', () => runArrange('align', 'top')),
            sbtn('alignM', 'Align Middle', () => runArrange('align', 'middle')),
          ),
          stack(
            sbtn('distH', 'Distribute H', () => runArrange('dist', 'h')),
            sbtn('distV', 'Distribute V', () => runArrange('dist', 'v')),
          ),
          stack(
            sbtn('size', 'Match Size', () => runArrange('match', 'both')),
            sbtn('rotate', 'Rotate 90°', () => rotateSelection(90)),
          ),
          stack(
            sbtn('front', 'Bring Front', () => reorderSelection('front')),
            sbtn('back', 'Send Back', () => reorderSelection('back')),
          ),
        ),
      );
    } else if (ui.tab === 'insert') {
      ribbonBody.append(
        grp('Diagram Parts',
          rbtn('swim', 'Swimlane', () => addFlow('swimlane')),
          rbtn('rect', 'Container', () => addMaterial('frame')),
          rbtn('shapes', 'Shapes', () => studioDock?.openTab('shapes')),
          rbtn('star', 'My Holder', () => studioDock?.openTab('holder')),
        ),
        grp('Pictures & Media',
          rbtn('image', 'Picture', () => openImageFile?.(), { tip: 'Insert image file (PNG, JPG, SVG, WebP)' }),
          rbtn('linkUrl', 'Image URL', () => linkImage?.(), { tip: 'Insert image from web URL' }),
        ),
        grp('Papers & Overlays',
          rbtn('page', 'Tracing', () => addMaterial('tracing')),
          rbtn('layers', 'Clear Film', () => addMaterial('film')),
          stack(
            sbtn('page', 'Index Card', () => addMaterial('indexCard')),
            sbtn('rect', 'Sticky Note', () => addMaterial('note')),
          ),
        ),
        grp('Studio Trays',
          stack(
            sbtn('pen', 'Pens & Tools', () => studioDock?.openTab('pens')),
            sbtn('fill', '32 Colors', () => studioDock?.openTab('colors')),
          ),
          stack(
            sbtn('connector', 'Lines', () => studioDock?.openTab('lines')),
            sbtn('page', 'New Page', () => newBoard()),
          ),
        ),
      );
    } else if (ui.tab === 'design') {
      ribbonBody.append(
        grp('Themes',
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
          rbtn('page', PAGE_SIZES[ui.pageSize].name.split(' ')[0], () => {
            const keys = Object.keys(PAGE_SIZES);
            ui.pageSize = keys[(keys.indexOf(ui.pageSize) + 1) % keys.length];
            syncPageFrame();
            renderRibbon();
            setStatus(`Page size: ${PAGE_SIZES[ui.pageSize].name}`);
          }),
          stack(
            sbtn('rect', ui.landscape ? 'Landscape' : 'Portrait', () => {
              ui.landscape = !ui.landscape;
              syncPageFrame();
              renderRibbon();
            }),
            sbtn('theme', board().surface === 'black' ? 'Dark Theme' : 'Light Theme', () => {
              setSurface(board().surface === 'black' ? 'white' : 'black');
              renderRibbon();
            }),
          ),
        ),
        grp('Layout',
          rbtn('layoutTB', 'Top-Down', () => runAutoLayout('TB')),
          rbtn('layoutLR', 'Left-Right', () => runAutoLayout('LR')),
        ),
        grp('Connectors',
          rbtn('connector', 'Orthogonal', () => setConnectorRouting('orthogonal'), { tip: 'Right-angle Visio orthogonal connectors' }),
          stack(
            sbtn('line', 'Straight', () => setConnectorRouting('straight')),
            sbtn('curved', 'Curved', () => setConnectorRouting('curved')),
          ),
        ),
      );
    } else if (ui.tab === 'data') {
      ribbonBody.append(
        grp('Shape Data',
          rbtn('data', 'Data Pane', () => openRightPane('data'), { on: ui.rightOpen && ui.rightTab === 'data' }),
          rbtn('badge', 'Data Badges', () => { ui.showDataBadges = !ui.showDataBadges; syncDataBadges(); renderRibbon(); }, { on: ui.showDataBadges, tip: 'Show Visio Data Graphics badges on shapes with Shape Data' }),
          rbtn('save', 'Export CSV', exportShapeDataCsv),
        ),
        grp('Quick Properties',
          stack(
            sbtn('net', '+ IP Address', () => addQuickProp('IP', '192.168.43.8')),
            sbtn('org', '+ Owner', () => addQuickProp('Owner', 'Team')),
          ),
          stack(
            sbtn('check', '+ Status', () => addQuickProp('Status', 'Active')),
            sbtn('page', '+ Notes', () => addQuickProp('Notes', '')),
          ),
        ),
      );
    } else if (ui.tab === 'process') {
      ribbonBody.append(
        grp('AutoConnect',
          rbtn('stepR', 'Add Step →', () => autoConnectNext('e', 'process')),
          rbtn('stepD', 'Add Step ↓', () => autoConnectNext('s', 'process')),
          rbtn('flow', 'Decision ↓', () => autoConnectNext('s', 'decision')),
          rbtn('chain', 'Link Chain', linkSelectedChain, { tip: 'Connect 2+ selected objects in sequence' }),
        ),
        grp('Diagram Validation',
          rbtn('check', 'Check Diagram', runValidate, { primary: true }),
          rbtn('swim', 'Swimlane', () => addFlow('swimlane')),
        ),
      );
    } else if (ui.tab === 'review') {
      const b = board();
      const activeSheet = b?.sheet || 'base';
      ribbonBody.append(
        grp('Comments',
          rbtn('comment', 'Callout', () => addFlow('callout')),
          rbtn('rect', 'Sticky Note', () => addMaterial('note')),
        ),
        grp('Tracing Paper & Film',
          rbtn('page', 'Tracing Paper', () => {
            if (toggleSheet) toggleSheet('tracing', true);
            if (setSheet) setSheet('tracing');
            renderRibbon();
          }, { on: activeSheet === 'tracing', tip: 'Sketch review feedback on Tracing Paper without altering the main board' }),
          rbtn('layers', 'Clear Film', () => {
            if (toggleSheet) toggleSheet('film', true);
            if (setSheet) setSheet('film');
            renderRibbon();
          }, { on: activeSheet === 'film', tip: 'Overlay annotations on Clear Film' }),
          rbtn('rect', 'Base Board', () => {
            if (setSheet) setSheet('base');
            renderRibbon();
          }, { on: activeSheet === 'base' }),
        ),
        grp('Commit to Board',
          stack(
            sbtn('dup', 'Copy → Board', () => copySelectionToSheet?.('base'), { tip: 'Copy selected overlay items onto the main board' }),
            sbtn('commit', 'Move → Board', () => moveSelectionToSheet?.('base'), { tip: 'Move selected overlay items onto the main board' }),
          ),
          stack(
            sbtn('check', 'Commit Sheet', () => commitSheetToBoard?.(activeSheet !== 'base' ? activeSheet : 'tracing', 'copy'), { tip: 'Copy all items on the current overlay sheet onto the board' }),
            sbtn('star', 'Carry Sheet', () => carrySheetToHolder?.(activeSheet !== 'base' ? activeSheet : 'tracing'), { tip: 'Save overlay sheet into My Holder to reuse on other boards' }),
          ),
        ),
      );
    } else if (ui.tab === 'view') {
      ribbonBody.append(
        grp('Show',
          rbtn('ruler', 'Rulers', () => { ui.showRulers = !ui.showRulers; syncRulers(); renderRibbon(); }, { on: ui.showRulers }),
          rbtn('page', 'Page Sheet', () => { ui.showPageFrame = !ui.showPageFrame; syncPageFrame(); renderRibbon(); }, { on: ui.showPageFrame }),
          stack(
            sbtn('stepR', 'AutoConnect', () => { ui.showAutoConnect = !ui.showAutoConnect; syncAutoConnect(); renderRibbon(); }, { on: ui.showAutoConnect }),
            sbtn('badge', 'Data Badges', () => { ui.showDataBadges = !ui.showDataBadges; syncDataBadges(); renderRibbon(); }, { on: ui.showDataBadges }),
          ),
          stack(
            sbtn('shapes', 'Shapes Pane', () => studioDock?.openTab('shapes')),
            sbtn('format', 'Task Pane', () => { ui.rightOpen = !ui.rightOpen; syncRightPane(); renderRibbon(); }, { on: ui.rightOpen }),
          ),
        ),
        grp('Zoom',
          rbtn('fit', 'Fit Window', () => fitView()),
          rbtn('map', 'Pan & Zoom', () => openRightPane('map'), { on: ui.rightOpen && ui.rightTab === 'map' }),
          stack(
            sbtn(null, '100%', () => { board().view.scale = 1; render(); }),
            sbtn(null, '75%', () => { board().view.scale = 0.75; render(); }),
          ),
        ),
      );
    }
    requestAnimationFrame(() => {
      updateRibbonArrows();
      updateTabArrows();
    });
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

  ribbonShell.append(tabBarWrap, ribbonWrap);
  const topbar = document.querySelector('header.topbar');
  if (topbar && topbar.parentNode) {
    topbar.parentNode.insertBefore(ribbonShell, topbar.nextSibling);
  }

  // Mount Circular TOUCH Toggle in Titlebar
  const topActions = topbar?.querySelector('.top-actions');
  if (topActions) {
    topActions.insertBefore(touchBtn, topActions.firstChild);
  }

  // Mount Office "Tell me what you want to do" Quick-Search (Alt+Q / Ctrl+K)
  const tellMeWrap = el('div', { id: 'vs-tellme-wrap' });
  const tellMeIconWrap = document.createElement('span');
  tellMeIconWrap.innerHTML = '<svg id="vs-tellme-ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4 4"/></svg>';
  const tellMeInput = el('input', {
    id: 'vs-tellme',
    type: 'search',
    autocomplete: 'off',
    placeholder: 'Tell me what you want to do... (Alt+Q)',
    'aria-label': 'Tell me what you want to do',
  });
  const tellMePop = el('div', { id: 'vs-tellme-pop', role: 'listbox', hidden: true });
  tellMeWrap.append(tellMeIconWrap.firstChild, tellMeInput, tellMePop);
  const toolsArea = topbar?.querySelector('.tools');
  if (toolsArea) toolsArea.append(tellMeWrap);

  function buildTellMeCatalog() {
    const entries = [
      { label: 'Save Visio (.vsdx)', cat: 'File', run: downloadVsdx },
      { label: 'Open Visio (.vsdx) or JSON', cat: 'File', run: () => openBoardFile() },
      { label: 'Export SVG', cat: 'Export', run: () => exportSvg() },
      { label: 'Export PNG', cat: 'Export', run: () => exportPng() },
      { label: 'Export Selection PNG', cat: 'Export', run: () => exportSelection?.() },
      { label: 'Copy Diagram PNG to Clipboard', cat: 'Export', run: copyDiagramPng },
      { label: 'Print / Save PDF', cat: 'File', run: printDiagram },
      { label: 'Insert Picture (Image File)', cat: 'Insert', run: () => openImageFile?.() },
      { label: 'Insert Image from URL', cat: 'Insert', run: () => linkImage?.() },
      { label: 'Link Selected Objects (Chain)', cat: 'Tools', run: linkSelectedChain },
      { label: 'Connectors: Orthogonal (Right-Angle)', cat: 'Design', run: () => setConnectorRouting('orthogonal') },
      { label: 'Connectors: Straight', cat: 'Design', run: () => setConnectorRouting('straight') },
      { label: 'Connectors: Curved', cat: 'Design', run: () => setConnectorRouting('curved') },
      { label: 'Toggle Data Graphics Badges', cat: 'Data', run: () => { ui.showDataBadges = !ui.showDataBadges; syncDataBadges(); renderRibbon(); } },
      { label: 'Toggle AutoConnect Arrows', cat: 'View', run: () => { ui.showAutoConnect = !ui.showAutoConnect; syncAutoConnect(); renderRibbon(); } },
      { label: 'Export Shape Data CSV', cat: 'Data', run: exportShapeDataCsv },
      { label: 'Check Diagram (Validate)', cat: 'Process', run: runValidate },
      { label: 'Auto-Layout Top-Down', cat: 'Design', run: () => runAutoLayout('TB') },
      { label: 'Auto-Layout Left-Right', cat: 'Design', run: () => runAutoLayout('LR') },
      { label: 'Fit Window', cat: 'View', run: () => fitView() },
      { label: 'Format Shape Pane', cat: 'Pane', run: () => openRightPane('format') },
      { label: 'Shape Data Pane', cat: 'Pane', run: () => openRightPane('data') },
      { label: 'Pan & Zoom Minimap', cat: 'Pane', run: () => openRightPane('map') },
      { label: 'Toggle Touch Mode', cat: 'Mode', run: () => setTouchMode(!ui.touchMode) },
      { label: 'Toggle Rulers', cat: 'View', run: () => { ui.showRulers = !ui.showRulers; syncRulers(); renderRibbon(); } },
      { label: 'Toggle Page Sheet', cat: 'View', run: () => { ui.showPageFrame = !ui.showPageFrame; syncPageFrame(); renderRibbon(); } },
      { label: 'Rotate Selection 90°', cat: 'Arrange', run: () => rotateSelection(90) },
      { label: 'Align Left', cat: 'Arrange', run: () => runArrange('align', 'left') },
      { label: 'Align Center', cat: 'Arrange', run: () => runArrange('align', 'center') },
      { label: 'Align Top', cat: 'Arrange', run: () => runArrange('align', 'top') },
      { label: 'Align Middle', cat: 'Arrange', run: () => runArrange('align', 'middle') },
      { label: 'Distribute Horizontally', cat: 'Arrange', run: () => runArrange('dist', 'h') },
      { label: 'Distribute Vertically', cat: 'Arrange', run: () => runArrange('dist', 'v') },
      { label: 'Match Size', cat: 'Arrange', run: () => runArrange('match', 'both') },
      { label: 'Tracing Paper Overlay', cat: 'Review', run: () => { toggleSheet?.('tracing', true); setSheet?.('tracing'); renderRibbon(); } },
      { label: 'Clear Film Overlay', cat: 'Review', run: () => { toggleSheet?.('film', true); setSheet?.('film'); renderRibbon(); } },
      { label: 'Template: Flowchart', cat: 'Template', run: () => loadTemplate('flowchart') },
      { label: 'Template: Swimlanes', cat: 'Template', run: () => loadTemplate('swimlane') },
      { label: 'Template: Network Diagram', cat: 'Template', run: () => loadTemplate('network') },
      { label: 'Template: Org Chart', cat: 'Template', run: () => loadTemplate('orgchart') },
      { label: 'Template: UML Architecture', cat: 'Template', run: () => loadTemplate('uml') },
    ];
    for (const t of VISIO_THEMES) {
      entries.push({ label: `Theme: ${t.name}`, cat: 'Theme', run: () => applyTheme(t) });
    }
    if (Array.isArray(shapePacks) && shapePacks.length) {
      for (const pack of shapePacks) {
        for (const [id, name] of pack.shapes || []) {
          entries.push({ label: `Add Shape: ${name}`, cat: pack.name || 'Shape', run: () => addFlow(id) });
        }
      }
    } else if (allShapes && typeof allShapes === 'object') {
      for (const [id, name] of Object.entries(allShapes)) {
        entries.push({ label: `Add Shape: ${name}`, cat: 'Shape', run: () => addFlow(id) });
      }
    }
    return entries;
  }

  let tmMatches = [];
  let tmIdx = 0;

  function renderTellMe() {
    const q = tellMeInput.value.trim().toLowerCase();
    const all = buildTellMeCatalog();
    tmMatches = q
      ? all.filter((e) => e.label.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q)).slice(0, 12)
      : all.slice(0, 10);
    tmIdx = Math.min(tmIdx, Math.max(0, tmMatches.length - 1));
    tellMePop.innerHTML = '';
    if (!tmMatches.length) {
      tellMePop.append(el('div', { class: 'vs-tm-item', text: 'No matching Visio commands or shapes' }));
    } else {
      tmMatches.forEach((m, i) => {
        const btn = el('button', {
          type: 'button',
          class: 'vs-tm-item' + (i === tmIdx ? ' active' : ''),
          onmousedown: (ev) => {
            ev.preventDefault();
            execTellMe(m);
          },
        },
          el('span', { text: m.label }),
          el('span', { class: 'vs-tm-cat', text: m.cat }),
        );
        tellMePop.append(btn);
      });
    }
    tellMePop.hidden = false;
  }

  function execTellMe(entry) {
    tellMePop.hidden = true;
    tellMeInput.value = '';
    tellMeInput.blur();
    if (entry && entry.run) entry.run();
  }

  tellMeInput.addEventListener('focus', () => { tmIdx = 0; renderTellMe(); });
  tellMeInput.addEventListener('input', () => { tmIdx = 0; renderTellMe(); });
  tellMeInput.addEventListener('blur', () => { setTimeout(() => { tellMePop.hidden = true; }, 120); });
  tellMeInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (tmMatches.length) { tmIdx = (tmIdx + 1) % tmMatches.length; renderTellMe(); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (tmMatches.length) { tmIdx = (tmIdx - 1 + tmMatches.length) % tmMatches.length; renderTellMe(); }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (tmMatches[tmIdx]) execTellMe(tmMatches[tmIdx]);
    } else if (e.key === 'Escape') {
      tellMePop.hidden = true;
      tellMeInput.blur();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.altKey && (e.key === 'q' || e.key === 'Q')) || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) {
      e.preventDefault();
      tellMeInput.focus();
      tellMeInput.select();
    }
  });

  // ------------------------------------------------------- 1b. Streamlined Microsoft Office Bottom Bar
  const pageTabBar = document.querySelector('nav.tabbar');
  const statusBar = document.querySelector('.statusbar');
  const sheetGroup = statusBar?.querySelector('.sheet-group');
  if (pageTabBar && sheetGroup) {
    pageTabBar.append(sheetGroup);
  }

  const pageCountEl = el('span', { id: 'vs-page-count', class: 'vs-sb-pill', text: 'Page 1 of 1' });
  const selInfoEl = el('span', { id: 'vs-sel-info', class: 'vs-sb-pill', text: '0 shapes' });
  const coordsEl = el('span', { id: 'vs-coords', text: 'X: 0  Y: 0', 'aria-label': 'Cursor coordinates' });
  const sbMapBtn = el('button', {
    type: 'button',
    id: 'vs-sb-map',
    class: 'vs-sb-btn',
    title: 'Toggle Pan & Zoom Minimap',
    text: 'Minimap',
    onclick: () => {
      if (ui.rightOpen && ui.rightTab === 'map') {
        ui.rightOpen = false;
        syncRightPane();
        renderRibbon();
      } else {
        openRightPane('map');
      }
      syncStatusBar();
    },
  });
  const zoomSlider = el('input', {
    id: 'vs-zoom-slider',
    type: 'range',
    min: '25',
    max: '250',
    step: '5',
    value: '100',
    title: 'Zoom level',
    'aria-label': 'Zoom slider',
  });
  zoomSlider.addEventListener('input', () => {
    const b = board();
    if (!b) return;
    const nextScale = Number(zoomSlider.value) / 100;
    const sr = stage.getBoundingClientRect();
    const cx = sr.width / 2;
    const cy = sr.height / 2;
    const prev = b.view.scale || 1;
    const wx = (cx - b.view.x) / prev;
    const wy = (cy - b.view.y) / prev;
    b.view.scale = nextScale;
    b.view.x = cx - wx * nextScale;
    b.view.y = cy - wy * nextScale;
    render();
  });

  if (statusBar) {
    statusBar.insertBefore(selInfoEl, statusBar.firstChild);
    statusBar.insertBefore(pageCountEl, statusBar.firstChild);
    const zoomGroup = statusBar.querySelector('.zoom-group');
    if (zoomGroup) {
      statusBar.insertBefore(coordsEl, zoomGroup);
      statusBar.insertBefore(sbMapBtn, zoomGroup);
      const zoomIn = zoomGroup.querySelector('#zoom-in');
      const zoomLbl = zoomGroup.querySelector('#zoom-label');
      if (zoomIn) zoomGroup.insertBefore(zoomSlider, zoomIn);
      if (zoomLbl) {
        zoomLbl.title = 'Click to reset zoom to 100%';
        zoomLbl.addEventListener('click', () => {
          const b = board();
          if (!b) return;
          b.view.scale = 1;
          render();
          setStatus('Zoom reset to 100%.');
        });
      }
    } else {
      statusBar.append(coordsEl, sbMapBtn);
    }
  }

  function syncStatusBar() {
    const st = getState();
    const b = board();
    if (!b || !st) return;
    pageCountEl.textContent = `Page ${(st.active || 0) + 1} of ${st.boards.length}`;
    const sel = [...getSelection()].map(itemById).filter(Boolean);
    if (sel.length === 1 && sel[0].w != null && sel[0].h != null) {
      selInfoEl.textContent = `${Math.round(sel[0].w)} × ${Math.round(sel[0].h)} px`;
    } else if (sel.length > 1) {
      selInfoEl.textContent = `${sel.length} selected`;
    } else {
      const shapes = b.items.filter((i) => i.type === 'box' || i.type === 'note').length;
      const links = b.items.filter((i) => i.type === 'arrow').length;
      selInfoEl.textContent = `${shapes} shape${shapes === 1 ? '' : 's'} · ${links} link${links === 1 ? '' : 's'}`;
    }
    const pct = Math.round((b.view.scale || 1) * 100);
    zoomSlider.value = String(Math.max(25, Math.min(250, pct)));
    sbMapBtn.classList.toggle('on', ui.rightOpen && ui.rightTab === 'map');
    const statusEl = document.getElementById('status');
    if (statusEl && statusEl.textContent && statusEl.textContent.startsWith('Drag empty space to select')) {
      statusEl.textContent = 'Ready';
    }
  }

  stage.addEventListener('pointermove', (e) => {
    const b = board();
    if (!b) return;
    const sr = stage.getBoundingClientRect();
    const wx = Math.round((e.clientX - sr.left - b.view.x) / (b.view.scale || 1));
    const wy = Math.round((e.clientY - sr.top - b.view.y) / (b.view.scale || 1));
    coordsEl.textContent = `X: ${wx}  Y: ${wy}`;
  }, { passive: true });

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
      type: 'button', class: 'fc-action-btn primary', text: '+ Add Property',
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

  // ------------------------------------------------------- 2b. Visio Dynamic AutoConnect Arrows & Data Graphics Badges
  const acLayer = el('div', { id: 'vs-autoconnect', 'aria-label': 'AutoConnect quick arrows' });
  const dgLayer = el('div', { id: 'vs-data-badges', 'aria-hidden': 'true' });
  stage.append(dgLayer, acLayer);

  function syncAutoConnect() {
    acLayer.innerHTML = '';
    if (!ui.showAutoConnect) return;
    const b = board();
    if (!b) return;
    const sel = [...getSelection()].map(itemById).filter((i) => i && (i.type === 'box' || i.type === 'note' || i.type === 'image') && !i.container);
    if (sel.length !== 1) return;
    const it = sel[0];
    const sc = b.view.scale || 1;
    const sx = (wx) => wx * sc + b.view.x;
    const sy = (wy) => wy * sc + b.view.y;
    const w = it.w || 160;
    const h = it.h || 68;
    const pad = 20;
    const dirs = [
      ['n', '▲', sx(it.x + w / 2), sy(it.y) - pad, 'AutoConnect Up'],
      ['e', '▶', sx(it.x + w) + pad, sy(it.y + h / 2), 'AutoConnect Right'],
      ['s', '▼', sx(it.x + w / 2), sy(it.y + h) + pad, 'AutoConnect Down'],
      ['w', '◀', sx(it.x) - pad, sy(it.y + h / 2), 'AutoConnect Left'],
    ];
    for (const [dir, glyph, px, py, tip] of dirs) {
      const btn = el('button', {
        type: 'button',
        class: 'vs-ac-btn',
        title: `${tip} (click to connect to nearby shape or add next)`,
        'aria-label': tip,
        text: glyph,
        style: `left:${Math.round(px)}px;top:${Math.round(py)}px`,
        onpointerdown: (ev) => ev.stopPropagation(),
        onclick: (ev) => {
          ev.stopPropagation();
          autoConnectNext(dir, 'process');
        },
      });
      acLayer.append(btn);
    }
  }

  function syncDataBadges() {
    dgLayer.innerHTML = '';
    if (!ui.showDataBadges) return;
    const b = board();
    if (!b) return;
    const sc = b.view.scale || 1;
    for (const it of b.items) {
      if (!it.data || typeof it.data !== 'object') continue;
      const entries = Object.entries(it.data).filter(([, v]) => String(v ?? '').trim() !== '');
      if (!entries.length) continue;
      const w = it.w || 140;
      const h = it.h || 60;
      const px = (it.x + w / 2) * sc + b.view.x;
      const py = (it.y + h) * sc + b.view.y;
      const summary = entries.slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(' · ');
      dgLayer.append(el('span', {
        class: 'vs-dg-pill',
        text: summary,
        style: `left:${Math.round(px)}px;top:${Math.round(py)}px`,
      }));
    }
  }

  setTouchMode(ui.touchMode, true);
  renderRibbon();
  syncPageFrame();
  syncRulers();
  syncStatusBar();
  syncAutoConnect();
  syncDataBadges();
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      syncRulers();
      syncAutoConnect();
      syncDataBadges();
    }).observe(stage);
  }

  return {
    syncView() {
      syncRulers();
      syncStatusBar();
      syncAutoConnect();
      syncDataBadges();
      if (ui.rightOpen && ui.rightTab === 'map') renderRightBody();
    },
    syncSelection() {
      syncStatusBar();
      syncAutoConnect();
      syncDataBadges();
      if (ui.rightOpen) renderRightBody();
    },
    downloadVsdx,
    openRightPane,
    setTouchMode,
  };
}
