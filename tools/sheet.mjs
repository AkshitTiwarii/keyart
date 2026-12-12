// Dev tool: renders a contact sheet of covers to PNG for review.
// node tools/sheet.mjs out.png [--name "X"] [--only a,b] [--size og] [--palette p] [--cols 4] [--family F] [--mode styles|palettes|sizes|names]
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import { keyart, styles, palettes, sizes } from './entry.mjs';
const args = process.argv.slice(2);
const out = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > 0 ? args[i + 1] : d; };
const name = opt('name', 'Keyart');
const mode = opt('mode', 'styles');
const cols = +opt('cols', 4);
const size = opt('size', 'og');
const sz = sizes.find((s) => s.id === size) || sizes[0];
let items = [];
if (mode === 'styles') {
  let list = styles;
  if (opt('only')) list = list.filter((s) => opt('only').split(',').includes(s.id));
  if (opt('family')) list = list.filter((s) => s.family === opt('family'));
  const names = (opt('names', '') || '').split('|').filter(Boolean);
  items = list.map((s, i) => ({ label: s.id, o: { variant: s.id, palette: opt('palette'), size, subtitle: opt('subtitle'), kicker: opt('kicker'), layout: opt('layout'), font: opt('font'), remix: +opt('remix', 0) }, name: names.length ? names[i % names.length] : name }));
} else if (mode === 'palettes') {
  items = palettes.map((p) => ({ label: p.id, o: { variant: opt('variant', 'aurora'), palette: p.id, size }, name }));
} else if (mode === 'names') {
  items = opt('names').split('|').map((n) => ({ label: n, o: { size, subtitle: opt('subtitle') }, name: n }));
} else if (mode === 'sizes') {
  items = sizes.map((s) => ({ label: s.id, o: { variant: opt('variant'), palette: opt('palette'), size: s.id, subtitle: opt('subtitle'), kicker: opt('kicker') }, name, sz: s }));
}
const cw = 600, gap = 16;
let x = gap, y = gap, rowH = 0, body = '', col = 0;
for (const it of items) {
  const s = it.sz || sz;
  const ch = mode === 'sizes' ? 300 : Math.round((cw * s.h) / s.w);
  const w2 = mode === 'sizes' ? Math.round((ch * s.w) / s.h) : cw;
  if (mode === 'sizes' ? x + w2 > cols * (cw + gap) : col >= cols) { x = gap; y += rowH + gap + 18; rowH = 0; col = 0; }
  const svg = keyart(it.name, it.o);
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  body += `<svg x="${x}" y="${y}" width="${w2}" height="${ch}" viewBox="0 0 ${s.w} ${s.h}">${inner}</svg><text x="${x}" y="${y + ch + 13}" font-family="monospace" font-size="12" fill="#888">${it.label}</text>`;
  x += w2 + gap; rowH = Math.max(rowH, ch); col++;
}
const W = cols * (cw + gap) + gap, H = y + rowH + gap + 18;
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#1b1b1e"/>${body}</svg>`;
const png = new Resvg(sheet, { font: { loadSystemFonts: true } }).render().asPng();
fs.writeFileSync(out, png);
console.log(out, W + 'x' + H, (png.length / 1024).toFixed(0) + ' KB', items.length, 'covers');
