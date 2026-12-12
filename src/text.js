// Typesetting with real font outlines, so a cover looks the same everywhere,
// including inside an <img> tag where web fonts cannot load.
const registry = new Map();
export function registerFont(font) { registry.set(font.id, font); return font; }
export function getFont(id) { return registry.get(id) || registry.get('sans') || registry.values().next().value; }
export function fontList() { return [...registry.values()].map((f) => ({ id: f.id, name: f.label, kind: f.kind })); }

const TRACK = { sans: -0.028, grotesk: -0.03, serif: -0.012, italic: -0.012, mono: -0.03, poster: 0.004 };
const STACK = {
  sans: "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans',sans-serif",
  serif: "ui-serif,Georgia,'Times New Roman','Noto Serif',serif",
  mono: "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
};
export const tracking = (font) => TRACK[font.id] ?? 0;
export const covers = (font, str) => { for (const ch of str) if (!font.glyphs[ch]) return false; return true; };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Width of a string in em units (multiply by the font size).
export function widthOf(font, str, track = tracking(font)) {
  if (!covers(font, str)) return [...str].length * (font.kind === 'mono' ? 0.6 : 0.56);
  let w = 0, prev = '';
  for (const ch of str) {
    const g = font.glyphs[ch];
    w += g[0] / 1000 + track;
    if (prev && font.kern[prev + ch]) w += font.kern[prev + ch] / 1000;
    prev = ch;
  }
  return w - track;
}

// Draws one line. `defs` collects the glyph shapes that the line uses.
export function line(font, str, x, y, size, o = {}) {
  const track = o.track ?? tracking(font);
  const w = widthOf(font, str, track) * size;
  const anchor = o.anchor || 'start';
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const paint = (o.stroke ? ` stroke="${o.stroke}" stroke-width="${f((o.strokeWidth || 1) * 1000 / size)}" stroke-linejoin="round" fill="${o.fill || 'none'}"` : o.fill ? ` fill="${o.fill}"` : '') + (o.opacity != null ? ` fill-opacity="${o.opacity}"${o.stroke ? ` stroke-opacity="${o.opacity}"` : ''}` : '');
  if (!covers(font, str)) {
    const fam = STACK[font.kind] || STACK.sans;
    const weight = font.id === 'serif' || font.id === 'italic' ? 400 : font.id === 'mono' ? 500 : 700;
    const sp = o.stroke ? ` stroke="${o.stroke}" stroke-width="${f(o.strokeWidth || 1)}" fill="${o.fill || 'none'}"` : (o.fill ? ` fill="${o.fill}"` : '');
    return `<text x="${f(x)}" y="${f(y)}" font-family="${fam}" font-size="${f(size)}" font-weight="${weight}"${font.id === 'italic' ? ' font-style="italic"' : ''} text-anchor="${anchor}" letter-spacing="${f(track * size)}"${sp}${o.opacity != null ? ` fill-opacity="${o.opacity}"` : ''}${o.attr || ''}>${esc(str)}</text>`;
  }
  let out = '', pen = 0, prev = '';
  for (const ch of str) {
    const g = font.glyphs[ch];
    if (prev && font.kern[prev + ch]) pen += font.kern[prev + ch];
    if (g[1]) {
      const id = `ka-${font.id}-${ch.codePointAt(0).toString(36)}`;
      if (o.defs && !o.defs.has(id)) o.defs.set(id, `<path id="${id}" d="${g[1]}"/>`);
      out += `<use href="#${id}"${pen ? ` x="${Math.round(pen)}"` : ''}/>`;
    }
    pen += g[0] + track * 1000;
    prev = ch;
  }
  return `<g transform="translate(${f(x0)} ${f(y)}) scale(${f(size / 1000, 4)})"${paint}${o.attr || ''}>${out}</g>`;
}

function f(v, d = 2) { const k = 10 ** d; return String(Math.round(v * k) / k); }

function wrap(font, words, limit, track) {
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (cur && widthOf(font, t, track) > limit) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

// Finds the largest size at which a title fits its box, then balances the lines.
export function fit(font, text, box, o = {}) {
  const track = o.track ?? tracking(font);
  const lead = o.lead ?? 1.02;
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return { size: 0, lines: [], width: 0, height: 0, lead };
  let size = o.max;
  const min = o.min || 8;
  const maxLines = o.lines || 3;
  for (;;) {
    let lines = wrap(font, words, box.w / size, track);
    const widest = Math.max(...lines.map((l) => widthOf(font, l, track)));
    const ok = lines.length <= maxLines && widest * size <= box.w && lines.length * size * lead <= box.h;
    if (ok || size <= min) {
      if (lines.length > 1) {
        // Balance: narrow the measure while the line count stays the same.
        let lo = widest * 0.5, hi = box.w / size;
        for (let i = 0; i < 12; i++) {
          const mid = (lo + hi) / 2;
          const t = wrap(font, words, mid, track);
          if (t.length <= lines.length && Math.max(...t.map((l) => widthOf(font, l, track))) <= mid) { hi = mid; lines = t; } else lo = mid;
        }
      }
      const width = Math.max(...lines.map((l) => widthOf(font, l, track))) * size;
      return { size, lines, width, height: lines.length * size * lead, lead, track };
    }
    size *= 0.95;
  }
}
