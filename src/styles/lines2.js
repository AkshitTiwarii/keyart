import { registerStyle as S, f, curve } from '../core.js';
import { mix, contrast } from '../color.js';

const TAU = Math.PI * 2;
const P = (x, y) => f(x) + ' ' + f(y);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// A palette colour that is sure to show as a thin line on the background.
const pen = (c, i, min = 2.4) => { let col = c.hue(i); for (let k = 0; k < 4 && contrast(col, c.p.bg) < min; k++) col = mix(col, c.p.ink, 0.4); return col; };
// The biggest whole circle that fits between the words and the frame, kept close to the focal point.
// When the words sit on the focal point the art goes under them and `under` asks for a scrim.
const seat = (c, k = 0.92) => {
  const { w, h } = c, m = c.u * 7, cap = c.R * k, under = { x: c.fx, y: c.fy, R: Math.max(c.u * 8, Math.min(cap, w / 2 - m, h / 2 - m)), under: true };
  if (c.tb.w > 1 && !c.room(c.fx, c.fy)) return under;
  let best = { s: -1e9, R: 0 };
  for (let j = 1; j < 16; j++) for (let i = 1; i < 24; i++) {
    const x = (w * i) / 24, y = (h * j) / 16, R = Math.min(cap, c.room(x, y), x - m, w - x - m, y - m, h - y - m), s = R - Math.hypot(x - c.fx, y - c.fy) * 0.06;
    if (s > best.s) best = { x, y, R, s };
  }
  return best.R > c.R * 0.3 ? best : under;
};

S({ id: 'neon', name: 'Neon', family: 'Lines', font: 'grotesk', prefers: 'dark', about: 'A ring, a triangle and a zigzag drawn as glowing neon tubes.',
  draw(c) {
    const { r, p } = c, s = seat(c, 0.95), R = s.R, sw = Math.max(1.5, R * 0.034), id = c.id(), a0 = r.range(0, TAU);
    c.def(`<filter id="${id}" filterUnits="userSpaceOnUse" x="${f(s.x - R * 1.4)}" y="${f(s.y - R * 1.4)}" width="${f(R * 2.8)}" height="${f(R * 2.8)}"><feGaussianBlur stdDeviation="${f(sw * 1.5)}"/></filter>`);
    const rx = s.x - R * 0.3, ry = s.y - R * 0.2, rr = R * 0.5, tx = s.x + R * 0.3, ty = s.y + R * 0.2, tr = R * 0.58;
    const on = (a, cx, cy, q) => P(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
    let zig = '';
    for (let i = 0; i < 7; i++) zig += (i ? 'L' : 'M') + P(s.x - R * 0.66 + i * R * 0.13, s.y + R * (0.7 + (i % 2 ? -0.07 : 0.07)));
    const tubes = [
      `M${on(a0, rx, ry, rr)}A${f(rr)} ${f(rr)} 0 0 1 ${on(a0 + Math.PI, rx, ry, rr)}A${f(rr)} ${f(rr)} 0 0 1 ${on(a0 + TAU * 0.93, rx, ry, rr)}`,
      `M${on(-TAU / 4, tx, ty, tr)}L${on(TAU / 12, tx, ty, tr)}L${on((TAU * 5) / 12, tx, ty, tr)}Z`, zig];
    let out = `<circle cx="${f(s.x)}" cy="${f(s.y)}" r="${f(R * 1.25)}" fill="${c.rad([[c.hue(0), 0, p.dark ? 0.16 : 0.08], [c.hue(0), 1, 0]])}"/>`;
    tubes.forEach((d, i) => {
      const col = pen(c, i), core = p.dark ? mix(col, '#ffffff', 0.78) : mix(col, p.ink, 0.25), a = `<path d="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke=`;
      out += `<g${c.an('pulse', { dur: 5 + i * 2, delay: i * 1.7, o: 0.72 })}>${a}"${col}" stroke-width="${f(sw * 2.8)}" stroke-opacity="${p.dark ? 0.7 : 0.3}" filter="url(#${id})"/>${a}"${col}" stroke-width="${f(sw)}"/>${a}"${core}" stroke-width="${f(sw * 0.4)}"/></g>`;
    });
    c.scrim = s.under ? 0.7 : 0;
    return out;
  } });

S({ id: 'scribble', name: 'Scribble', family: 'Lines', font: 'italic', about: 'One loose line that loops over itself, as if drawn without lifting the pen.',
  draw(c) {
    const { r, u } = c, s = seat(c, 1), n = 170, turns = r.range(7, 9), ph = r.range(0, 50), dir = r.sign(), pts = [];
    let far = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = dir * t * TAU * turns + ph, q = (0.34 + 0.66 * c.noise(t * 9 + ph, 2.5)) * Math.sin(Math.PI * Math.min(1, t * 1.06 + 0.02)) ** 0.35;
      const x = (t - 0.5) * 0.9 + Math.cos(a) * q * 0.72, y = (c.noise(t * 4, ph) - 0.5) * 0.5 + Math.sin(a) * q * 0.52;
      pts.push([x, y]); far = Math.max(far, Math.hypot(x, y));
    }
    const k = s.R / far;
    c.scrim = s.under ? 0.75 : 0;
    return `<g${c.an('breathe', { dur: 10, s: 1.03 })}><path d="${curve(pts.map(([x, y]) => [s.x + x * k, s.y + y * k]))}" fill="none" stroke="${pen(c, 0)}" stroke-width="${f(Math.max(1.2, u * 0.5))}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  } });

S({ id: 'lattice', name: 'Lattice', family: 'Lines', font: 'sans', about: 'A diamond lattice with a small node at every crossing, fading away from one corner.',
  draw(c) {
    const { w, h, r, p, u } = c, b = Math.max(u * 7, c.R * 0.24), a = b * 0.62, d = ['', '', '', ''], dots = ['', '', '', ''];
    let lit = '';
    const k = (x, y) => c.clear(x, y, u * 3, u * 14) * (1 - smooth(0.3, 1, Math.hypot(x - c.fx, y - c.fy) / (c.R * 2.1)));
    const i0 = Math.round(c.fx / a), j0 = Math.round(c.fy / b);
    for (let j = -1; j <= h / b + 1; j++) for (let i = -1; i <= w / a + 1; i++) {
      if ((i + j - i0 - j0) % 2) continue;
      const x = i * a, y = j * b, v = k(x, y);
      for (const sy of [-1, 1]) { const e = Math.min(v, k(x + a, y + sy * b)); if (e > 0.04) d[Math.min(3, Math.floor(e * 4))] += `M${P(x, y)}l${f(a)} ${f(sy * b)}`; }
      if (v < 0.06) continue;
      const q = u * (0.28 + 0.34 * v);
      if (v > 0.5 && r.bool(0.1)) lit += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(u * 1.05)}" fill="${c.hue(1)}"${c.an('pulse', { dur: r.range(3, 6), delay: r.range(0, 5), o: 0.3 })}/>`;
      else dots[Math.min(3, Math.floor(v * 4))] += `M${P(x - q, y)}a${f(q)} ${f(q)} 0 1 0 ${f(q * 2)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-q * 2)} 0`;
    }
    const col = pen(c, 0), sw = f(Math.max(0.8, u * 0.17));
    c.scrim = c.tb.w > 1 && !c.room(c.fx, c.fy) ? 0.8 : 0;
    return d.map((q, i) => `<path d="${q}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-opacity="${f(0.16 + i * 0.2, 2)}"/><path d="${dots[i]}" fill="${p.ink}" fill-opacity="${f(0.25 + i * 0.25, 2)}"/>`).join('') + lit;
  } });

S({ id: 'meridian', name: 'Meridian', family: 'Lines', font: 'serif', about: 'A tilted globe drawn with lines of latitude and longitude, with one route marked across it.',
  draw(c) {
    const { r, p, u } = c, s = seat(c, 0.94), R = s.R, tilt = 0.4, roll = r.range(-0.42, -0.2), spin = r.range(0, TAU), d = ['', ''];
    const proj = (lat, lon) => {
      const x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon);
      const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      return [s.x + R * (x * Math.cos(roll) - y2 * Math.sin(roll)), s.y - R * (x * Math.sin(roll) + y2 * Math.cos(roll)), z2];
    };
    // Each line is split where it passes behind the globe, so the far side can be drawn fainter.
    const trace = (fn, n) => { let last = 0; for (let i = 0; i <= n; i++) { const [x, y, z] = fn(i / n), side = z >= 0 ? 0 : 1; if (i && side !== last) d[last] += 'L' + P(x, y); d[side] += (i && side === last ? 'L' : 'M') + P(x, y); last = side; } };
    for (let i = -5; i <= 5; i++) trace((t) => proj((i * Math.PI) / 12, t * TAU), 72);
    for (let i = 0; i < 24; i++) trace((t) => proj((t - 0.5) * Math.PI * 0.999, spin + (i * TAU) / 24), 30);
    const col = pen(c, 0), hi = pen(c, 1), sw = Math.max(0.8, u * 0.17);
    let out = `<circle cx="${f(s.x)}" cy="${f(s.y)}" r="${f(R)}" fill="${c.rad([[col, 0, 0.12], [col, 1, 0.02]], 0.36, 0.3, 0.8)}" stroke="${col}" stroke-width="${f(sw * 1.6)}"/>`;
    out += `<path d="${d[1]}" fill="none" stroke="${col}" stroke-width="${f(sw)}" stroke-opacity=".2"/><path d="${d[0]}" fill="none" stroke="${col}" stroke-width="${f(sw)}" stroke-opacity=".85"/>`;
    // A route between two places on the near side, lifted a little off the surface in the middle.
    const A = [r.range(-0.75, -0.4), r.range(-0.1, 0.45)], B = [r.range(0.3, 0.7), r.range(-0.5, 0.1)], pts = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, m = Math.hypot(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))) || 1, lift = 1 + 0.5 * Math.sin(Math.PI * t) * (1 - m) + 0.06 * Math.sin(Math.PI * t); pts.push([s.x + (R * x * lift) / m, s.y - (R * y * lift) / m]); }
    out += `<path d="${curve(pts)}" fill="none" stroke="${hi}" stroke-width="${f(sw * 2.2)}" stroke-linecap="round"/>`;
    for (const q of [pts[0], pts[20]]) out += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(u * 2.4)}" fill="${hi}" fill-opacity=".22"${c.an('pulse', { dur: 3, o: 0.2 })}/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(u * 0.9)}" fill="${hi}"/>`;
    c.scrim = s.under ? 0.8 : 0;
    return out;
  } });

S({ id: 'moire', name: 'Moire', family: 'Lines', font: 'grotesk', about: 'Two sets of fine concentric circles, set slightly apart so that they interfere.',
  draw(c) {
    const { r, u } = c, s = seat(c, 0.95), R = s.R, a = r.range(-0.5, 0.5), off = R * 0.2, q = R - off, n = Math.max(12, Math.min(44, Math.round(q / (u * 0.8)))), sw = f((q / n) * 0.36);
    let out = '';
    for (const k of [0, 1]) {
      const cx = s.x + (k ? 1 : -1) * Math.cos(a) * off, cy = s.y + (k ? 1 : -1) * Math.sin(a) * off;
      let g = '';
      for (let i = 1; i <= n; i++) g += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f((q * i) / n)}"/>`;
      out += `<g fill="none" stroke="${pen(c, k)}" stroke-width="${sw}"${c.an('drift', { dur: 9, x: (k ? -1 : 1) * off * 0.5, y: (k ? 1 : -1) * off * 0.3 })}>${g}</g>`;
    }
    c.scrim = s.under ? 0.82 : 0;
    return out;
  } });
