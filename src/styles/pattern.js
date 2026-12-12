import { registerStyle as S, f } from '../core.js';
import { mix } from '../color.js';

const P = (pts) => 'M' + pts.map((q) => f(q[0], 2) + ' ' + f(q[1], 2)).join('L') + 'Z';
const circ = (x, y, r, a) => `<circle cx="${f(x, 2)}" cy="${f(y, 2)}" r="${f(r, 2)}" ${a}/>`;
export const unit = (c, k = 1) => Math.max(8, Math.round(Math.max(c.u * 5, Math.min(c.R * 0.3, c.u * 14)) * k));

// Lets the ground colour wash back over a pattern on the title's side, so the words stay clear.
export function veil(c, ground, k = 0.95) {
  const { w, h, tb } = c;
  c.surface = ground;
  if (tb.w <= 1) return '';
  const tx = tb.x + tb.w / 2, ty = tb.y + tb.h / 2;
  if (Math.hypot(c.fx - tx, c.fy - ty) < Math.min(w, h) * 0.12) { c.scrim = 0.96; return ''; }
  c.scrim = 0.7;
  const ex = tx + (c.fx - tx) * 1.2, ey = ty + (c.fy - ty) * 1.2;
  return `<rect width="${w}" height="${h}" fill="${c.lin([[ground, 0, k], [ground, 0.4, k * 0.86], [ground, 0.78, k * 0.2], [ground, 1, 0]], tx, ty, ex, ey, true)}"/>`;
}

// Repeats one tile over the whole cover.
export function tiled(c, tw, th, inner, o = {}) {
  const { w, h, p } = c, id = c.id(), ground = o.ground || p.bg;
  c.def(`<pattern id="${id}" width="${f(tw, 2)}" height="${f(th, 2)}" patternUnits="userSpaceOnUse"${o.rot ? ` patternTransform="rotate(${f(o.rot)})"` : ''}>${inner}</pattern>`);
  const move = o.rot ? c.an('drift', { dur: 16, x: tw * 0.5, y: th * 0.5 }) : c.an('slide', { dur: o.dur || 16, x: -tw });
  const base = ground === p.bg ? '' : `<rect width="${w}" height="${h}" fill="${ground}"/>`;
  return `${base}<rect x="${f(-tw)}" y="${f(-th)}" width="${f(w + tw * 3)}" height="${f(h + th * 2)}" fill="url(#${id})"${move}/>${veil(c, ground, o.veil)}`;
}

S({ id: 'herringbone', name: 'Herringbone', family: 'Pattern', font: 'serif', about: 'Slanted bricks laid in a herringbone weave.',
  draw(c) {
    const s = unit(c, 0.62), t = Math.round(s * 0.5), bg = c.p.bg, sw = f(Math.max(1, t * 0.14), 2);
    const a = mix(bg, c.hue(0), 0.82), b = mix(bg, c.hue(1), 0.7);
    let d = '';
    for (let k = -1; k <= 1; k++) d += `M0 ${t + k * t}L${s} ${k * t}M${s} ${f(t * (k - 0.5))}L${2 * s} ${f(t * (k + 0.5))}`;
    return tiled(c, 2 * s, t, `<rect width="${s}" height="${t}" fill="${a}"/><rect x="${s}" width="${s}" height="${t}" fill="${b}"/><path d="${d}M0 0V${t}M${s} 0V${t}M${2 * s} 0V${t}" stroke="${bg}" stroke-width="${sw}" fill="none"/>`);
  } });

S({ id: 'scales', name: 'Scales', family: 'Pattern', font: 'grotesk', about: 'Rows of rounded scales that overlap like roof tiles.',
  draw(c) {
    const s = unit(c, 0.8), r = s / 2, bg = c.p.bg, sw = f(Math.max(1, s * 0.035), 2);
    const tone = [mix(bg, c.hue(0), 0.5), mix(bg, c.hue(1), 0.5)];
    const one = (x, y, k) => circ(x, y, r, `fill="${tone[k]}" stroke="${bg}" stroke-width="${sw}"`) + circ(x, y, r * 0.62, `fill="none" stroke="${bg}" stroke-opacity=".5" stroke-width="${sw}"`) + circ(x, y, r * 0.2, `fill="${bg}" fill-opacity=".55"`);
    return tiled(c, s, s, one(0, s, 0) + one(s, s, 0) + one(r, r, 1) + one(0, 0, 0) + one(s, 0, 0) + one(r, -r, 1));
  } });

S({ id: 'terrazzo', name: 'Terrazzo', family: 'Pattern', font: 'grotesk', about: 'Chips of stone scattered through a polished floor.',
  draw(c) {
    const { w, h, r, u, p } = c, ground = mix(p.bg, p.ink, 0.04), d = ['', '', '', ''];
    const n = Math.min(300, Math.round((70 * w * h) / (u * u * 10000)));
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, sz = u * r.range(1.2, 5.2), k = r.int(3, 6), a0 = r() * 6.28, pts = [];
      if (c.clear(x, y, u * 4, u * 5) < 0.5) continue;
      for (let j = 0; j < k; j++) { const a = a0 + (j / k) * 6.28 + r.range(-0.3, 0.3), rr = sz * r.range(0.55, 1); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]); }
      d[i % 4] += P(pts);
    }
    c.surface = ground; c.scrim = 0.35;
    const cols = [c.hue(0), c.hue(1), c.hue(2), mix(p.ink, ground, 0.35)];
    return `<rect width="${w}" height="${h}" fill="${ground}"/>` + d.map((x, i) => (x ? `<path d="${x}" fill="${cols[i]}" stroke="${cols[i]}" stroke-width="${f(u * 0.5)}" stroke-linejoin="round"/>` : '')).join('');
  } });

S({ id: 'plaid', name: 'Plaid', family: 'Pattern', font: 'serif', about: 'Crossing bands of colour, woven like a tartan blanket.',
  draw(c) {
    const s = unit(c, 1.5), a = c.hue(0), b = c.hue(1), ink = c.p.ink, ground = mix(c.p.bg, a, 0.2);
    const band = (v, x, wd, col, o) => (v ? `<rect x="${f(x * s, 2)}" width="${f(wd * s, 2)}" height="${s}" fill="${col}" fill-opacity="${o}"/>` : `<rect y="${f(x * s, 2)}" height="${f(wd * s, 2)}" width="${s}" fill="${col}" fill-opacity="${o}"/>`);
    let inner = '';
    for (const v of [1, 0]) inner += band(v, 0, 0.36, a, 0.5) + band(v, 0.5, 0.14, b, 0.6) + band(v, 0.76, 0.03, ink, 0.55) + band(v, 0.86, 0.03, ink, 0.55) + band(v, 0.17, 0.02, c.p.bg, 0.7);
    return tiled(c, s, s, inner, { ground });
  } });

S({ id: 'polka', name: 'Polka', family: 'Pattern', font: 'grotesk', about: 'Evenly spaced dots in two colours and two sizes.',
  draw(c) {
    const s = unit(c, 0.72), q = s / 4;
    return tiled(c, s, s, circ(q, q, s * 0.17, `fill="${c.hue(0)}"`) + circ(3 * q, 3 * q, s * 0.17, `fill="${c.hue(1)}"`) + circ(3 * q, q, s * 0.05, `fill="${c.p.ink}" fill-opacity=".5"`) + circ(q, 3 * q, s * 0.05, `fill="${c.p.ink}" fill-opacity=".5"`));
  } });

S({ id: 'memphis', name: 'Memphis', family: 'Pattern', font: 'grotesk', about: 'Squiggles, dots and triangles tossed about like an eighties print.',
  draw(c) {
    const { w, h, r, u, p } = c, g = Math.max(u * 11, c.R * 0.42), sw = f(u * 0.9); let out = '';
    for (let gy = 0; gy < h + g; gy += g) for (let gx = 0; gx < w + g; gx += g) {
      const x = gx + r.range(0.2, 0.8) * g - g / 2, y = gy + r.range(0.2, 0.8) * g - g / 2, s = g * r.range(0.2, 0.3), col = c.hue(r.int(0, 3)), rot = f(r.range(0, 360)), kind = r.int(0, 5);
      if (c.clear(x, y, u * 7, u * 4) < 0.6) continue;
      const tr = `transform="rotate(${rot} ${f(x)} ${f(y)})"`;
      if (kind === 0) { let d = `M${f(x - s * 1.4)} ${f(y)}`; for (let i = 1; i <= 6; i++) d += `L${f(x - s * 1.4 + (i * s * 2.8) / 6)} ${f(y + (i % 2 ? -s * 0.45 : 0))}`; out += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${tr}/>`; }
      else if (kind === 1) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * 0.75)}" fill="none" stroke="${col}" stroke-width="${sw}"/>`;
      else if (kind === 2) out += `<path d="${P([[x, y - s], [x + s, y + s * 0.8], [x - s, y + s * 0.8]])}" fill="${col}" ${tr}/>`;
      else if (kind === 3) { let d = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) d += `M${f(x + (i - 1) * s * 0.7 - u * 0.5)} ${f(y + (j - 1) * s * 0.7)}a${f(u * 0.5)} ${f(u * 0.5)} 0 1 0 ${f(u)} 0a${f(u * 0.5)} ${f(u * 0.5)} 0 1 0 ${f(-u)} 0`; out += `<path d="${d}" fill="${p.ink}" ${tr}/>`; }
      else if (kind === 4) out += `<path d="M${f(x - s)} ${f(y)}H${f(x + s)}M${f(x)} ${f(y - s)}V${f(y + s)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" ${tr}/>`;
      else out += `<path d="M${f(x - s)} ${f(y)}A${f(s)} ${f(s)} 0 0 1 ${f(x + s)} ${f(y)}Z" fill="${col}" ${tr}/>`;
    }
    c.scrim = 0.4;
    return out;
  } });

S({ id: 'quatrefoil', name: 'Quatrefoil', family: 'Pattern', font: 'serif', about: 'Four-lobed clover outlines linked into a trellis.',
  draw(c) {
    const s = unit(c, 0.8), m = s / 2, r = s * 0.27, a = `fill="none" stroke="${c.hue(0)}" stroke-width="${f(Math.max(1, s * 0.045), 2)}"`;
    let inner = '';
    for (const [x, y] of [[m, m - r], [m, m + r], [m - r, m], [m + r, m]]) inner += circ(x, y, r, a);
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) inner += circ(x, y, s * 0.07, `fill="${c.hue(1)}"`);
    return tiled(c, s, s, inner + circ(m, m, r * 0.5, `fill="${c.p.bg}" stroke="${c.hue(1)}" stroke-width="${f(Math.max(1, s * 0.03), 2)}"`));
  } });

S({ id: 'meander', name: 'Meander', family: 'Pattern', font: 'serif', caps: true, about: 'Rows of the Greek key, the oldest border there is.',
  draw(c) {
    const a = Math.max(2, Math.round(unit(c, 0.6) / 8)), s = a * 8, k = (n) => n * a;
    const d = `M0 ${k(7)}H${k(7)}V${k(1)}H${k(1)}V${k(5)}H${k(5)}V${k(3)}H${k(3)}M${k(7)} ${k(7)}H${s}`;
    return tiled(c, s, s + a * 2, `<path d="${d}" fill="none" stroke="${c.hue(0)}" stroke-width="${f(a * 0.9, 2)}" stroke-linecap="square"/><rect y="${f(s + a * 0.6, 2)}" width="${s}" height="${f(a * 0.5, 2)}" fill="${c.hue(1)}"/>`);
  } });

S({ id: 'seigaiha', name: 'Seigaiha', family: 'Pattern', font: 'serif', about: 'The Japanese wave pattern, drawn as rings rising in rows.',
  draw(c) {
    const s = unit(c, 0.9), r = s / 2, bg = c.p.bg, col = c.hue(0), sw = f(Math.max(1, s * 0.035), 2);
    const one = (x, y) => { let o = circ(x, y, r, `fill="${bg}" stroke="${col}" stroke-width="${sw}"`); for (const k of [0.74, 0.48, 0.22]) o += circ(x, y, r * k, `fill="none" stroke="${k < 0.4 ? c.hue(1) : col}" stroke-width="${sw}"`); return o; };
    return tiled(c, s, s, one(r, 0) + one(0, r) + one(s, r) + one(r, s) + one(0, s + r) + one(s, s + r));
  } });

S({ id: 'asanoha', name: 'Asanoha', family: 'Pattern', font: 'serif', about: 'The hemp leaf pattern, a lattice of six-pointed stars.',
  draw(c) {
    const s = unit(c, 0.86), H = Math.round(s * Math.sqrt(3)), m = s / 2;
    let d = `M0 0H${s}M0 ${f(H / 2, 2)}H${s}M0 ${H}H${s}M0 0L${s} ${H}M${s} 0L0 ${H}`;
    const star = (cx, cy, vs) => { for (const [x, y] of vs) d += `M${f(cx, 2)} ${f(cy, 2)}L${f(x, 2)} ${f(y, 2)}`; };
    star(m, H / 6, [[0, 0], [s, 0], [m, H / 2]]); star(m, (5 * H) / 6, [[m, H / 2], [0, H], [s, H]]);
    for (const x of [0, s]) { star(x, H / 3, [[x, 0], [x - m, H / 2], [x + m, H / 2]]); star(x, (2 * H) / 3, [[x - m, H / 2], [x + m, H / 2], [x, H]]); }
    return tiled(c, s, H, `<path d="${d}" fill="none" stroke="${c.hue(0)}" stroke-width="${f(Math.max(1, s * 0.028), 2)}" stroke-linecap="round"/>`);
  } });

S({ id: 'shippo', name: 'Shippo', family: 'Pattern', font: 'serif', about: 'Interlocking circles that form petals, known as seven treasures.',
  draw(c) {
    const s = unit(c, 0.9), m = s / 2, r = s / Math.SQRT2, a = `fill="none" stroke="${c.hue(0)}" stroke-width="${f(Math.max(1, s * 0.03), 2)}"`;
    let inner = '';
    for (let i = -1; i <= 3; i++) for (let j = -1; j <= 3; j++) if ((i + j) % 2 === 0) inner += circ(i * m, j * m, r, a);
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s], [m, m]]) inner += circ(x, y, s * 0.045, `fill="${c.hue(1)}"`);
    return tiled(c, s, s, inner);
  } });

S({ id: 'houndstooth', name: 'Houndstooth', family: 'Pattern', font: 'poster', about: 'The broken check of a classic wool jacket.',
  draw(c) {
    const a = Math.max(3, Math.round(unit(c, 0.5) / 4)), k = (pts) => P(pts.map(([x, y]) => [x * a, y * a]));
    const d = k([[0, 0], [2, 0], [2, 2], [0, 2]]) + k([[2, 0], [3, 0], [2, 1]]) + k([[4, 0], [4, 1], [3, 2], [2, 2]]) + k([[0, 2], [1, 2], [0, 3]]) + k([[2, 2], [2, 3], [1, 4], [0, 4]]);
    return tiled(c, a * 4, a * 4, `<path d="${d}" fill="${mix(c.p.bg, c.p.ink, 0.86)}"/>`, { ground: mix(c.p.bg, c.hue(0), 0.14) });
  } });

S({ id: 'gingham', name: 'Gingham', family: 'Pattern', font: 'serif', about: 'The even check of a picnic cloth.',
  draw(c) {
    const s = unit(c, 0.42), col = c.hue(0);
    return tiled(c, s * 2, s * 2, `<rect width="${s}" height="${s * 2}" fill="${col}" fill-opacity=".45"/><rect width="${s * 2}" height="${s}" fill="${col}" fill-opacity=".45"/>`);
  } });

S({ id: 'bricks', name: 'Bricks', family: 'Pattern', font: 'poster', about: 'A plain brick wall in running bond.',
  draw(c) {
    const b = unit(c, 0.34), L = b * 3, bg = c.p.bg, a = mix(bg, c.hue(0), 0.72), sw = f(Math.max(1.5, b * 0.14), 2);
    const inner = `<rect width="${L}" height="${b * 2}" fill="${a}"/><rect x="${f(L / 2, 2)}" y="${b}" width="${f(L / 2, 2)}" height="${b}" fill="${mix(a, c.hue(1), 0.4)}"/><rect width="${f(L / 2, 2)}" height="${b}" fill="${mix(a, c.p.ink, 0.12)}"/><path d="M0 0H${L}M0 ${b}H${L}M0 ${b * 2}H${L}M0 0V${b}M${L} 0V${b}M${f(L / 2, 2)} ${b}V${b * 2}" stroke="${bg}" stroke-width="${sw}" fill="none"/>`;
    return tiled(c, L, b * 2, inner);
  } });

S({ id: 'basket', name: 'Basket', family: 'Pattern', font: 'grotesk', about: 'Bundles of three strips woven over and under.',
  draw(c) {
    const s = unit(c, 0.5), g = s / 3, pad = g * 0.16; let inner = '';
    const bar = (x, y, wd, ht, col) => `<rect x="${f(x + pad, 2)}" y="${f(y + pad, 2)}" width="${f(wd - pad * 2, 2)}" height="${f(ht - pad * 2, 2)}" rx="${f(g * 0.2, 2)}" fill="${col}"/>`;
    for (let i = 0; i < 3; i++) inner += bar(0, i * g, s, g, c.hue(0)) + bar(s + i * g, 0, g, s, c.hue(1)) + bar(i * g, s, g, s, c.hue(1)) + bar(s, s + i * g, s, g, c.hue(0));
    return tiled(c, s * 2, s * 2, inner);
  } });

S({ id: 'stars', name: 'Stars', family: 'Pattern', font: 'grotesk', prefers: 'dark', about: 'A regular field of four-pointed stars, large and small.',
  draw(c) {
    const s = unit(c, 0.8), m = s / 2;
    const star = (x, y, r) => `M${f(x, 2)} ${f(y - r, 2)}Q${f(x, 2)} ${f(y, 2)} ${f(x + r, 2)} ${f(y, 2)}Q${f(x, 2)} ${f(y, 2)} ${f(x, 2)} ${f(y + r, 2)}Q${f(x, 2)} ${f(y, 2)} ${f(x - r, 2)} ${f(y, 2)}Q${f(x, 2)} ${f(y, 2)} ${f(x, 2)} ${f(y - r, 2)}Z`;
    let small = '';
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) small += star(x, y, s * 0.16);
    return tiled(c, s, s, `<path d="${star(m, m, s * 0.36)}" fill="${c.hue(0)}"/><path d="${small}" fill="${c.hue(1)}"/>`);
  } });

S({ id: 'floral', name: 'Floral', family: 'Pattern', font: 'italic', about: 'Small six-petalled flowers set out like wallpaper.',
  draw(c) {
    const s = unit(c, 0.84), m = s / 2;
    const flower = (x, y, r, col, eye) => { let o = ''; for (let i = 0; i < 6; i++) o += `<ellipse cx="${f(x, 2)}" cy="${f(y - r * 0.56, 2)}" rx="${f(r * 0.24, 2)}" ry="${f(r * 0.44, 2)}" fill="${col}" transform="rotate(${i * 60} ${f(x, 2)} ${f(y, 2)})"/>`; return o + circ(x, y, r * 0.17, `fill="${eye}"`); };
    let inner = flower(m, m, s * 0.36, c.hue(0), c.hue(2));
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) inner += flower(x, y, s * 0.2, c.hue(1), c.hue(0));
    return tiled(c, s, s, inner);
  } });

S({ id: 'zellige', name: 'Zellige', family: 'Pattern', font: 'serif', about: 'Eight-pointed stars set edge to edge, as in Moroccan tilework.',
  draw(c) {
    const s = unit(c, 0.9), m = s / 2, bg = c.p.bg, sw = f(Math.max(1, s * 0.03), 2);
    const star = (x, y, r, col) => { const q = r * 0.7071; return `<path d="${P([[x - q, y - q], [x + q, y - q], [x + q, y + q], [x - q, y + q]])}${P([[x, y - r], [x + r, y], [x, y + r], [x - r, y]])}" fill="${col}" stroke="${bg}" stroke-width="${sw}" stroke-linejoin="round"/>`; };
    let inner = star(m, m, s * 0.33, c.hue(0));
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) inner += star(x, y, s * 0.33, c.hue(1));
    for (const [x, y] of [[m, 0], [m, s], [0, m], [s, m]]) inner += circ(x, y, s * 0.05, `fill="${c.hue(2)}"`);
    return tiled(c, s, s, inner + circ(m, m, s * 0.08, `fill="${bg}"`));
  } });

S({ id: 'kilim', name: 'Kilim', family: 'Pattern', font: 'poster', about: 'Nested diamonds in bands, like a flat-woven rug.',
  draw(c) {
    const s = unit(c, 1), m = s / 2, cols = [c.hue(0), c.p.bg, c.hue(1), c.p.bg, c.hue(2)];
    const dia = (x, y, r) => P([[x, y - r], [x + r * 0.8, y], [x, y + r], [x - r * 0.8, y]]);
    let inner = '';
    [0.5, 0.39, 0.28, 0.17, 0.08].forEach((k, i) => { inner += `<path d="${dia(m, m, s * k)}" fill="${cols[i]}"/>`; });
    let small = '';
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) small += dia(x, y, s * 0.16);
    return tiled(c, s * 0.8, s, `<g transform="translate(${f(-s * 0.1, 2)} 0)">${inner}</g><path d="${[[0, 0], [s * 0.8, 0], [0, s], [s * 0.8, s]].map(([x, y]) => dia(x, y, s * 0.16)).join('')}" fill="${c.hue(1)}"/>`);
  } });

S({ id: 'ogee', name: 'Ogee', family: 'Pattern', font: 'italic', about: 'Onion-shaped curves that nest into a damask lattice.',
  draw(c) {
    const s = unit(c, 0.8), h = Math.round(s * 1.5), sw = f(Math.max(1, s * 0.035), 2);
    const og = (ox, oy, k) => { const X = (x) => f(ox + (x - 0.5) * s * k + s / 2, 2), Y = (y) => f(oy + (y - 0.5) * h * k + h / 2, 2); return `M${X(0.5)} ${Y(0)}C${X(0.5)} ${Y(0.25)} ${X(0)} ${Y(0.25)} ${X(0)} ${Y(0.5)}C${X(0)} ${Y(0.75)} ${X(0.5)} ${Y(0.75)} ${X(0.5)} ${Y(1)}C${X(0.5)} ${Y(0.75)} ${X(1)} ${Y(0.75)} ${X(1)} ${Y(0.5)}C${X(1)} ${Y(0.25)} ${X(0.5)} ${Y(0.25)} ${X(0.5)} ${Y(0)}Z`; };
    let d = og(0, 0, 1), e = og(0, 0, 0.5);
    for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) { d += og(x * s, y * h, 1); e += og(x * s, y * h, 0.5); }
    return tiled(c, s, h, `<path d="${d}" fill="none" stroke="${c.hue(0)}" stroke-width="${sw}"/><path d="${e}" fill="${c.hue(1)}" fill-opacity=".8"/>`);
  } });
