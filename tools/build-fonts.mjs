// Dev tool: turns open-licence font files into compact outline modules.
// Usage: node tools/build-fonts.mjs <dir with @fontsource packages>
import opentype from 'opentype.js';
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
const out = new URL('../src/fonts/', import.meta.url).pathname;
const fonts = {
  sans: ['geist-sans/files/geist-sans-latin-600-normal.woff', 'Geist SemiBold', 'sans'],
  grotesk: ['bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff', 'Bricolage Grotesque ExtraBold', 'sans'],
  serif: ['instrument-serif/files/instrument-serif-latin-400-normal.woff', 'Instrument Serif', 'serif'],
  italic: ['instrument-serif/files/instrument-serif-latin-400-italic.woff', 'Instrument Serif Italic', 'serif'],
  mono: ['jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff', 'JetBrains Mono Medium', 'mono'],
  poster: ['anton/files/anton-latin-400-normal.woff', 'Anton', 'sans'],
};
let chars = '';
for (let i = 32; i < 127; i++) chars += String.fromCharCode(i);
for (let i = 161; i < 256; i++) chars += String.fromCharCode(i);
chars += '\u2013\u2014‘’“”•…€₹™→←↑↓×−';
const kernSet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;-\'"!?/&';

for (const [id, [file, label, kind]] of Object.entries(fonts)) {
  const buf = fs.readFileSync(path.join(root, 'node_modules/@fontsource', file));
  const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const k = 1000 / font.unitsPerEm;
  const R = (v) => Math.round(v * k);
  const glyphs = {};
  for (const ch of new Set(chars)) {
    const g = font.charToGlyph(ch);
    if (!g || g.index === 0) continue;
    let d = '';
    for (const c of g.getPath(0, 0, font.unitsPerEm).commands) {
      if (c.type === 'M') d += `M${R(c.x)} ${R(c.y)}`;
      else if (c.type === 'L') d += `L${R(c.x)} ${R(c.y)}`;
      else if (c.type === 'Q') d += `Q${R(c.x1)} ${R(c.y1)} ${R(c.x)} ${R(c.y)}`;
      else if (c.type === 'C') d += `C${R(c.x1)} ${R(c.y1)} ${R(c.x2)} ${R(c.y2)} ${R(c.x)} ${R(c.y)}`;
      else if (c.type === 'Z') d += 'Z';
    }
    d = d.replace(/ -/g, '-');
    glyphs[ch] = d ? [R(g.advanceWidth), d] : [R(g.advanceWidth)];
  }
  const kern = {};
  for (const a of kernSet) for (const b of kernSet) {
    const v = R(font.getKerningValue(font.charToGlyph(a), font.charToGlyph(b)));
    if (v) kern[a + b] = v;
  }
  const os2 = font.tables.os2;
  const mod = `// ${label}. Outlines generated from the open-licence font files (SIL OFL 1.1). See FONTS.md.\nexport default ${JSON.stringify({ id, label, kind, asc: R(font.ascender), desc: R(font.descender), cap: R(os2.sCapHeight), xh: R(os2.sxHeight), glyphs, kern })};\n`;
  fs.writeFileSync(path.join(out, id + '.js'), mod);
  console.log(id, Object.keys(glyphs).length, 'glyphs', Object.keys(kern).length, 'kern pairs', (mod.length / 1024).toFixed(0) + ' KB');
}
