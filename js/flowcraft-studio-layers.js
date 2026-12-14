/* FlowCraft Pro Studio & Data Layering Engine (js/flowcraft-studio-layers.js)
 * - Replaces playful emoji tab icons with crisp monochrome Studio SVG icons
 * - Adds semantic Diagram Data Layers drawer (Shapes, Notes, Connectors, Ink, Tracing/Film)
 *   with Eye visibility, Lock, Solo, live object counts, and Show All */
(function () {
  'use strict';

  const SVG_ICONS = {
    shapes: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="5.5" height="5.5" rx="1"/><circle cx="11.5" cy="4.75" r="2.75"/><polygon points="8,9 13.5,14 2.5,14"/></svg>',
    papers: '<svg viewBox="0 0 16 16"><path d="M4 2h6l3 3v9H4z"/><polyline points="10,2 10,5 13,5"/><line x1="6" y1="8" x2="11" y2="8"/><line x1="6" y1="11" x2="10" y2="11"/></svg>',
    pens: '<svg viewBox="0 0 16 16"><path d="M11.5 2.5l2 2-7.5 7.5-3 1 1-3z"/></svg>',
    colors: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.8"/><circle cx="6" cy="6.2" r="1"/><circle cx="10" cy="6.2" r="1"/><circle cx="6.2" cy="10" r="1"/></svg>',
    lines: '<svg viewBox="0 0 16 16"><path d="M2.5 13.5L13.5 2.5"/><polyline points="8.5,2.5 13.5,2.5 13.5,7.5"/></svg>',
    holder: '<svg viewBox="0 0 16 16"><polygon points="8,2 9.9,5.8 14,6.4 11,9.3 11.7,13.4 8,11.4 4.3,13.4 5,9.3 2,6.4 6.1,5.8"/></svg>',
    dataLayers: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><polygon points="8,2 14,5.5 8,9 2,5.5"/><polyline points="2,8.5 8,12 14,8.5"/><polyline points="2,11.5 8,15 14,11.5"/></svg>',
  };

  const LAYERS = [
    { id: 'shapes', name: 'Shapes & Containers', color: '#077568', hideCls: 'fc-hide-shapes', lockCls: 'fc-lock-shapes', sel: '.node:not(.note), .visio-shape, .box' },
    { id: 'notes', name: 'Notes & Cards', color: '#0284c7', hideCls: 'fc-hide-notes', lockCls: 'fc-lock-notes', sel: '.note' },
    { id: 'links', name: 'Connectors & Links', color: '#7c3aed', hideCls: 'fc-hide-links', lockCls: null, sel: '.link, .links path, svg.edges path' },
    { id: 'ink', name: 'Freehand Ink & Sketch', color: '#d97706', hideCls: 'fc-hide-ink', lockCls: null, sel: 'canvas.ink, .ink-layer' },
    { id: 'film', name: 'Tracing Paper & Film', color: '#475569', hideCls: 'fc-hide-film', lockCls: null, sel: '.sheet-film, .sheet-tracing' },
  ];

  const state = {
    hidden: new Set(),
    locked: new Set(),
  };

  function upgradeIcons() {
    document.querySelectorAll('#fc-header-tabs .fc-hdr-tab').forEach((btn) => {
      const tab = btn.dataset.dockTab;
      const ico = btn.querySelector('.fc-ht-ico');
      if (ico && SVG_ICONS[tab]) ico.innerHTML = SVG_ICONS[tab];
    });
  }

  function applyLayers() {
    LAYERS.forEach((l) => {
      document.body.classList.toggle(l.hideCls, state.hidden.has(l.id));
      if (l.lockCls) document.body.classList.toggle(l.lockCls, state.locked.has(l.id));
    });
  }

  function openDataLayers() {
    const old = document.getElementById('fc-dl-pop');
    if (old) { old.remove(); return; }
    const pop = document.createElement('div');
    pop.id = 'fc-dl-pop';
    pop.className = 'fc-dl-pop';

    const hd = document.createElement('div');
    hd.className = 'fc-dl-head';
    hd.innerHTML = '<strong>Diagram Data Layers</strong>';
    const x = document.createElement('button'); x.type = 'button'; x.className = 'fc-dl-btn'; x.textContent = '✕';
    x.onclick = () => pop.remove();
    hd.appendChild(x);

    const list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:5px';

    function render() {
      list.innerHTML = '';
      LAYERS.forEach((l) => {
        const count = document.querySelectorAll(l.sel).length;
        const isHidden = state.hidden.has(l.id);
        const isLocked = state.locked.has(l.id);
        const row = document.createElement('div');
        row.className = 'fc-dl-row' + (isHidden ? ' dim' : '');

        const dot = document.createElement('span'); dot.className = 'fc-dl-dot'; dot.style.background = l.color;
        const lbl = document.createElement('span'); lbl.className = 'fc-dl-lbl'; lbl.textContent = l.name;
        const cnt = document.createElement('span'); cnt.className = 'fc-dl-cnt'; cnt.textContent = String(count);

        const bEye = document.createElement('button'); bEye.type = 'button'; bEye.className = 'fc-dl-btn';
        bEye.textContent = isHidden ? 'Off' : 'Eye'; bEye.title = 'Show / Hide layer';
        bEye.onclick = () => { isHidden ? state.hidden.delete(l.id) : state.hidden.add(l.id); applyLayers(); render(); };

        const bSolo = document.createElement('button'); bSolo.type = 'button'; bSolo.className = 'fc-dl-btn';
        bSolo.textContent = 'Solo'; bSolo.title = 'Solo this layer';
        bSolo.onclick = () => {
          LAYERS.forEach((o) => { if (o.id === l.id) state.hidden.delete(o.id); else state.hidden.add(o.id); });
          applyLayers(); render();
        };

        row.append(dot, lbl, cnt, bEye, bSolo);
        if (l.lockCls) {
          const bLck = document.createElement('button'); bLck.type = 'button'; bLck.className = 'fc-dl-btn';
          bLck.textContent = isLocked ? 'Lck' : 'Unl'; bLck.title = 'Lock / Unlock layer';
          bLck.onclick = () => { isLocked ? state.locked.delete(l.id) : state.locked.add(l.id); applyLayers(); render(); };
          row.appendChild(bLck);
        }
        list.appendChild(row);
      });
    }

    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;gap:6px;padding-top:6px;border-top:1px solid rgba(148,163,184,0.3)';
    const bAll = document.createElement('button'); bAll.type = 'button'; bAll.className = 'fc-dl-btn pri'; bAll.style.flex = '1'; bAll.textContent = 'Show & Unlock All';
    bAll.onclick = () => { state.hidden.clear(); state.locked.clear(); applyLayers(); render(); };
    const bRef = document.createElement('button'); bRef.type = 'button'; bRef.className = 'fc-dl-btn'; bRef.textContent = 'Refresh';
    bRef.onclick = render;
    foot.append(bAll, bRef);

    pop.append(hd, list, foot);
    document.body.appendChild(pop);
    render();
  }

  function injectHeaderButton() {
    if (!document.getElementById('fc-dl-fab')) {
      const fab = document.createElement('button');
      fab.type = 'button'; fab.id = 'fc-dl-fab'; fab.className = 'fc-dl-fab';
      fab.title = 'Diagram Data Layers (Show/Hide, Solo, Lock)';
      fab.innerHTML = SVG_ICONS.dataLayers + '<span>Data Layers</span>';
      fab.onclick = openDataLayers;
      document.body.appendChild(fab);
    }
    const actions = document.querySelector('header.topbar .top-actions');
    if (!actions || document.getElementById('fc-data-layers-btn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'fc-data-layers-btn';
    btn.className = 'btn icon';
    btn.dataset.tip = 'Diagram Data Layers (Show/Hide, Solo, Lock)';
    btn.setAttribute('aria-label', 'Diagram Data Layers');
    btn.innerHTML = SVG_ICONS.dataLayers;
    btn.onclick = openDataLayers;
    const layersBtn = document.getElementById('fc-layers-btn');
    if (layersBtn && layersBtn.parentNode === actions) actions.insertBefore(btn, layersBtn.nextSibling);
    else actions.prepend(btn);
  }

  function init() {
    upgradeIcons();
    injectHeaderButton();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.FlowCraftDataLayers = { open: openDataLayers, apply: applyLayers };
})();
