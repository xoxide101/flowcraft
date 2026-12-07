// Runs without a browser: builds small .vsdx packages in memory, imports the
// parser through a data: URL (the app has no package.json), and checks shapes,
// text, connectors and both zip methods.
//
//   node test/visio.mjs

import { readFile } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const source = await readFile(new URL('../js/visio.js', import.meta.url), 'utf8');
const { parseVisio, parsePageXml } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

const PAGE = `<VisioDocument><Pages><Page ID="0" NameU="Flow"><PageSheet>
  <Cell N="PageWidth" V="8.5"/><Cell N="PageHeight" V="11"/>
</PageSheet><Shapes>
  <Shape ID="1" NameU="Rectangle">
    <Cell N="PinX" V="2"/><Cell N="PinY" V="9.5"/><Cell N="Width" V="1.5"/><Cell N="Height" V="1"/>
    <Text>Start here</Text>
  </Shape>
  <Shape ID="2" NameU="Decision">
    <Cell N="PinX" V="2"/><Cell N="PinY" V="6"/><Cell N="Width" V="1.5"/><Cell N="Height" V="1"/>
    <Text>Ready?</Text>
  </Shape>
  <Shape ID="3" NameU="Dynamic connector">
    <Cell N="BeginX" V="2"/><Cell N="BeginY" V="9"/><Cell N="EndX" V="2"/><Cell N="EndY" V="6.5"/>
  </Shape>
</Shapes><Connects>
  <Connect FromSheet="3" FromCell="EndX" ToSheet="1"/>
  <Connect FromSheet="3" FromCell="BeginX" ToSheet="2"/>
</Connects></Page></Pages></VisioDocument>`;

// ------------------------------------------------------------------- zip out

let crcTable = null;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function makeZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name);
    const data = Buffer.from(entry.data);
    const raw = entry.deflate ? deflateRawSync(data) : data;
    const method = entry.deflate ? 8 : 0;
    const crc = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(raw.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    locals.push(local, name, raw);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(raw.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);

    offset += 30 + name.length + raw.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eocd]);
}

const zipStored = makeZip([
  { name: 'visio/pages/pages.xml', data: '<Pages/>' },
  { name: 'visio/pages/page1.xml', data: PAGE },
]);
const zipDeflated = makeZip([
  { name: 'visio/pages/page1.xml', data: PAGE, deflate: true },
]);

let failures = 0;
const check = (label, ok, extra = '') => {
  if (ok) console.log(`ok   ${label}`);
  else { failures += 1; console.log(`FAIL ${label}${extra ? ` — ${extra}` : ''}`); }
};

// ---------------------------------------------------------------- xml parser

const parsed = parsePageXml(PAGE);
check('finds three shapes', parsed.shapes.length === 3, String(parsed.shapes.length));
check('reads shape text', parsed.shapes[0].text === 'Start here', parsed.shapes[0].text);
check('reads both connects', parsed.connects.length === 2, JSON.stringify(parsed.connects));

// ---------------------------------------------------------------- stored zip

const stored = await parseVisio(zipStored);
check('page name comes from the Page element', stored.board.name === 'Flow', stored.board.name);
check('two boxes and one arrow', stored.board.items.length === 3, JSON.stringify(stored.board.items.map((i) => i.type)));
check('rectangle keeps its text', stored.board.items[0].label === 'Start here', JSON.stringify(stored.board.items[0]));
check('decision maps to the decision shape', stored.board.items[1].shape === 'decision', JSON.stringify(stored.board.items[1]));
check('positions flip to a top-left page', stored.board.items[0].x === 120 && stored.board.items[0].y === 96, JSON.stringify(stored.board.items[0]));
check('decision sits lower on the page', stored.board.items[1].y === 432, String(stored.board.items[1].y));
const arrow = stored.board.items.find((i) => i.type === 'arrow');
check('connector links the two shapes', Boolean(arrow && arrow.from === stored.board.items[1].id && arrow.to === stored.board.items[0].id), JSON.stringify(arrow));
check('stats count shapes and arrows', stored.stats.shapes === 2 && stored.stats.arrows === 1 && stored.stats.pages === 1, JSON.stringify(stored.stats));

// -------------------------------------------------------------- deflated zip

const deflated = await parseVisio(zipDeflated);
check('deflated packages unpack too', deflated.board.items.length === 3, String(deflated.board.items.length));

let refused = '';
try { await parseVisio(Buffer.from('not a zip at all')); } catch (error) { refused = error.message; }
check('a non-zip is refused', /zip|vsdx/.test(refused), refused);

// ------------------------------------- masters, page names and every page

const PAGES = `<Pages>
  <Page ID="0" NameU="Overview"><PageSheet><Cell N="PageWidth" V="8.5"/><Cell N="PageHeight" V="11"/></PageSheet></Page>
  <Page ID="1" NameU="Details"><PageSheet><Cell N="PageWidth" V="8.5"/><Cell N="PageHeight" V="11"/></PageSheet></Page>
</Pages>`;
const MASTERS = `<Masters><Master ID="7" NameU="Master Box"><Rel r:id="rId1"/></Master><Master ID="8" NameU="Dynamic connector"><Rel r:id="rId2"/></Master></Masters>`;
const RELS = `<Relationships><Relationship Id="rId1" Target="master1.xml"/><Relationship Id="rId2" Target="master2.xml"/></Relationships>`;
const MASTER_BOX = `<MasterContents><Shapes><Shape ID="1"><Cell N="Width" V="2"/><Cell N="Height" V="1"/></Shape></Shapes></MasterContents>`;
const MASTER_CONNECTOR = `<MasterContents><Shapes><Shape ID="1"><Cell N="BeginX" V="0"/><Cell N="EndX" V="1"/></Shape></Shapes></MasterContents>`;
const PAGE_ONE = `<PageContents><Page ID="0" NameU="Overview"><Shapes>
  <Shape ID="1" NameU="Topic" Master="7"><Cell N="PinX" V="2"/><Cell N="PinY" V="9"/><Text>First</Text></Shape>
  <Shape ID="2" NameU="Topic" Master="7"><Cell N="PinX" V="5"/><Cell N="PinY" V="6"/><Text>Second</Text></Shape>
  <Shape ID="3" NameU="Dynamic connector" Master="8"><Cell N="BeginX" V="2"/><Cell N="BeginY" V="9"/><Cell N="EndX" V="5"/><Cell N="EndY" V="6"/></Shape>
</Shapes><Connects>
  <Connect FromSheet="3" FromCell="EndX" ToSheet="1"/>
  <Connect FromSheet="3" FromCell="BeginX" ToSheet="2"/>
</Connects></PageContents>`;
const PAGE_TWO = `<PageContents><Page ID="1" NameU="Details"><Shapes>
  <Shape ID="9" NameU="Rectangle"><Cell N="PinX" V="4"/><Cell N="PinY" V="7"/><Cell N="Width" V="1"/><Cell N="Height" V="1"/><Text>Detail</Text></Shape>
</Shapes></PageContents>`;

const multi = makeZip([
  { name: 'visio/pages/pages.xml', data: PAGES },
  { name: 'visio/pages/page1.xml', data: PAGE_ONE, deflate: true },
  { name: 'visio/pages/page2.xml', data: PAGE_TWO, deflate: true },
  { name: 'visio/masters/masters.xml', data: MASTERS },
  { name: 'visio/masters/_rels/masters.xml.rels', data: RELS },
  { name: 'visio/masters/master1.xml', data: MASTER_BOX },
  { name: 'visio/masters/master2.xml', data: MASTER_CONNECTOR },
]);
const all = await parseVisio(multi);
check('imports every page', all.boards.length === 2, String(all.boards.length));
check('page names come from pages.xml', all.boards[0].name === 'Overview' && all.boards[1].name === 'Details', all.boards.map((b) => b.name).join(','));
check('master sizes fill in missing Width/Height', all.boards[0].items[0].w === 192 && all.boards[0].items[0].h === 96, JSON.stringify(all.boards[0].items[0]));
const multiArrow = all.boards[0].items.find((i) => i.type === 'arrow');
check('master connectors link shapes', Boolean(multiArrow?.from && multiArrow?.to), JSON.stringify(multiArrow));
check('the second page keeps its own items', all.boards[1].items.length === 1 && all.boards[1].items[0].label === 'Detail', JSON.stringify(all.boards[1].items));
check('stats total every page', all.stats.pages === 2 && all.stats.boards === 2 && all.stats.shapes === 3 && all.stats.arrows === 1, JSON.stringify(all.stats));

console.log(failures ? `\n${failures} failure(s)` : '\nall visio checks passed');
process.exit(failures ? 1 : 0);
