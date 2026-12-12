import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, rgba, shade } from '../color.js';

// A round glow that fades to nothing at its edge.
const glow = (c, x, y, r, col, a = 0.6, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c.rad([[col, 0, a], [col, 0.45, a * 0.4], [col, 1, 0]])}"${more}/>`;
// A blur filter that covers the frame and a small margin, returned as an attribute.
const blur = (c, sd) => { const id = c.id(), m = sd * 3; c.def(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${f(-m)}" y="${f(-m)}" width="${f(c.w + m * 2)}" height="${f(c.h + m * 2)}"><feGaussianBlur stdDeviation="${f(sd)}"/></filter>`); return ` filter="url(#${id})"`; };
// The roomiest spot for a solid object near the focal point, as [x, y, radius].
const seat = (c, k = 1) => {
  const R = c.R * k, fit = (x, y) => Math.min(R, c.room(x, y, c.u * 5), Math.min(x, c.w - x, y, c.h - y) * 0.9);
  let best = [c.fx, c.fy, fit(c.fx, c.fy)], top = best[2];
  for (let j = 1; j < 12; j++) for (let i = 1; i < 16; i++) {
    const x = (c.w * i) / 16, y = (c.h * j) / 12, rr = fit(x, y), s = rr - Math.hypot(x - c.fx, y - c.fy) * 0.12;
    if (s > top + 0.01) { top = s; best = [x, y, rr]; }
  }
  return best;
};

S({ id: 'prism', name: 'Prism', family: 'Gradient', font: 'grotesk', prefers: 'dark', about: 'A glass prism that splits one beam of light into bands of colour.',
  draw(c) {
    const { w, h, p, u } = c; let out = '';
    const [x, y, R] = seat(c, 0.6), d = c.ax === 1 ? -1 : 1, v = c.ax === 0.5 && c.tb.y + c.tb.h / 2 > y ? -1 : 1;
    const A = [x, y - R], B = [x - d * R * 0.866, y + R * 0.5], C = [x + d * R * 0.866, y + R * 0.5], E = [x - d * R * 0.433, y - R * 0.25];
    const on = (t) => [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
    // The beam comes in on the first slope that keeps clear of the words.
    let from = E, score = -1;
    for (const k of [0.3, -0.3, 0.9, -0.9, 2.6, -2.6]) {
      const t = Math.min(d === 1 ? E[0] : w - E[0], (k > 0 ? h - E[1] : E[1]) / Math.abs(k)), q = [E[0] - d * t, E[1] + k * t];
      let s = 1; for (let i = 1; i <= 8; i++) s = Math.min(s, c.clear(E[0] + ((q[0] - E[0]) * i) / 8, E[1] + ((q[1] - E[1]) * i) / 8));
      if (s > score + 0.15) { score = s; from = q; }
    }
    const n = 6, Xa = on(0.4), Xb = on(0.64), L = (d === 1 ? w - Xa[0] : Xa[0]) * 1.08;
    out += glow(c, on(0.52)[0] + d * R * 0.5, on(0.52)[1] + v * R * 0.2, R * 1.7, c.hue(1), 0.22);
    out += `<path d="M${f(from[0])} ${f(from[1])}L${f(E[0])} ${f(E[1])}" stroke="${c.lin([[p.ink, 0, 0], [p.ink, 0.5, 0.75], [p.ink, 1, 1]], from[0], from[1], E[0], E[1], true)}" stroke-width="${f(Math.max(1.2, u * 0.5))}"/>`;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, a0 = v * 0.27 + (t0 - 0.5) * 0.44, a1 = v * 0.27 + (t1 - 0.5) * 0.44, k = (i / (n - 1)) * 2.999, col = mix(c.hue(Math.floor(k)), c.hue(Math.floor(k) + 1), k % 1);
      const P = [Xa[0] + (Xb[0] - Xa[0]) * t0, Xa[1] + (Xb[1] - Xa[1]) * t0], Q = [Xa[0] + (Xb[0] - Xa[0]) * t1, Xa[1] + (Xb[1] - Xa[1]) * t1];
      const g = c.lin([[col, 0, 0.95], [col, 0.55, 0.7], [col, 1, 0.3]], P[0], P[1], P[0] + d * L, P[1] + Math.tan(a0) * L, true);
      out += `<path d="M${f(P[0])} ${f(P[1])}L${f(P[0] + d * L)} ${f(P[1] + Math.tan(a0) * L)}L${f(Q[0] + d * L)} ${f(Q[1] + Math.tan(a1) * L + 0.6)}L${f(Q[0])} ${f(Q[1] + 0.6)}Z" fill="${g}"${c.an('pulse', { dur: 6, delay: i * 0.7, o: 0.6 })}/>`;
    }
    out += `<path d="M${f(E[0])} ${f(E[1])}L${f(Xa[0])} ${f(Xa[1])}L${f(Xb[0])} ${f(Xb[1])}Z" fill="${p.ink}" fill-opacity=".3"/>`;
    out += `<path d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}L${f(C[0])} ${f(C[1])}Z" fill="${c.lin([[p.ink, 0, 0.2], [p.ink, 1, 0.03]], 0, 0, 0.4, 1)}" stroke="${p.ink}" stroke-opacity=".6" stroke-width="${f(Math.max(1, u * 0.28))}" stroke-linejoin="round"/>`;
    c.scrim = 0.3;
    return out;
  } });

S({ id: 'eclipse', name: 'Eclipse', family: 'Gradient', font: 'serif', prefers: 'dark', about: 'A dark disc with a glowing corona around it.',
  draw(c) {
    const { r, p, u } = c; let out = '', rays = '';
    const [x, y, R0] = seat(c, 0.62), R = R0 * 0.62, a = c.hue(0), b = c.hue(1), lit = mix(a, '#ffffff', p.dark ? 0.72 : 0.35);
    const disc = p.dark ? mix(p.bg, '#000000', 0.6) : p.ink, t = r.range(-2.4, -0.7);
    out += glow(c, x, y, R * 4.2, b, 0.28);
    for (let i = 0; i < 22; i++) {
      const ang = (i / 22) * 6.283 + r.range(-0.1, 0.1), len = R * r.range(1.25, 2.3), hw = r.range(0.05, 0.13);
      rays += `M${f(x + Math.cos(ang - hw) * R * 0.9)} ${f(y + Math.sin(ang - hw) * R * 0.9)}L${f(x + Math.cos(ang) * len)} ${f(y + Math.sin(ang) * len)}L${f(x + Math.cos(ang + hw) * R * 0.9)} ${f(y + Math.sin(ang + hw) * R * 0.9)}Z`;
    }
    out += `<g${blur(c, R * 0.07)}><path d="${rays}" fill="${lit}" fill-opacity=".2"/></g>`;
    out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.5)}" fill="${c.rad([[lit, 0.38, 0], [lit, 0.4, 0.95], [a, 0.5, 0.5], [a, 0.72, 0.16], [b, 1, 0]])}"${c.an('breathe', { dur: 9, s: 1.05 })}/>`;
    out += glow(c, x + Math.cos(t) * R * 0.5, y + Math.sin(t) * R * 0.5, R * 1.25, lit, 0.5);
    out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c.rad([[disc, 0], [disc, 0.86], [mix(disc, a, 0.3), 1]])}"/>`;
    out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="none" stroke="${c.lin([[lit, 0, 0.95], [lit, 0.6, 0.15], [lit, 1, 0]], 0.5 + Math.cos(t) * 0.5, 0.5 + Math.sin(t) * 0.5, 0.5 - Math.cos(t) * 0.5, 0.5 - Math.sin(t) * 0.5)}" stroke-width="${f(Math.max(1, u * 0.3))}"/>`;
    out += glow(c, x + Math.cos(t) * R, y + Math.sin(t) * R, R * 0.42, '#ffffff', 0.85, c.an('pulse', { dur: 5, o: 0.55 }));
    c.scrim = 0.25;
    return out;
  } });

S({ id: 'embers', name: 'Embers', family: 'Gradient', font: 'serif', prefers: 'dark', about: 'Soft glowing points that rise and fade like sparks.',
  draw(c) {
    const { w, h, r, p, u } = c;
    const a = c.hue(0), b = c.hue(1), hot = mix(b, p.dark ? '#ffffff' : a, 0.55), halo = [a, b, hot].map((col) => c.rad([[col, 0, 0.85], [col, 0.3, 0.3], [col, 1, 0]]));
    let out = `<ellipse cx="${f(c.fx)}" cy="${f(h)}" rx="${f(Math.max(w * 0.5, h * 0.6))}" ry="${f(h * 0.6)}" fill="${c.rad([[a, 0, 0.5], [a, 0.5, 0.15], [a, 1, 0]])}"/>`;
    for (let i = 0; i < 70; i++) {
      const t = Math.pow(r(), 1.6), x = c.fx + r.gauss() * w * (0.07 + t * 0.2), y = h * (1 - t * 1.02), big = i % 8 === 0;
      const rr = u * (big ? r.range(2.4, 4.6) : r.range(0.35, 1.05)) * (1 - t * 0.45), o = Math.pow(1 - t, 0.7) * c.clear(x, y) * (big ? 0.3 : 1);
      if (o < 0.06 || x < -rr || x > w + rr) continue;
      out += `<g${c.an('drift', { dur: r.range(5, 11), delay: r.range(0, 8), x: r.range(-14, 14), y: -r.range(20, 70) })}><circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * (big ? 1 : 4.5))}" fill="${halo[i % 3]}" fill-opacity="${f(o, 2)}"/>`;
      out += big ? '</g>' : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * 0.55)}" fill="${hot}" fill-opacity="${f(o, 2)}"/></g>`;
    }
    c.scrim = 0.3;
    return out;
  } });

S({ id: 'bloom', name: 'Bloom', family: 'Gradient', font: 'serif', about: 'Soft overlapping petals of light opening from one point.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const v = c.ay === 1 && c.ax === 0.5 ? 1 : -1, ox = c.fx, oy = v === 1 ? -h * 0.04 : h * 1.04, L = Math.min(h * 0.96, w * 0.6), n = 9;
    out += glow(c, ox, oy, L * 0.9, c.hue(0), 0.4);
    for (let k = 0; k < n; k++) {
      // Outer petals first, so the middle ones sit on top.
      const i = k % 2 ? n - 1 - (k - 1) / 2 : k / 2, ang = (i / (n - 1) - 0.5) * 2.5 + r.range(-0.05, 0.05), len = L * (0.66 + 0.34 * Math.cos(ang)), wd = len * 0.3;
      const dx = Math.sin(ang), dy = v * Math.cos(ang), tx = ox + dx * len, ty = oy + dy * len, col = mix(c.hue(0), c.hue(i % 2 ? 1 : 2), Math.abs(i / (n - 1) - 0.5) * 1.6);
      const side = (s) => `${f(ox + dx * len * 0.42 + s * dy * wd)} ${f(oy + dy * len * 0.42 - s * dx * wd)} ${f(tx - dx * len * 0.3 + s * dy * wd * 0.8)} ${f(ty - dy * len * 0.3 - s * dx * wd * 0.8)}`;
      const o = 0.25 + 0.75 * c.clear(tx - dx * len * 0.2, ty - dy * len * 0.2);
      const g = c.lin([[col, 0, 0.1 * o], [col, 0.55, 0.42 * o], [mix(col, p.dark ? '#ffffff' : p.bg, 0.25), 1, 0.7 * o]], ox, oy, tx, ty, true);
      out += `<path d="M${f(ox)} ${f(oy)}C${side(1)} ${f(tx)} ${f(ty)}C${side(-1).split(' ').reduce((q, s, j, all) => (j % 2 ? q : [all[j] + ' ' + all[j + 1], ...q]), []).join(' ')} ${f(ox)} ${f(oy)}Z" fill="${g}"${c.an('breathe', { dur: 8 + i, delay: i * 0.8, s: 1.04 })}/>`;
    }
    c.scrim = 0.35;
    return out;
  } });

S({ id: 'vapor', name: 'Vapor', family: 'Gradient', font: 'grotesk', about: 'Wide blurred bands of colour stacked like a sky at dusk.',
  draw(c) {
    const { w, h, r, p } = c;
    const a = c.hue(0), b = c.hue(1), d = c.hue(2), cols = [mix(p.bg, d, 0.18), mix(p.bg, d, 0.5), mix(b, d, 0.35), mix(b, a, 0.5), a, mix(a, p.bg, 0.45), mix(p.bg, a, 0.2)];
    const cuts = [0]; let sum = 0;
    for (let i = 0; i < cols.length; i++) { sum += r.range(0.6, 1.5) * (i === 0 || i === cols.length - 1 ? 1.6 : 1); cuts.push(sum); }
    const stops = [], e = 0.028;
    cols.forEach((col, i) => { stops.push([col, Math.min(1, cuts[i] / sum + (i ? e : 0))], [col, Math.max(0, cuts[i + 1] / sum - (i < cols.length - 1 ? e : 0))]); });
    let out = `<rect width="${w}" height="${h}" fill="${c.lin(stops)}"/>`;
    out += `<ellipse cx="${f(c.fx)}" cy="${f((h * (cuts[4] + cuts[5])) / 2 / sum)}" rx="${f(w * 0.5)}" ry="${f(h * 0.3)}" fill="${c.rad([[mix(a, '#ffffff', 0.5), 0, 0.5], [a, 0.5, 0.15], [a, 1, 0]])}"${c.an('pulse', { dur: 8, o: 0.6 })}/>`;
    const ty = (c.tb.y + c.tb.h / 2) / h; let k = 0;
    while (k < cols.length - 1 && cuts[k + 1] / sum < ty) k++;
    c.surface = cols[k]; c.scrim = 0.5;
    return out;
  } });
