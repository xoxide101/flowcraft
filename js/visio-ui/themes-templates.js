// FlowCraft Visio Studio: Themes, Templates, Auto-Layout & Process Validator

export const VISIO_THEMES = [
  {
    id: 'visio-blue',
    name: 'Visio Classic Blue',
    accent: '#3955a3',
    fills: ['#d9e2f3', '#b4c6e7', '#8eaadb', '#edf2fa', '#fff2cc'],
    stroke: '#2f5597',
    ink: '#1f2d4a',
    link: '#2f5597',
  },
  {
    id: 'fabric',
    name: 'Modern Fabric',
    accent: '#0078d4',
    fills: ['#eff6fc', '#deecf9', '#c7e0f4', '#e8f5e9', '#fff4ce'],
    stroke: '#0078d4',
    ink: '#201f1e',
    link: '#0078d4',
  },
  {
    id: 'emerald',
    name: 'Fresh Emerald',
    accent: '#107c10',
    fills: ['#e8f5e9', '#c8e6c9', '#dcedc8', '#e0f2f1', '#fff9c4'],
    stroke: '#107c10',
    ink: '#1b3a1b',
    link: '#107c10',
  },
  {
    id: 'warm',
    name: 'Warm Executive',
    accent: '#c55a11',
    fills: ['#fbe5d6', '#f8cbad', '#fff2cc', '#fde9d9', '#ededed'],
    stroke: '#c55a11',
    ink: '#3d1c00',
    link: '#843c0c',
  },
  {
    id: 'blueprint',
    name: 'Blueprint Outline',
    accent: '#005a9e',
    fills: ['transparent', 'transparent', 'transparent', 'transparent', 'transparent'],
    stroke: '#0078d4',
    ink: '#004578',
    link: '#0078d4',
  },
  {
    id: 'mono',
    name: 'Print Monochrome',
    accent: '#323130',
    fills: ['#ffffff', '#f3f2f1', '#edebe9', '#ffffff', '#faf9f8'],
    stroke: '#201f1e',
    ink: '#201f1e',
    link: '#323130',
  },
];

export const PAGE_SIZES = {
  letter: { name: 'Letter (8.5 × 11 in)', w: 1056, h: 816 },
  a4: { name: 'A4 (210 × 297 mm)', w: 1123, h: 794 },
  tabloid: { name: 'Tabloid (11 × 17 in)', w: 1632, h: 1056 },
  widescreen: { name: 'Widescreen (16:9)', w: 1280, h: 720 },
  infinite: { name: 'Infinite Canvas', w: 0, h: 0 },
};

export function makeTemplateItems(templateId, uid) {
  const id = () => uid();
  if (templateId === 'flowchart') {
    const s1 = id(), s2 = id(), s3 = id(), s4 = id(), s5 = id(), s6 = id();
    return {
      name: 'Basic Flowchart',
      items: [
        { id: s1, type: 'box', shape: 'terminator', x: 380, y: 60, w: 160, h: 56, label: 'Start Process', fill: '#d9e2f3', stroke: '#2f5597', ink: '#1f2d4a' },
        { id: s2, type: 'box', shape: 'process', x: 370, y: 170, w: 180, h: 68, label: 'Receive Request', fill: '#edf2fa', stroke: '#2f5597', ink: '#1f2d4a' },
        { id: s3, type: 'box', shape: 'decision', x: 380, y: 295, w: 160, h: 96, label: 'Approved?', fill: '#fff2cc', stroke: '#bf9000', ink: '#3b2f05' },
        { id: s4, type: 'box', shape: 'process', x: 640, y: 309, w: 175, h: 68, label: 'Request Revisions', fill: '#fbe5d6', stroke: '#c55a11', ink: '#3d1c00' },
        { id: s5, type: 'box', shape: 'subprocess', x: 370, y: 455, w: 180, h: 68, label: 'Execute & Deliver', fill: '#e8f5e9', stroke: '#107c10', ink: '#1b3a1b' },
        { id: s6, type: 'box', shape: 'terminator', x: 380, y: 580, w: 160, h: 56, label: 'Complete', fill: '#d9e2f3', stroke: '#2f5597', ink: '#1f2d4a' },
        { id: id(), type: 'arrow', from: s1, fromPort: 's', to: s2, toPort: 'n', line: 'orthogonal', color: '#2f5597' },
        { id: id(), type: 'arrow', from: s2, fromPort: 's', to: s3, toPort: 'n', line: 'orthogonal', color: '#2f5597' },
        { id: id(), type: 'arrow', from: s3, fromPort: 'e', to: s4, toPort: 'w', line: 'orthogonal', label: 'No', color: '#c55a11' },
        { id: id(), type: 'arrow', from: s4, fromPort: 'n', to: s2, toPort: 'e', line: 'orthogonal', label: 'Retry', color: '#c55a11' },
        { id: id(), type: 'arrow', from: s3, fromPort: 's', to: s5, toPort: 'n', line: 'orthogonal', label: 'Yes', color: '#107c10' },
        { id: id(), type: 'arrow', from: s5, fromPort: 's', to: s6, toPort: 'n', line: 'orthogonal', color: '#2f5597' },
      ],
    };
  }

  if (templateId === 'swimlane') {
    const l1 = id(), l2 = id(), l3 = id();
    const a1 = id(), a2 = id(), a3 = id(), a4 = id();
    return {
      name: 'Cross-Functional Swimlanes',
      items: [
        { id: l1, type: 'box', shape: 'swimlane', container: true, x: 80, y: 80, w: 860, h: 170, label: 'Customer', fill: 'transparent', stroke: '#2f5597' },
        { id: l2, type: 'box', shape: 'swimlane', container: true, x: 80, y: 260, w: 860, h: 170, label: 'Operations', fill: 'transparent', stroke: '#0078d4' },
        { id: l3, type: 'box', shape: 'swimlane', container: true, x: 80, y: 440, w: 860, h: 170, label: 'Engineering', fill: 'transparent', stroke: '#107c10' },
        { id: a1, type: 'box', shape: 'terminator', x: 140, y: 135, w: 150, h: 60, label: 'Submit Ticket', fill: '#d9e2f3', stroke: '#2f5597' },
        { id: a2, type: 'box', shape: 'process', x: 360, y: 315, w: 165, h: 64, label: 'Triage & Route', fill: '#deecf9', stroke: '#0078d4' },
        { id: a3, type: 'box', shape: 'process', x: 580, y: 495, w: 165, h: 64, label: 'Fix & Verify', fill: '#e8f5e9', stroke: '#107c10' },
        { id: a4, type: 'box', shape: 'terminator', x: 740, y: 135, w: 150, h: 60, label: 'Confirm Close', fill: '#d9e2f3', stroke: '#2f5597' },
        { id: id(), type: 'arrow', from: a1, fromPort: 's', to: a2, toPort: 'w', line: 'orthogonal', color: '#2f5597' },
        { id: id(), type: 'arrow', from: a2, fromPort: 's', to: a3, toPort: 'w', line: 'orthogonal', color: '#0078d4' },
        { id: id(), type: 'arrow', from: a3, fromPort: 'e', to: a4, toPort: 's', line: 'orthogonal', label: 'Resolved', color: '#107c10' },
      ],
    };
  }

  if (templateId === 'network') {
    const net = id(), fw = id(), sw = id(), srv1 = id(), srv2 = id(), db = id(), pc = id();
    return {
      name: 'Network Topology',
      items: [
        { id: net, type: 'box', shape: 'cloud', x: 400, y: 50, w: 160, h: 86, label: 'Internet / WAN', fill: '#deecf9', stroke: '#0078d4', data: { Provider: 'Fiber ISP', Speed: '10 Gbps' } },
        { id: fw, type: 'box', shape: 'firewall', x: 415, y: 190, w: 130, h: 72, label: 'Edge Firewall', fill: '#fbe5d6', stroke: '#c55a11', data: { IP: '192.168.43.1', Policy: 'Zero-Trust' } },
        { id: sw, type: 'box', shape: 'switch', x: 400, y: 315, w: 160, h: 68, label: 'Core Switch', fill: '#d9e2f3', stroke: '#2f5597', data: { VLANs: '10, 20, 43', Ports: '24x 10GbE' } },
        { id: srv1, type: 'box', shape: 'server', x: 160, y: 455, w: 145, h: 84, label: 'Web Server (.8)', fill: '#e8f5e9', stroke: '#107c10', data: { IP: '192.168.43.8', Role: 'Craft Suite' } },
        { id: srv2, type: 'box', shape: 'server', x: 408, y: 455, w: 145, h: 84, label: 'AI / LLM Node', fill: '#ede7f6', stroke: '#5e35b1', data: { GPU: 'Local', API: 'MCP + REST' } },
        { id: db, type: 'box', shape: 'database', x: 655, y: 455, w: 135, h: 84, label: 'SQL / Storage', fill: '#fff2cc', stroke: '#bf9000', data: { Engine: 'MariaDB', Backup: 'Nightly' } },
        { id: pc, type: 'box', shape: 'workstation', x: 660, y: 305, w: 145, h: 80, label: 'Admin Desk', fill: '#f3f2f1', stroke: '#323130' },
        { id: id(), type: 'arrow', from: net, fromPort: 's', to: fw, toPort: 'n', line: 'orthogonal', label: 'WAN', color: '#0078d4' },
        { id: id(), type: 'arrow', from: fw, fromPort: 's', to: sw, toPort: 'n', line: 'orthogonal', label: '10GbE', color: '#c55a11' },
        { id: id(), type: 'arrow', from: sw, fromPort: 's', to: srv1, toPort: 'n', line: 'orthogonal', color: '#2f5597' },
        { id: id(), type: 'arrow', from: sw, fromPort: 's', to: srv2, toPort: 'n', line: 'orthogonal', color: '#2f5597' },
        { id: id(), type: 'arrow', from: sw, fromPort: 's', to: db, toPort: 'n', line: 'orthogonal', color: '#2f5597' },
        { id: id(), type: 'arrow', from: sw, fromPort: 'e', to: pc, toPort: 'w', line: 'orthogonal', label: 'Mgmt', color: '#323130' },
      ],
    };
  }

  if (templateId === 'orgchart') {
    const ceo = id(), vp1 = id(), vp2 = id(), vp3 = id(), d1 = id(), d2 = id();
    return {
      name: 'Organization Chart',
      items: [
        { id: ceo, type: 'box', shape: 'orgRole', x: 400, y: 70, w: 190, h: 76, label: 'Chief Executive', fill: '#d9e2f3', stroke: '#2f5597', data: { Dept: 'Executive', Headcount: '1' } },
        { id: vp1, type: 'box', shape: 'orgRole', x: 140, y: 220, w: 180, h: 74, label: 'VP Engineering', fill: '#deecf9', stroke: '#0078d4', data: { Dept: 'Engineering' } },
        { id: vp2, type: 'box', shape: 'orgRole', x: 405, y: 220, w: 180, h: 74, label: 'VP Product', fill: '#e8f5e9', stroke: '#107c10', data: { Dept: 'Product' } },
        { id: vp3, type: 'box', shape: 'orgRole', x: 670, y: 220, w: 180, h: 74, label: 'VP Operations', fill: '#fff2cc', stroke: '#bf9000', data: { Dept: 'Operations' } },
        { id: d1, type: 'box', shape: 'orgRole', x: 80, y: 365, w: 165, h: 68, label: 'Platform Lead', fill: '#edf2fa', stroke: '#0078d4' },
        { id: d2, type: 'box', shape: 'orgRole', x: 270, y: 365, w: 165, h: 68, label: 'AI Systems Lead', fill: '#edf2fa', stroke: '#0078d4' },
        { id: id(), type: 'arrow', from: ceo, fromPort: 's', to: vp1, toPort: 'n', line: 'orthogonal', ends: 'none', color: '#2f5597' },
        { id: id(), type: 'arrow', from: ceo, fromPort: 's', to: vp2, toPort: 'n', line: 'orthogonal', ends: 'none', color: '#2f5597' },
        { id: id(), type: 'arrow', from: ceo, fromPort: 's', to: vp3, toPort: 'n', line: 'orthogonal', ends: 'none', color: '#2f5597' },
        { id: id(), type: 'arrow', from: vp1, fromPort: 's', to: d1, toPort: 'n', line: 'orthogonal', ends: 'none', color: '#0078d4' },
        { id: id(), type: 'arrow', from: vp1, fromPort: 's', to: d2, toPort: 'n', line: 'orthogonal', ends: 'none', color: '#0078d4' },
      ],
    };
  }

  // UML Architecture
  const c1 = id(), c2 = id(), c3 = id(), act = id();
  return {
    name: 'UML Architecture',
    items: [
      { id: act, type: 'box', shape: 'actor', x: 100, y: 180, w: 96, h: 120, label: 'User / AI', fill: 'transparent', stroke: '#2f5597' },
      { id: c1, type: 'box', shape: 'umlClass', x: 280, y: 160, w: 200, h: 140, label: 'BoardController\n+run(cmd)\n+undo()', fill: '#edf2fa', stroke: '#2f5597' },
      { id: c2, type: 'box', shape: 'component', x: 560, y: 110, w: 190, h: 90, label: 'GeometryRouter', fill: '#e8f5e9', stroke: '#107c10' },
      { id: c3, type: 'box', shape: 'database', x: 560, y: 260, w: 190, h: 96, label: 'IndexedDB Store', fill: '#fff2cc', stroke: '#bf9000' },
      { id: id(), type: 'arrow', from: act, fromPort: 'e', to: c1, toPort: 'w', line: 'orthogonal', label: 'Commands', color: '#2f5597' },
      { id: id(), type: 'arrow', from: c1, fromPort: 'e', to: c2, toPort: 'w', line: 'orthogonal', label: 'Route', color: '#107c10' },
      { id: id(), type: 'arrow', from: c1, fromPort: 'e', to: c3, toPort: 'w', line: 'orthogonal', label: 'Persist', color: '#bf9000' },
    ],
  };
}

// Layered Auto-Layout (Top-Down or Left-Right) for connected diagrams
export function autoLayoutItems(items, dir = 'TB') {
  const nodes = items.filter((it) => it && (it.type === 'box' || it.type === 'note') && !it.container);
  const arrows = items.filter((it) => it && it.type === 'arrow' && it.from && it.to);
  if (nodes.length < 2) return false;

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const inDeg = new Map(nodes.map((n) => [n.id, 0]));
  const adj = new Map(nodes.map((n) => [n.id, []]));

  for (const a of arrows) {
    if (byId.has(a.from) && byId.has(a.to) && a.from !== a.to) {
      adj.get(a.from).push(a.to);
      inDeg.set(a.to, (inDeg.get(a.to) || 0) + 1);
    }
  }

  // Kahn's topological layering with cycle guard (for retry/feedback loops)
  const rank = new Map();
  const q = [];
  for (const [id, deg] of inDeg) {
    if (deg === 0) { q.push(id); rank.set(id, 0); }
  }
  if (!q.length) {
    q.push(nodes[0].id);
    rank.set(nodes[0].id, 0);
  }
  const maxRank = nodes.length - 1;
  let guard = 0;
  const maxSteps = nodes.length * (arrows.length + 2);
  while (q.length && guard < maxSteps) {
    guard += 1;
    const u = q.shift();
    const r = rank.get(u) || 0;
    for (const v of adj.get(u) || []) {
      const nextR = r + 1;
      if (nextR <= maxRank && (!rank.has(v) || nextR > rank.get(v))) {
        rank.set(v, nextR);
        q.push(v);
      }
    }
  }
  for (const n of nodes) {
    if (!rank.has(n.id)) rank.set(n.id, 0);
  }

  const layers = new Map();
  for (const n of nodes) {
    const r = rank.get(n.id);
    if (!layers.has(r)) layers.set(r, []);
    layers.get(r).push(n);
  }

  const sortedRanks = [...layers.keys()].sort((a, b) => a - b);
  const gapX = 72;
  const gapY = 72;
  let cursorMain = 80;

  for (const r of sortedRanks) {
    const row = layers.get(r);
    let maxCross = 0;
    let cursorCross = 100;
    for (const n of row) {
      if (dir === 'TB') {
        n.x = Math.round(cursorCross);
        n.y = Math.round(cursorMain);
        cursorCross += (n.w || 160) + gapX;
        maxCross = Math.max(maxCross, n.h || 80);
      } else {
        n.x = Math.round(cursorMain);
        n.y = Math.round(cursorCross);
        cursorCross += (n.h || 80) + gapY;
        maxCross = Math.max(maxCross, n.w || 160);
      }
    }
    cursorMain += maxCross + (dir === 'TB' ? gapY : gapX);
  }

  // Update orthogonal connector ports cleanly for the new flow direction
  for (const a of arrows) {
    if (byId.has(a.from) && byId.has(a.to)) {
      a.line = 'orthogonal';
      a.fromPort = dir === 'TB' ? 's' : 'e';
      a.toPort = dir === 'TB' ? 'n' : 'w';
    }
  }
  return true;
}

// Visio Process Diagram Validation
export function validateDiagram(items) {
  const issues = [];
  const shapes = items.filter((it) => it && it.type === 'box' && !it.container && !it.material);
  const arrows = items.filter((it) => it && it.type === 'arrow');
  if (!shapes.length) return ['No diagram shapes on this page yet.'];

  const connected = new Set();
  const outById = new Map();
  for (const a of arrows) {
    if (a.from) {
      connected.add(a.from);
      if (!outById.has(a.from)) outById.set(a.from, []);
      outById.get(a.from).push(a);
    }
    if (a.to) connected.add(a.to);
  }

  for (const s of shapes) {
    const name = s.label || s.shape || s.id;
    if (shapes.length > 1 && !connected.has(s.id)) {
      issues.push(`Disconnected shape: “${name}” has no connectors.`);
    }
    if (s.shape === 'decision') {
      const outs = outById.get(s.id) || [];
      if (outs.length < 2) issues.push(`Decision “${name}” has fewer than 2 outgoing branches.`);
      const unlabeled = outs.filter((a) => !(a.label || '').trim());
      if (unlabeled.length) issues.push(`Decision “${name}” has ${unlabeled.length} unlabeled branch(es).`);
    }
  }
  return issues;
}
