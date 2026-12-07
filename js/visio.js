// Import a Visio drawing (.vsdx) with no dependencies.
//
// A .vsdx is a ZIP of XML. We read the zip ourselves (store and deflate, via
// DecompressionStream), then turn every page into a board: shapes, text and
// connectors. This is a converter, not a full Visio engine: it keeps
// positions, sizes (including sizes inherited from masters), text and links,
// and ignores themes, gradients, rotation and rich text.
//
//   const { boards, board, stats } = await parseVisio(await file.arrayBuffer());
//   for (const b of boards) addBoardFromJson(b);

const UNIT = 96; // Visio works in inches; the board works in ~CSS pixels
const MAX_ENTRY = 24 * 1024 * 1024;
const MAX_TOTAL = 64 * 1024 * 1024;

const decoder = new TextDecoder();

function u16(view, at) { return view.getUint16(at, true); }
function u32(view, at) { return view.getUint32(at, true); }

// ---------------------------------------------------------------- zip reader

export async function unzip(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 22) throw new Error('that file is too small to be a .vsdx');

  let eocd = -1;
  for (let at = bytes.length - 22; at >= Math.max(0, bytes.length - 65557); at -= 1) {
    if (u32(view, at) === 0x06054b50) { eocd = at; break; }
  }
  if (eocd < 0) throw new Error('that file is not a zip package');

  const count = u16(view, eocd + 10);
  const cdOffset = u32(view, eocd + 16);
  if (!count || cdOffset >= bytes.length) throw new Error('that zip package is empty');

  const files = new Map();
  let total = 0;
  let at = cdOffset;
  for (let i = 0; i < count; i += 1) {
    if (at + 46 > bytes.length || u32(view, at) !== 0x02014b50) throw new Error('that zip central directory is damaged');
    const method = u16(view, at + 10);
    const compressed = u32(view, at + 20);
    const plain = u32(view, at + 24);
    const nameLen = u16(view, at + 28);
    const extraLen = u16(view, at + 30);
    const commentLen = u16(view, at + 32);
    const local = u32(view, at + 42);
    const name = decoder.decode(bytes.subarray(at + 46, at + 46 + nameLen));
    at += 46 + nameLen + extraLen + commentLen;

    if (plain > MAX_ENTRY) throw new Error(`${name} is too large to import`);
    total += plain;
    if (total > MAX_TOTAL) throw new Error('that .vsdx is too large to import');
    if (local + 30 > bytes.length || u32(view, local) !== 0x04034b50) throw new Error(`bad entry for ${name}`);

    const dataAt = local + 30 + u16(view, local + 26) + u16(view, local + 28);
    if (dataAt + compressed > bytes.length) throw new Error(`truncated entry for ${name}`);
    const data = bytes.subarray(dataAt, dataAt + compressed);

    if (method === 0) files.set(name, data.slice());
    else if (method === 8) {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      files.set(name, new Uint8Array(await new Response(stream).arrayBuffer()));
    }
  }
  return files;
}

// ---------------------------------------------------------------- xml reader

const TAGS = /<\/?([A-Za-z_][\w:.-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
const ATTRS = /([A-Za-z_:][\w:.-]*)\s*=\s*["']([^"']*)["']/g;

function decodeEntities(text) {
  return String(text)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

function attrsOf(text) {
  const out = {};
  for (const m of String(text).matchAll(ATTRS)) out[m[1]] = decodeEntities(m[2]);
  return out;
}

function plainText(xml) {
  return decodeEntities(String(xml).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function cellsOf(block) {
  const cells = {};
  for (const m of String(block).matchAll(/<Cell\b([^>]*)\/?>/g)) {
    const a = attrsOf(m[1]);
    if (a.N) cells[a.N] = Number(a.V);
  }
  return cells;
}

// pages.xml holds the page names and page setup; pageN.xml holds the shapes.
export function parsePagesIndex(xml) {
  const pages = [];
  for (const m of String(xml).matchAll(/<Page\b([^>]*)>([\s\S]*?)<\/Page>/g)) {
    const a = attrsOf(m[1]);
    const sheet = /<PageSheet\b[^>]*>([\s\S]*?)<\/PageSheet>/.exec(m[2]);
    pages.push({
      id: a.ID || '',
      name: a.NameU || a.Name || '',
      cells: sheet ? cellsOf(sheet[1]) : {},
    });
  }
  return pages;
}

function pageCells(xml) {
  const block = /<PageSheet\b[^>]*>([\s\S]*?)<\/PageSheet>/i.exec(xml);
  return block ? cellsOf(block[1]) : {};
}

// Walks Shape elements with a stack, so groups keep their children and each
// shape owns only its own cells and text.
export function parsePageXml(xml) {
  const shapes = [];
  const connects = [];
  const stack = [];
  let textShape = null;
  let text = '';
  let textAt = 0;

  for (const m of xml.matchAll(TAGS)) {
    if (textShape) text += xml.slice(textAt, m.index);
    textAt = m.index + m[0].length;

    const closing = m[0].startsWith('</');
    const name = m[1];
    const selfClosing = m[3] === '/';

    if (name === 'Text' && textShape) {
      if (closing) { textShape.text = plainText(text); textShape = null; text = ''; }
      continue;
    }
    if (name === 'Shape') {
      if (closing) { stack.pop(); continue; }
      const a = attrsOf(m[2]);
      const shape = {
        id: a.ID || a.NameU || String(shapes.length + stack.length + 1),
        name: a.NameU || a.Name || '',
        type: a.Type || '',
        master: a.Master || '',
        cells: {}, raw: {}, text: '', children: [],
      };
      if (stack.length) stack[stack.length - 1].children.push(shape);
      else shapes.push(shape);
      if (!selfClosing) stack.push(shape);
      continue;
    }
    if (name === 'Cell' && stack.length && !closing) {
      const a = attrsOf(m[2]);
      if (a.N) {
        stack[stack.length - 1].cells[a.N] = Number(a.V);
        stack[stack.length - 1].raw[a.N] = a.V;
      }
      continue;
    }
    if (name === 'Connect' && !closing) {
      const a = attrsOf(m[2]);
      if (a.FromSheet && a.ToSheet) connects.push({ from: a.FromSheet, cell: a.FromCell || '', to: a.ToSheet });
      continue;
    }
    if (name === 'Text' && !closing && !selfClosing) {
      textShape = stack[stack.length - 1] || null;
      text = '';
    }
  }

  return { shapes, connects };
}

// Visio stores a shape's geometry once in a master and instances keep only
// position, so sizes have to be looked up through masters.xml + its rels.
function readMasters(files) {
  const masters = new Map();
  const list = files.get('visio/masters/masters.xml');
  if (!list) return masters;
  const rels = new Map();
  const relFile = files.get('visio/masters/_rels/masters.xml.rels');
  if (relFile) {
    for (const m of decoder.decode(relFile).matchAll(/<Relationship\b([^>]*)\/?>/g)) {
      const a = attrsOf(m[1]);
      if (a.Id && a.Target) rels.set(a.Id, a.Target);
    }
  }

  const xml = decoder.decode(list);
  for (const m of xml.matchAll(/<Master\b([^>]*)>([\s\S]*?)<\/Master>/g)) {
    const a = attrsOf(m[1]);
    if (!a.ID) continue;
    const rel = /<Rel\b([^>]*)\/?>/.exec(m[2]);
    const rid = rel ? attrsOf(rel[1])['r:id'] : '';
    const target = rid ? rels.get(rid) : '';
    const master = { name: a.NameU || a.Name || '', width: 0, height: 0 };
    const path = target ? `visio/masters/${target.replace(/^\.?\//, '')}` : '';
    const file = path ? files.get(path) : null;
    if (file) {
      const { shapes } = parsePageXml(decoder.decode(file));
      const shape = shapes[0];
      if (shape) {
        master.width = Number.isFinite(shape.cells.Width) ? shape.cells.Width : 0;
        master.height = Number.isFinite(shape.cells.Height) ? shape.cells.Height : 0;
      }
    }
    masters.set(a.ID, master);
  }
  return masters;
}

// ------------------------------------------------------- shapes → board

const SHAPE_MAP = [
  [/diamond|decision/i, 'decision'],
  [/ellipse|circle|oval/i, 'circle'],
  [/terminator|start|end/i, 'terminator'],
  [/parallelogram/i, 'data'],
  [/document/i, 'document'],
  [/cylinder|database|store/i, 'database'],
  [/hexagon|prepare/i, 'hexagon'],
  [/cloud/i, 'cloud'],
  [/topic|idea|concept/i, 'circle'],
  [/task|activity|process/i, 'process'],
  [/manual input/i, 'manualInput'],
  [/delay/i, 'delay'],
  [/display/i, 'display'],
  [/internal storage/i, 'internalStorage'],
  [/off-page|off page/i, 'offPage'],
  [/subprocess|predefined process/i, 'subprocess'],
  [/data\b/i, 'data'],
];

function shapeKind(name) {
  for (const [re, kind] of SHAPE_MAP) if (re.test(name)) return kind;
  return '';
}

function masterOf(shape, masters) {
  return shape.master ? masters.get(shape.master) : null;
}

function isConnector(shape, masters) {
  if (/connector|sequence flow/i.test(shape.name)) return true;
  const master = masterOf(shape, masters);
  if (master && /connector|sequence flow/i.test(master.name)) return true;
  return shape.cells.BeginX !== undefined && shape.cells.EndX !== undefined;
}

function sizeOf(shape, masters) {
  const master = masterOf(shape, masters);
  const w = Number.isFinite(shape.cells.Width) ? Math.abs(shape.cells.Width) : Math.abs(master?.width || 0);
  const h = Number.isFinite(shape.cells.Height) ? Math.abs(shape.cells.Height) : Math.abs(master?.height || 0);
  return { w, h };
}

function px(shape, key, fallback = 0) {
  const value = shape.cells[key];
  return Number.isFinite(value) ? value : fallback;
}

function pageBoard(xml, name, index, pages, masters) {
  const page = pages[index] || { cells: {} };
  const cells = { ...pageCells(xml), ...page.cells };
  const pageW = Number.isFinite(cells.PageWidth) ? cells.PageWidth : 11;
  const pageH = Number.isFinite(cells.PageHeight) ? cells.PageHeight : 8.5;
  const { shapes, connects } = parsePageXml(xml);

  const items = [];
  const bySheet = new Map();
  const connectors = [];
  const seen = new Set();
  let skipped = 0;

  const idFor = (shape) => {
    let id = `vs-${shape.id}`;
    let n = 2;
    while (seen.has(id)) id = `vs-${shape.id}-${n++}`;
    seen.add(id);
    return id;
  };

  const visit = (shape, left, top) => {
    const { w, h } = sizeOf(shape, masters);
    if (isConnector(shape, masters)) {
      connectors.push(shape);
    } else if (w > 0.02 && h > 0.02) {
      const id = idFor(shape);
      const box = {
        type: 'box',
        id,
        x: Math.round(left),
        y: Math.round(top),
        w: Math.max(24, Math.round(w * UNIT)),
        h: Math.max(24, Math.round(h * UNIT)),
        label: shape.text || shape.raw.Comment || (shape.type === 'Group' ? shape.name : ''),
        shape: shapeKind(`${shape.name} ${masterOf(shape, masters)?.name || ''}`) || undefined,
      };
      items.push(box);
      bySheet.set(shape.id, id);
    } else if (!shape.children.length) {
      skipped += 1;
    }

    // A group built from a master is one icon: its children are the drawing's
    // internals, not separate board items. Only plain groups are unpacked.
    const masterGroup = shape.type === 'Group' && shape.master && shape.children.length;
    if (masterGroup) return;

    // Children of a group are laid out inside it. Visio measures them from
    // the group's lower-left; this is the approximation the converter uses.
    for (const child of shape.children) {
      const childSize = sizeOf(child, masters);
      const cl = left + (px(child, 'PinX') - childSize.w / 2) * UNIT;
      const ct = top + (h - (px(child, 'PinY') + childSize.h / 2)) * UNIT;
      visit(child, cl, ct);
    }
  };

  for (const shape of shapes) {
    const { w, h } = sizeOf(shape, masters);
    const left = (px(shape, 'PinX') - w / 2) * UNIT;
    const top = (pageH - (px(shape, 'PinY') + h / 2)) * UNIT;
    visit(shape, left, top);
  }

  // Connectors: BeginX/EndX cells touch a shape through Connect elements.
  const ends = new Map();
  for (const c of connects) {
    const entry = ends.get(c.from) || {};
    if (/EndX/i.test(c.cell)) entry.to = c.to;
    else entry.from = c.to;
    ends.set(c.from, entry);
  }

  let arrows = 0;
  for (const shape of connectors) {
    const linked = ends.get(shape.id) || {};
    const from = bySheet.get(linked.from);
    const to = bySheet.get(linked.to);
    if (from && to && from !== to) {
      items.push({ type: 'arrow', id: idFor(shape), from, to, line: 'straight', width: 2 });
      arrows += 1;
      continue;
    }
    const x1 = px(shape, 'BeginX', NaN);
    const y1 = px(shape, 'BeginY', NaN);
    const x2 = px(shape, 'EndX', NaN);
    const y2 = px(shape, 'EndY', NaN);
    if ([x1, y1, x2, y2].every(Number.isFinite)) {
      items.push({
        type: 'arrow',
        id: idFor(shape),
        x1: Math.round(x1 * UNIT),
        y1: Math.round((pageH - y1) * UNIT),
        x2: Math.round(x2 * UNIT),
        y2: Math.round((pageH - y2) * UNIT),
        line: 'straight',
        width: 2,
      });
      arrows += 1;
    } else {
      skipped += 1;
    }
  }

  return {
    board: { name: name || `Page ${index + 1}`, surface: 'white', items, view: { x: 0, y: 0, scale: 1 } },
    stats: { shapes: items.filter((it) => it.type === 'box').length, arrows, skipped },
  };
}

export function parseVisio(buffer) {
  return unzip(buffer).then((files) => {
    const names = [...files.keys()];
    const pageFiles = names
      .filter((n) => /^visio\/pages\/page\d+\.xml$/i.test(n))
      .sort((a, b) => Number(/(\d+)\.xml$/i.exec(a)[1]) - Number(/(\d+)\.xml$/i.exec(b)[1]));
    if (!pageFiles.length) throw new Error('that package has no Visio pages');

    const masterMap = readMasters(files);
    const indexFile = files.get('visio/pages/pages.xml');
    const pages = indexFile ? parsePagesIndex(decoder.decode(indexFile)) : [];

    const boards = [];
    const stats = { pages: pageFiles.length, boards: 0, shapes: 0, arrows: 0, skipped: 0 };
    for (const [i, file] of pageFiles.entries()) {
      const xml = decoder.decode(files.get(file));
      const tag = /<Page\b([^>]*)>/.exec(xml);
      const own = tag ? attrsOf(tag[1]) : {};
      const page = pageBoard(xml, pages[i]?.name || own.NameU || own.Name || '', i, pages, masterMap);
      boards.push(page.board);
      stats.boards += 1;
      stats.shapes += page.stats.shapes;
      stats.arrows += page.stats.arrows;
      stats.skipped += page.stats.skipped;
    }

    return { boards, board: boards[0], stats };
  });
}
