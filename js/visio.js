// Import a Visio drawing (.vsdx) with no dependencies.
//
// A .vsdx is a ZIP of XML. We read the zip ourselves (store and deflate, via
// DecompressionStream), take the first page, and turn shapes, text and
// connectors into board items. This is a sketch of a converter, not a full
// Visio engine: it keeps positions, size, text and links, and ignores themes,
// masters' sub-shapes, gradients, rotated text and containers.
//
//   const { board, stats } = await parseVisio(await file.arrayBuffer());
//   addBoardFromJson(board);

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

function pageCells(xml) {
  const block = /<PageSheet\b[^>]*>([\s\S]*?)<\/PageSheet>/i.exec(xml);
  const cells = {};
  if (!block) return cells;
  for (const m of block[1].matchAll(/<Cell\b([^>]*)\/?>/g)) {
    const a = attrsOf(m[1]);
    if (a.N) cells[a.N] = Number(a.V);
  }
  return cells;
}

function pageName(xml, fallback) {
  const m = /<Page\b([^>]*)>/.exec(xml);
  if (!m) return fallback;
  const a = attrsOf(m[1]);
  return a.NameU || a.Name || fallback;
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
        cells: {}, text: '', children: [],
      };
      if (stack.length) stack[stack.length - 1].children.push(shape);
      else shapes.push(shape);
      if (!selfClosing) stack.push(shape);
      continue;
    }
    if (name === 'Cell' && stack.length && !closing) {
      const a = attrsOf(m[2]);
      if (a.N) stack[stack.length - 1].cells[a.N] = Number(a.V);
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

// ------------------------------------------------------- shapes → board

const SHAPE_MAP = [
  [/diamond|decision/i, 'decision'],
  [/ellipse|circle|oval/i, 'circle'],
  [/terminator/i, 'terminator'],
  [/parallelogram|data/i, 'data'],
  [/document/i, 'document'],
  [/cylinder|database|store/i, 'database'],
  [/hexagon|prepare/i, 'hexagon'],
  [/cloud/i, 'cloud'],
];

function shapeKind(name) {
  for (const [re, kind] of SHAPE_MAP) if (re.test(name)) return kind;
  return '';
}

const isConnector = (shape) =>
  /connector/i.test(shape.name) || (shape.cells.BeginX !== undefined && shape.cells.EndX !== undefined);

function px(shape, key, fallback = 0) {
  const value = shape.cells[key];
  return Number.isFinite(value) ? value : fallback;
}

export function parseVisio(buffer) {
  return unzip(buffer).then((files) => {
    const names = [...files.keys()];
    const pageFile = names.filter((n) => /^visio\/pages\/page\d+\.xml$/i.test(n)).sort()[0];
    if (!pageFile) throw new Error('that package has no Visio pages');

    const xml = decoder.decode(files.get(pageFile));
    const page = pageName(xml, 'Visio page 1');
    const cells = pageCells(xml);
    const pageW = Number.isFinite(cells.PageWidth) ? cells.PageWidth : 11;
    const pageH = Number.isFinite(cells.PageHeight) ? cells.PageHeight : 8.5;
    const { shapes, connects } = parsePageXml(xml);
    const pages = names.filter((n) => /^visio\/pages\/page\d+\.xml$/i.test(n)).length;

    const items = [];
    const bySheet = new Map();
    const connectors = [];
    const seen = new Set();
    const idFor = (shape) => {
      let id = `vs-${shape.id}`;
      let n = 2;
      while (seen.has(id)) id = `vs-${shape.id}-${n++}`;
      seen.add(id);
      return id;
    };

    const visit = (shape, left, top) => {
      const w = px(shape, 'Width');
      const h = px(shape, 'Height');
      if (isConnector(shape)) {
        connectors.push(shape);
      } else if (w > 0.02 && h > 0.02 && !(shape.children.length && !shape.text)) {
        const id = idFor(shape);
        const box = {
          type: 'box',
          id,
          x: Math.round(left),
          y: Math.round(top),
          w: Math.max(24, Math.round(w * UNIT)),
          h: Math.max(24, Math.round(h * UNIT)),
          label: shape.text,
          shape: shapeKind(shape.name) || undefined,
        };
        items.push(box);
        bySheet.set(shape.id, id);
      }

      // Children of a group are laid out inside it. Visio measures them from
      // the group's lower-left; this is the approximation the converter uses.
      for (const child of shape.children) {
        const cw = px(child, 'Width');
        const ch = px(child, 'Height');
        const cl = left + (px(child, 'PinX') - cw / 2) * UNIT;
        const ct = top + (h - (px(child, 'PinY') + ch / 2)) * UNIT;
        visit(child, cl, ct);
      }
    };

    for (const shape of shapes) {
      const w = px(shape, 'Width');
      const h = px(shape, 'Height');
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
      }
    }

    return {
      board: {
        name: page,
        surface: 'white',
        items,
        view: { x: 0, y: 0, scale: 1 },
      },
      stats: {
        pages,
        shapes: items.filter((it) => it.type === 'box').length,
        arrows,
        skipped: shapes.length + connectors.length - arrows - items.filter((it) => it.type === 'box').length,
      },
    };
  });
}
