import { registerStyle as S, f } from '../core.js';
import { mix, rgba, shade, contrast } from '../color.js';
import { hash } from '../rng.js';

// The name as separate upper-case characters: no spaces, and accents stay with their letter.
const glyphs = (name, max = 12) => { const g = String(name || '').toUpperCase().match(/[^\s\p{M}]\p{M}*/gu) || []; return (g.length ? g : Array.from('KEYART')).slice(0, max); };
const initials = (name, max = 2) => {
  const ws = String(name || '').trim().split(/[\s\-_/.]+/).map((x) => x.replace(/^[^\p{L}\p{N}]+/u, '')).filter(Boolean);
  return ws.slice(0, max).map((x) => glyphs(x, 1)[0]).join('') || 'K';
};
const word = (name, max = 12) => Array.from(String(name || '').trim().toUpperCase() || 'KEYART').slice(0, max).join('').trim();

// A clear place for a solid object: the focal point, or the roomiest gap beside the words when they sit on it.
const spot = (c, k = 1) => {
  const { w, h, u, tb } = c, fit = ([x, y]) => [x, y, Math.min(c.room(x, y), Math.min(x, w - x, y, h - y) - u * 4)];
  let best = fit([c.fx, c.fy]);
  if (tb.w > 1 && best[2] < c.R * 0.5) for (const q of [[w / 2, tb.y / 2], [w / 2, (tb.y + tb.h + h) / 2], [tb.x / 2, h / 2], [(tb.x + tb.w + w) / 2, h / 2]]) { const t = fit(q); if (t[2] > best[2]) best = t; }
  return { x: best[0], y: best[1], s: Math.max(u * 5, Math.min(c.R * k, best[2])) };
};

S({ id: 'outline', name: 'Outline', family: 'Type', font: 'grotesk', about: 'The name as one giant outlined word that runs off the edge of the frame.',
  draw(c) {
    const { w, h, p, u, tb } = c, cap = 0.859, gap = u * 5, a = c.hue(0);
    // Beside the words the letters fill the height. Otherwise they take the band above or below the words.
    const beside = c.ar >= 2.6 || c.ay === 0.5 || tb.w <= 1, free = beside ? h : c.ay === 1 ? tb.y - gap : h - tb.y - tb.h - gap;
    const capH = beside ? h * 1.14 : Math.max(h * 0.2, Math.min(free * 1.04, h * 0.64, w * 0.56)), size = capH / cap;
    const top = beside ? (h - capH) / 2 : Math.min(-capH * 0.1, free - capH), base = !beside && c.ay === 0 ? h - top : top + capH;
    const t = word(c.name, 14), W = c.widthOf('poster', t, 0.01) * size;
    const xa = beside && tb.w > 1 && c.ax === 0 ? tb.x + tb.w + gap * 1.6 : u * 4, xb = beside && tb.w > 1 && c.ax === 1 ? tb.x - gap * 1.6 : w;
    let x = xb < w ? xb - W : Math.max(xa, Math.min(w * 1.05, xb) - W), vis = '', x0 = x;
    for (const ch of t) { const adv = (c.widthOf('poster', ch) + 0.01) * size; if (x + adv > 0 && x < w) { if (!vis) x0 = x; vis += ch; } x += adv; }
    const paint = c.lin([[a, 0], [mix(a, beside ? c.hue(1) : p.bg, 0.7), 1]], 0, c.ay === 0 && !beside ? 1 : 0, 0, c.ay === 0 && !beside ? 0 : 1);
    if (beside && c.ax === 0.5) c.scrim = 0.85;
    return c.line('poster', vis.trim() ? vis : t, x0, base, size, { stroke: paint, strokeWidth: Math.max(1.2, u * 0.42), fill: rgba(a, 0.05), track: 0.01, attr: c.an('drift', { dur: 18, x: -u * 4, y: 0 }) });
  } });

S({ id: 'vertical', name: 'Vertical', family: 'Type', font: 'sans', about: 'The name set on its side, running up one edge of the frame.',
  draw(c) {
    const { w, h, p, u, tb } = c, cap = 0.859, t = word(c.name, 16), n = Array.from(t).length, em = c.widthOf('poster', t, 0.02);
    const m = c.ar >= 2.6 ? h * 0.17 : Math.min(w, h) * 0.085, gap = u * 6, lo = Math.min(w * 0.11, h * 0.3), hi = Math.min(w * 0.2, h * 0.42);
    let y0 = m, y1 = h - m;
    // Where the column would cross the words, it keeps to the longer run above or below them.
    if (tb.w > 1 && (c.ax === 1 ? tb.x < m + hi + gap : tb.x + tb.w > w - m - hi - gap)) { if (tb.y - gap - m >= h - m - tb.y - tb.h - gap) y1 = tb.y - gap; else y0 = tb.y + tb.h + gap; }
    const len = Math.max(u * 10, y1 - y0), size = Math.max(lo, Math.min(hi, (len / em) * cap)) / cap, X = c.ax === 1 ? m + size * cap : w - m;
    const fill = c.lin([[c.hue(0), 0], [mix(c.hue(0), c.hue(1), 0.65), 1]], 0, 0, 1, 0), o = { fill, attr: c.an('drift', { dur: 16, x: u * 3, y: 0 }) };
    let out;
    if (em * size > len * 1.001) {
      // Too long for the edge: start at the foot and let the frame crop the rest.
      let vis = '', s = 0;
      for (const ch of t) { if (s < y1 + size * 0.1) vis += ch; s += (c.widthOf('poster', ch) + 0.02) * size; }
      out = `<g transform="rotate(-90 ${f(X)} ${f(y1)})">${c.line('poster', vis, X, y1, size, { ...o, track: 0.02 })}</g>`;
    } else {
      // Short enough: letterspace it so it spans the whole run.
      const track = 0.02 + Math.min(0.7, n > 1 ? (len - em * size) / (size * (n - 1)) : 0), yc = (y0 + y1) / 2;
      out = `<g transform="rotate(-90 ${f(X)} ${f(yc)})">${c.line('poster', t, X, yc, size, { ...o, track, anchor: 'middle' })}</g>`;
    }
    const rx = c.ax === 1 ? X + gap * 0.6 : X - size * cap - gap * 0.6;
    return out + `<rect x="${f(rx)}" y="${f(y0)}" width="${f(Math.max(1, u * 0.16))}" height="${f(len)}" fill="${p.ink}" fill-opacity=".28"/>`;
  } });

S({ id: 'extrude', name: 'Extrude', family: 'Type', font: 'sans', about: 'The initials as a solid block of colour with a long shadow pulled out behind them.',
  draw(c) {
    const { p, u } = c, ini = initials(c.name), { x, y, s } = spot(c, 0.96), cap = 0.66, a = c.hue(0), dir = c.ax === 1 ? -1 : 1;
    const em = c.widthOf('grotesk', ini), k = 0.3, size = Math.min((s * 2) / (em + k), (s * 2) / (cap + k)), d = size * k;
    const step = Math.max(0.75, u * 0.24), n = Math.ceil(d / step), id = c.id();
    c.def(`<g id="${id}">${c.line('grotesk', ini, 0, 0, size, { anchor: 'middle' })}</g>`);
    const px = x - (dir * d) / 2, py = y + (cap * size) / 2 - d / 2;
    let side = '';
    for (let i = n; i >= 1; i--) side += `<use href="#${id}" x="${f(px + (dir * d * i) / n)}" y="${f(py + (d * i) / n)}"/>`;
    const deep = c.lin([[shade(a, -0.16), 0], [shade(a, -0.34), 1]], 0, 0, 1, 1);
    c.scrim = 0.4;
    return `<g${c.an('breathe', { dur: 9, s: 1.03 })}><g fill="${deep}">${side}</g><use href="#${id}" x="${f(px)}" y="${f(py)}" fill="${c.lin([[shade(a, 0.08), 0], [a, 1]], 0, 0, 0, 1)}"/></g>`;
  } });

S({ id: 'sliced', name: 'Sliced', family: 'Type', font: 'grotesk', about: 'The first letter cut into horizontal strips that slide out of line.',
  draw(c) {
    const { r, p, u } = c, ini = initials(c.name, 1), { x, y, s } = spot(c, 0.98), cap = 0.66, a = c.hue(0), b = c.hue(1);
    const em = c.widthOf('grotesk', ini), size = Math.min((s * 1.8) / cap, (s * 1.5) / em), H = size * cap, top = y - H / 2, n = 7, sh = (H * 1.06) / n, id = c.id();
    c.def(`<g id="${id}">${c.line('grotesk', ini, 0, 0, size, { anchor: 'middle' })}</g>`);
    let out = '';
    for (let i = 0; i < n; i++) {
      const cp = c.id(), dx = (i % 2 ? 1 : -1) * r.range(0.12, 1) * Math.min(s * 0.22, em * size * 0.2), yy = top - H * 0.03 + i * sh;
      c.def(`<clipPath id="${cp}"><rect x="${f(x - s * 1.6)}" y="${f(yy)}" width="${f(s * 3.2)}" height="${f(sh - Math.max(1, u * 0.5))}"/></clipPath>`);
      out += `<g clip-path="url(#${cp})"><g${c.an('drift', { dur: 5 + (i % 3) * 2, delay: i, x: -dx * 0.6, y: 0 })}><use href="#${id}" x="${f(x + dx)}" y="${f(top + H)}" fill="${mix(a, b, i / (n - 1))}"/></g></g>`;
    }
    c.scrim = 0.4;
    return out;
  } });
