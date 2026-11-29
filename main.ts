// news-image-20261128 — "The World in One Page"
// A Node 22 program (standard library only, no network) that draws a
// newspaper front page summing up Saturday 28 November 2026 and writes it
// to /output/entry.png (or $MAKEFUN_OUTPUT_DIR/entry.png when set).
// The picture is drawn pixel by pixel from the stories below, so the two
// runs the grader does produce byte-identical output.
//
// Stories (all reported on 28 Nov 2026; wording stays close to the reports):
//  1. Kunar, Afghanistan — an explosives depot beside a school blows up,
//     killing students.  2. Russia-Ukraine — Moscow claims a record 1,246
//     Ukrainian drones shot down overnight; Kyiv proposes a Black Sea
//     ceasefire.  3. Riyadh — Saudi defences intercept a Houthi cruise
//     missile aimed at the capital.  4. Taiwan — local elections and a
//     nuclear referendum, as China sends warplanes and warships around
//     the island.  5. Victoria, Australia — conservatives win a landslide,
//     ending 12 years of Labor government.  6. Gaza — an Israeli strike
//     kills two Médecins Sans Frontières staff outside a Gaza City clinic.
// Footer: Kenya cult-leader verdict, Germany's 2027 budget, Italy's
// Davis Cup final, and the market rebound.

import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- font --
// A 5x7 pixel font, capitals and digits only (text is upper-cased before
// drawing). Each glyph is 7 rows of 5 bits, '#' on, '.' off.
const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};

// ------------------------------------------------------------- canvas --
// A plain RGB framebuffer with filled-rect / circle / triangle / line
// primitives and wrapped text. Colours are [r, g, b] triples.
type RGB = [number, number, number];
const PAPER: RGB = [247, 243, 234];
const INK: RGB = [24, 24, 28];
const NAVY: RGB = [18, 38, 68];
const RED: RGB = [178, 34, 34];
const GOLD: RGB = [201, 162, 39];
const TEAL: RGB = [14, 110, 110];
const ORANGE: RGB = [214, 110, 26];
const SKY: RGB = [70, 130, 180];
const GREEN: RGB = [46, 125, 50];

const px = new Uint8Array(W * H * 3);
function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) setPixel(i, j, c);
}
function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) setPixel(x, y, c);
  }
}
function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    setPixel(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}
function thickLine(x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void {
  for (let d = -t; d <= t; d++) { line(x0 + d, y0, x1 + d, y1, c); line(x0, y0 + d, x1, y1 + d, c); }
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) =>
    (cx - bx) * (ay - by) - (ax - bx) * (cy - by);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const d0 = d(x1, y1, x2, y2, x, y), d1 = d(x2, y2, x0, y0, x, y), d2 = d(x0, y0, x1, y1, x, y);
    if (!((d0 < 0 || d1 < 0 || d2 < 0) && (d0 > 0 || d1 > 0 || d2 > 0))) setPixel(x, y, c);
  }
}

// Draw one glyph row-set at (x, y), scaled by s. Returns advance width.
function drawChar(x: number, y: number, ch: string, s: number, c: RGB): number {
  const g = GLYPHS[ch] ?? GLYPHS[' '];
  for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++) {
    if (g[r][col] === '#') rect(x + col * s, y + r * s, s, s, c);
  }
  return 6 * s;
}
function textWidth(text: string, s: number): number {
  return text.length * 6 * s - s;
}
function drawText(x: number, y: number, text: string, s: number, c: RGB): number {
  let cx = x;
  for (const ch of text.toUpperCase()) cx += drawChar(cx, y, ch, s, c);
  return cx;
}
// Centred text; returns the x it started at.
function drawCentred(y: number, text: string, s: number, c: RGB): number {
  const x = Math.round((W - textWidth(text, s)) / 2);
  drawText(x, y, text, s, c);
  return x;
}
// Wrap text to lines of at most maxChars, drawing them at line height 9*s.
function drawWrapped(x: number, y: number, text: string, s: number, c: RGB, maxChars: number): number {
  const words = text.toUpperCase().split(' ');
  let line = '', cy = y;
  for (const w of words) {
    if (line && line.length + 1 + w.length > maxChars) {
      drawText(x, cy, line, s, c); cy += 9 * s; line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) { drawText(x, cy, line, s, c); cy += 9 * s; }
  return cy;
}

// ------------------------------------------------------------ PNG out --
// Minimal deterministic PNG encoder: 8-bit RGB, no ancillary chunks, one
// zlib stream, fixed compression level. CRC32 table built at load.
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// -------------------------------------------------------------- icons --
// Small pictograms drawn inside a 120x120 box at (x, y). Each is a few
// flat shapes in the panel's accent colour, readable at thumbnail size.
function burst(x: number, y: number, cx: number, cy: number, r: number, c: RGB): void {
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    const rr = k % 2 === 0 ? r : r * 0.45;
    line(cx, cy, Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), c);
  }
  disc(cx, cy, Math.round(r * 0.3), c);
}
function iconBlast(x: number, y: number): void {
  rect(x, y + 78, 120, 42, [120, 120, 118]); // school block
  rect(x + 14, y + 88, 18, 32, PAPER); rect(x + 44, y + 88, 18, 32, PAPER);
  rect(x + 74, y + 88, 18, 32, PAPER); rect(x + 100, y + 88, 8, 32, PAPER);
  burst(x, y, x + 60, y + 46, 44, ORANGE);
  burst(x, y, x + 60, y + 46, 26, GOLD);
  disc(x + 60, y + 46, 10, RED);
}
function iconDrones(x: number, y: number): void {
  rect(x, y, 120, 120, [30, 42, 58]);
  for (const [dx, dy] of [[18, 26], [86, 20], [52, 58], [26, 84], [88, 82]] as const) {
    line(x + dx, y + dy, x + dx + 16, y + dy, [200, 210, 220]);
    line(x + dx + 8, y + dy - 3, x + dx + 8, y + dy + 3, [200, 210, 220]);
    disc(x + dx + 8, y + dy, 4, [200, 210, 220]);
  }
  line(x + 8, y + 108, x + 112, y + 108, GOLD);
  line(x + 30, y + 112, x + 30, y + 118, GOLD); line(x + 90, y + 112, x + 90, y + 118, GOLD);
}
function iconShield(x: number, y: number): void {
  rect(x, y, 120, 120, [16, 68, 92]);
  tri(x + 60, y + 14, x + 22, y + 34, x + 98, y + 34, [240, 244, 246]);
  rect(x + 22, y + 34, 76, 44, [240, 244, 246]);
  tri(x + 60, y + 106, x + 22, y + 78, x + 98, y + 78, [240, 244, 246]);
  line(x + 38, y + 58, x + 54, y + 74, RED); line(x + 54, y + 74, x + 84, y + 40, RED);
  thickLine(x + 38, y + 58, x + 54, y + 74, 2, RED);
  thickLine(x + 54, y + 74, x + 84, y + 40, 2, RED);
}
function iconBallot(x: number, y: number): void {
  rect(x, y, 120, 120, [14, 110, 110]);
  rect(x + 26, y + 58, 68, 48, PAPER);
  rect(x + 18, y + 48, 84, 12, [220, 220, 214]);
  rect(x + 52, y + 44, 16, 8, NAVY);
  line(x + 36, y + 74, x + 50, y + 92, TEAL); line(x + 50, y + 92, x + 82, y + 62, TEAL);
  thickLine(x + 36, y + 74, x + 50, y + 92, 2, TEAL);
  thickLine(x + 50, y + 92, x + 82, y + 62, 2, TEAL);
  disc(x + 60, y + 26, 12, GOLD); disc(x + 60, y + 26, 7, [14, 110, 110]);
}
function iconParliament(x: number, y: number): void {
  rect(x, y, 120, 120, [96, 28, 44]);
  tri(x + 60, y + 18, x + 20, y + 44, x + 100, y + 44, GOLD);
  rect(x + 26, y + 50, 10, 46, PAPER); rect(x + 55, y + 50, 10, 46, PAPER);
  rect(x + 84, y + 50, 10, 46, PAPER);
  rect(x + 18, y + 96, 84, 8, PAPER);
  line(x + 14, y + 112, x + 106, y + 112, GOLD);
  tri(x + 106, y + 102, x + 106, y + 120, x + 92, y + 111, GOLD);
}
function iconCross(x: number, y: number): void {
  rect(x, y, 120, 120, [240, 240, 236]);
  rect(x + 48, y + 22, 24, 76, RED); rect(x + 22, y + 48, 76, 24, RED);
  line(x + 8, y + 104, x + 52, y + 104, INK); line(x + 68, y + 104, x + 112, y + 104, INK);
  line(x + 60, y + 100, x + 60, y + 108, INK);
}

// ------------------------------------------------------------- layout --
interface Story {
  kicker: string; head: string; sub: string; accent: RGB;
  icon: (x: number, y: number) => void;
}
const STORIES: Story[] = [
  { kicker: 'AFGHANISTAN', head: 'BLAST BESIDE SCHOOL IN KUNAR',
    sub: 'Students killed as a mining explosives depot blows up', accent: ORANGE, icon: iconBlast },
  { kicker: 'UKRAINE WAR', head: 'RECORD DRONE NIGHT OVER RUSSIA',
    sub: 'Moscow claims 1,246 drones downed; Kyiv offers a Black Sea ceasefire', accent: NAVY, icon: iconDrones },
  { kicker: 'SAUDI ARABIA', head: 'MISSILE AIMED AT RIYADH STOPPED',
    sub: 'Saudi defences intercept a Houthi cruise missile', accent: SKY, icon: iconShield },
  { kicker: 'TAIWAN', head: 'TAIWAN VOTES IN LOCAL POLLS',
    sub: 'Nuclear referendum as China sends warplanes and ships', accent: TEAL, icon: iconBallot },
  { kicker: 'AUSTRALIA', head: 'VICTORIA SWINGS RIGHT',
    sub: 'Conservatives win a landslide, ending 12 years of Labor rule', accent: RED, icon: iconParliament },
  { kicker: 'GAZA', head: 'STRIKE KILLS TWO MSF STAFF',
    sub: 'Medical charity says 17 of its staff now killed in Gaza', accent: GREEN, icon: iconCross },
];

function drawPanel(x: number, y: number, w: number, h: number, s: Story): void {
  rect(x, y, w, h, [255, 255, 255]);
  rect(x, y, w, 6, s.accent);
  rect(x, y, w, h, INK); // border drawn as outline below (re-fill edges)
  rect(x + 1, y + 1, w - 2, h - 2, [255, 255, 255]);
  rect(x + 1, y + 1, w - 2, 6, s.accent);
  const ix = x + 14, iy = y + 34;
  rect(ix - 2, iy - 2, 124, 124, s.accent);
  rect(ix, iy, 120, 120, [255, 255, 255]);
  s.icon(ix, iy);
  const tx = ix + 138;
  drawText(tx, y + 22, s.kicker, 2, s.accent);
  drawWrapped(tx, y + 52, s.head, 2, INK, 24);
  drawWrapped(tx, y + 118, s.sub, 2, [70, 70, 74], 24);
}

function main(): void {
  rect(0, 0, W, H, PAPER);
  // Masthead
  rect(16, 16, 992, 132, NAVY);
  rect(16, 16, 992, 6, GOLD);
  drawCentred(34, 'THE WORLD IN ONE PAGE', 4, [255, 255, 255]);
  drawCentred(84, 'SATURDAY 28 NOVEMBER 2026', 4, GOLD);
  drawCentred(124, 'THE DAY\'S WORLD NEWS', 2, [200, 210, 220]);
  // Subhead
  drawCentred(166, 'SIX STORIES, FROM KUNAR TO TAIPEI', 2, RED);
  // Grid: 2 columns x 3 rows
  const gw = 490, gh = 232, gx0 = 16, gy0 = 200, gap = 12;
  STORIES.forEach((s, i) => {
    drawPanel(gx0 + (i % 2) * (gw + gap), gy0 + Math.floor(i / 2) * (gh + gap), gw, gh, s);
  });
  // Footer strip: the rest of the day
  const fy = gy0 + 3 * gh + 2 * gap + 8;
  rect(16, fy, 992, 64, INK);
  drawText(32, fy + 12, 'ALSO TODAY:', 2, GOLD);
  drawWrapped(32, fy + 34, 'Kenya cult leader guilty over 123 deaths - Germany passes 556bn budget - Italy into Davis Cup final - Markets rebound', 1, [240, 240, 236], 118);
  // Thin outer frame
  rect(0, 0, W, 8, INK); rect(0, H - 8, W, 8, INK);
  rect(0, 0, 8, H, INK); rect(W - 8, 0, 8, H, INK);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  const png = encodePNG();
  writeFileSync(join(outDir, 'entry.png'), png);
  // Gate self-check on stderr (the gate itself re-checks the whole file).
  if (png.length > 1048576) console.error(`picture cap: entry.png is ${png.length} bytes (max 1048576)`);
  else console.error(`wrote entry.png: ${png.length} bytes, ${W}x${H}`);
}

main();
