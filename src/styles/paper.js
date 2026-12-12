import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, shade, contrast, luminance } from '../color.js';

// Plain paper (the lightest colour of the palette) and the darkest colour, for marks made on it.
const tones = (c) => {
  const all = [c.p.bg, c.p.ink, ...c.p.c].sort((a, b) => luminance(b) - luminance(a));
  return { paper: all[0] === c.p.bg ? shade(c.p.bg, 0.035) : mix(all[0], c.p.bg, 0.05), dark: all[all.length - 1] };
};
// The first palette colour from index i on that stands out against a surface.
const on = (c, surface, i = 0) => { for (let k = 0; k < 4; k++) if (contrast(c.hue(i + k), surface) > 1.35) return c.hue(i + k); return contrast(c.p.ink, surface) > 2 ? c.p.ink : c.p.bg; };
const rect = (x, y, w, h, rx, fill, more = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${rx ? ` rx="${f(rx)}"` : ''} fill="${fill}"${more}/>`;
const disc = (x, y, r, fill, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${more}/>`;
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
// A soft shadow under a path: two black copies, the lower one fainter.
const cast = (d, k = 1) => `<path d="${d}" transform="translate(${f(k * 1.6)} ${f(k * 3.2)})" fill="#000" fill-opacity=".08"/><path d="${d}" transform="translate(${f(k * 0.7)} ${f(k * 1.4)})" fill="#000" fill-opacity=".12"/>`;
const box = (x, y, w, h, rx = 0) => rx ? `M${f(x + rx)} ${f(y)}h${f(w - rx * 2)}a${f(rx)} ${f(rx)} 0 0 1 ${f(rx)} ${f(rx)}v${f(h - rx * 2)}a${f(rx)} ${f(rx)} 0 0 1 ${f(-rx)} ${f(rx)}h${f(rx * 2 - w)}a${f(rx)} ${f(rx)} 0 0 1 ${f(-rx)} ${f(-rx)}v${f(rx * 2 - h)}a${f(rx)} ${f(rx)} 0 0 1 ${f(rx)} ${f(-rx)}Z` : `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
const ring = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0Z`;

// Where a solid object of half-size hw by hh (in units of c.R) goes, and how much to shrink it. It sits at the
// focal point when there is room, and otherwise in the widest free band beside the words.
function spot(c, hw, hh) {
  const t = c.tb, pad = c.u * 4, W = hw * c.R, H = hh * c.R, mid = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
  const x = mid(c.fx, W + pad, c.w - W - pad), y = mid(c.fy, H + pad, c.h - H - pad);
  if (t.w <= 1) return { x, y, k: 1 };
  const kf = Math.min(1, Math.max((Math.max(t.x - x, x - t.x - t.w) - pad) / W, (Math.max(t.y - y, y - t.y - t.h) - pad) / H));
  const up = t.y - pad, down = c.h - t.y - t.h - pad, left = t.x - pad, right = c.w - t.x - t.w - pad;
  const kv = Math.min(1, Math.max(up, down) / (2.15 * H)), kh = Math.min(1, Math.max(left, right) / (2.15 * W)), best = Math.max(kv, kh);
  if (kf >= best * 0.86) return { x, y, k: kf };
  if (best < 0.3) { c.scrim = 0.88; return { x: c.fx, y: c.fy, k: 0.5 }; }
  if (kv >= kh || (c.ax === 0.5 && kv >= 0.45)) return { x: mid(c.fx, W * kv + pad, c.w - W * kv - pad), y: up >= down ? up / 2 : c.h - down / 2, k: kv };
  return { x: right >= left ? c.w - right / 2 : left / 2, y: mid(c.fy, H * kh + pad, c.h - H * kh - pad), k: kh };
}
// Wraps art drawn around 0,0 (100 units make c.R) so that it sits where `spot` put it, turned by `rot` degrees.
const place = (c, s, rot, body, an = '') => `<g transform="translate(${f(s.x)} ${f(s.y)}) rotate(${f(rot)}) scale(${f((s.k * c.R) / 100, 4)})"><g${an}>${body}</g></g>`;

S({ id: 'collage', name: 'Collage', family: 'Paper', font: 'grotesk', about: 'Cut paper shapes layered over each other with small shadows.',
  draw(c) {
    const { r } = c, { paper, dark } = tones(c), s = spot(c, 1.02, 0.98); let out = '';
    const leaf = [];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = (i % 2 ? 15 : 34) * r.range(0.86, 1.1); leaf.push([-48 + Math.cos(a) * d * 0.82, 34 + Math.sin(a) * d * 1.3]); }
    const cuts = [
      [box(-80, -74, 96, 132), c.hue(0), r.range(-9, -4)],
      [ring(36, -34, 47), c.hue(1), 0],
      ['M-26 80a56 56 0 0 1 112 0Z', paper, r.range(-4, 5)],
      [blob(leaf), on(c, c.hue(0), 2), r.range(-8, 8)],
      [box(10, -4, 84, 11), dark === c.p.bg ? c.p.ink : dark, r.range(-24, -16)],
      [ring(-58, -52, 9), paper, 0],
    ];
    cuts.forEach(([d, fill, rot], i) => { out += `<g transform="rotate(${f(rot)})"><g${c.an('drift', { dur: 7 + i * 1.3, delay: i, x: 0, y: -5 - (i % 3) * 3 })}>${cast(d, 0.8)}${path(d, fill)}</g></g>`; });
    return place(c, s, 0, out);
  } });

S({ id: 'torn', name: 'Torn', family: 'Paper', font: 'serif', about: 'A torn paper edge that reveals a second colour underneath.',
  draw(c) {
    const { w, h, r, u } = c, t = c.tb, { paper } = tones(c);
    // Tear away the side of the sheet that has the most room beside the words: right, left, top or bottom.
    const gaps = t.w > 1 ? [w - t.x - t.w, t.x, t.y, h - t.y - t.h] : [w * 0.6, 0, 0, 0], side = gaps.indexOf(Math.max(...gaps));
    const vert = side < 2, L = vert ? h : w, deep = Math.max(u * 6, Math.min(gaps[side] - u * 12, (vert ? w : h) * 0.5)), tilt = r.sign() * Math.min(u * 9, deep * 0.3);
    const pt = (a, d) => (side === 0 ? [w - d, a] : side === 1 ? [d, a] : side === 2 ? [a, d] : [a, h - d]);
    const n = Math.round(L / (u * 1.6)), top = [], core = [], low = [];
    for (let i = 0; i <= n; i++) {
      const a = -u + ((L + u * 2) * i) / n, d = deep + tilt * (i / n - 0.5) + (c.noise(i * 0.09, 2) - 0.5) * u * 9 + (c.noise(i * 0.5, 7) - 0.5) * u * 2.4 + r.range(-0.3, 0.3) * u;
      const rim = u * (0.9 + c.noise(i * 0.3, 11) * 2.2) + r.range(0, 0.5) * u;
      top.push(pt(a, d)); core.push(pt(a, d - rim)); low.push(pt(a, d - rim - u * 1.5));
    }
    const ln = (pts) => pts.map((q) => `${f(q[0])} ${f(q[1])}`).join('L'), band = (a, b) => `M${ln(a)}L${ln(b.slice().reverse())}Z`;
    const a = c.hue(0), b = c.hue(1), far = [pt(L + u, -u), pt(-u, -u)];
    let out = path(`M${ln(top)}L${ln(far)}Z`, c.lin([[mix(a, b, 0.75), 0], [a, 0.55], [shade(a, -0.1), 1]], 0, 0, vert ? 0 : 1, vert ? 1 : 0));
    out += `<g${c.an('pulse', { dur: 7, o: 0.3 })}>${path(`M${ln(top)}L${ln(far)}Z`, c.rad([[shade(a, 0.12), 0, 0.5], [a, 1, 0]], 0.5, 0.5, 0.6))}</g>`;
    out += path(band(top, low), '#000', ' fill-opacity=".2"') + path(band(top, core), paper);
    return out;
  } });

S({ id: 'tape', name: 'Washi', family: 'Paper', font: 'sans', about: 'Strips of patterned washi tape laid across each other at angles.',
  draw(c) {
    const { r } = c, s = spot(c, 1.08, 0.98), { paper } = tones(c); let out = '';
    const th = 24, z = th / 8, jag = (sx) => `l${sx * 3} ${f(sx * z)}l${-sx * 3} ${f(sx * z)}`.repeat(4);
    for (let i = 0; i < 5; i++) {
      const len = r.range(130, 196), x = r.range(-10, 10), y = -76 + i * 38, rot = (i % 2 ? 1 : -1) * r.range(4, 13) + (i === 2 ? 28 : 0), col = c.hue(i), ink = contrast(col, paper) > 1.6 ? paper : c.p.bg;
      const d = `M${f(-len / 2)} ${-th / 2}H${f(len / 2)}${jag(1)}H${f(-len / 2)}${jag(-1)}Z`;
      const mark = [``, `<path d="M${f(-len / 2 + 6)} 0H${f(len / 2 - 6)}" stroke="${ink}" stroke-opacity=".55" stroke-width="${th - 1}" stroke-dasharray="3 7"/>`, `<path d="M${f(-len / 2 + 9)} 0H${f(len / 2 - 6)}" stroke="${ink}" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 12"/>`, `<path d="M${f(-len / 2 + 5)} -6H${f(len / 2 - 5)}M${f(-len / 2 + 5)} 6H${f(len / 2 - 5)}" stroke="${ink}" stroke-opacity=".6" stroke-width="2.4"/>`][(i + r.int(0, 3)) % 4];
      out += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><g${c.an('drift', { dur: 8 + i, delay: i * 0.8, x: 6 * (i % 2 ? 1 : -1), y: 0 })}><path d="${d}" transform="translate(.6 1.6)" fill="#000" fill-opacity=".13"/>${path(d, col, ' fill-opacity=".9"')}${path(`M${f(-len / 2)} ${-th / 2}H${f(len / 2)}v2.2H${f(-len / 2)}Z`, '#fff', ' fill-opacity=".14"')}${mark}</g></g>`;
    }
    return place(c, s, r.range(-6, 6), out);
  } });

S({ id: 'notes', name: 'Sticky Notes', family: 'Paper', font: 'sans', about: 'Three sticky notes overlapping, each lifting slightly at one corner.',
  draw(c) {
    const { r } = c, s = spot(c, 1.02, 0.95), { dark } = tones(c); let out = '';
    [[-36, -24, -9], [32, -30, 7], [2, 26, -3]].forEach(([x, y, rot], i) => {
      const col = c.hue(i), ink = contrast(col, dark) > 2.4 ? dark : c.p.bg, g = c.lin([[shade(col, 0.04), 0], [col, 0.6], [shade(col, -0.07), 1]]);
      out += `<g transform="translate(${x} ${y}) rotate(${f(rot + r.range(-3, 3))})"><g${c.an('drift', { dur: 6 + i * 2, delay: i, x: 0, y: -5 })}>`;
      out += path('M-36 -30H40V30L46 47L-38 44Z', '#000', ' fill-opacity=".09"') + path('M-38 -34H39V32L43 44L-39 42Z', '#000', ' fill-opacity=".1"');
      out += path('M-40 -40H40V26L26 40Q-8 41.5 -40 40Z', g) + path('M-40 -40H40V-27H-40Z', '#000', ' fill-opacity=".05"');
      out += path('M40 26Q33 28 28 27Q29 34 26 40Z', shade(col, -0.16)) + path('M40 26Q33 28 28 27Q29 34 26 40Z', '#fff', ' fill-opacity=".12"');
      if (i === 2) out += rect(-28, -14, 46, 4.4, 2.2, ink, ' fill-opacity=".72"') + rect(-28, -3, 54, 4.4, 2.2, ink, ' fill-opacity=".72"') + rect(-28, 8, 30, 4.4, 2.2, ink, ' fill-opacity=".4"');
      out += '</g></g>';
    });
    return place(c, s, 0, out);
  } });
