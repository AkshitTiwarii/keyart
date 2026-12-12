import { registerStyle as S, f } from '../core.js';
import { mix } from '../color.js';

const G = 'Geometric', TAU = Math.PI * 2;
const P = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
const ngon = (x, y, r, n, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [x + Math.cos(rot + (i / n) * TAU) * r, y + Math.sin(rot + (i / n) * TAU) * r]);
const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;
// The focal point and the largest radius that fits there without touching the words.
const spot = (c, k = 0.8) => ({ x: c.fx, y: c.fy, R: Math.min(c.R * k, c.room(c.fx, c.fy) * 0.95) });
// An unpainted circle that keeps a spinning group turning about its true centre.
const hub = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none"/>`;

S({ id: 'sectors', name: 'Sectors', family: G, font: 'grotesk', about: 'A wheel of wedges, each cut to a different length.',
  draw(c) {
    const { r, p } = c, { x, y, R } = spot(c, 0.9), n = 16;
    if (R < c.u * 4) return '';
    let out = hub(x, y, R);
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU - 0.035, rr = R * r.range(0.42, 1), col = i % 2 ? mix(c.hue(i >> 1), p.bg, 0.35) : c.hue(i >> 1);
      out += `<path d="M${f(x)} ${f(y)}L${f(x + Math.cos(a0) * rr)} ${f(y + Math.sin(a0) * rr)}A${f(rr)} ${f(rr)} 0 0 1 ${f(x + Math.cos(a1) * rr)} ${f(y + Math.sin(a1) * rr)}Z" fill="${col}"/>`;
    }
    return `<g${c.an('spin', { dur: 80 })}>${out}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.14)}" fill="${p.bg}"/>`;
  } });

S({ id: 'tangram', name: 'Tangram', family: G, font: 'grotesk', about: 'The seven pieces of a tangram, pulled slightly apart.',
  draw(c) {
    const { p } = c, { x, y, R } = spot(c, 0.82), s = R * 1.45, ox = x - s / 2, oy = y - s / 2;
    if (R < c.u * 4) return '';
    const pieces = [[[0, 0], [1, 0], [0.5, 0.5]], [[0, 0], [0, 1], [0.5, 0.5]], [[1, 1], [0.5, 1], [1, 0.5]], [[1, 0], [1, 0.5], [0.75, 0.25]], [[0.5, 0.5], [0.75, 0.75], [0.25, 0.75]], [[0.5, 0.5], [0.75, 0.25], [1, 0.5], [0.75, 0.75]], [[0, 1], [0.5, 1], [0.75, 0.75], [0.25, 0.75]]];
    return pieces.map((q, i) => {
      const mx = q.reduce((a, v) => a + v[0], 0) / q.length - 0.5, my = q.reduce((a, v) => a + v[1], 0) / q.length - 0.5;
      const col = i < 4 ? c.hue(i) : mix(c.hue(i), i % 2 ? p.ink : p.bg, 0.3);
      return `<path d="${P(q.map(([a, b]) => [ox + (a + mx * 0.16) * s, oy + (b + my * 0.16) * s]))}" fill="${col}"${c.an('drift', { dur: 7 + i, delay: i * 1.1, x: mx * s * 0.07, y: my * s * 0.07 })}/>`;
    }).join('');
  } });

S({ id: 'slices', name: 'Slices', family: G, font: 'sans', about: 'A disc cut into strips that slide out of line.',
  draw(c) {
    const { r } = c, { x, y, R } = spot(c, 0.8), n = 8, gap = R * 0.035; let out = '';
    if (R < c.u * 4) return '';
    for (let i = 0; i < n; i++) {
      const y1 = y - R + (2 * R * i) / n + gap / 2, y2 = y - R + (2 * R * (i + 1)) / n - gap / 2, h1 = Math.sqrt(Math.max(0, R * R - (y1 - y) ** 2)), h2 = Math.sqrt(Math.max(0, R * R - (y2 - y) ** 2));
      const dx = (i % 2 ? 1 : -1) * R * r.range(0.05, 0.2);
      out += `<path d="M${f(x - h1 + dx)} ${f(y1)}L${f(x + h1 + dx)} ${f(y1)}A${f(R)} ${f(R)} 0 0 1 ${f(x + h2 + dx)} ${f(y2)}L${f(x - h2 + dx)} ${f(y2)}A${f(R)} ${f(R)} 0 0 1 ${f(x - h1 + dx)} ${f(y1)}Z" fill="${mix(c.hue(0), c.hue(1), i / (n - 1))}"${c.an('drift', { dur: 6 + (i % 3) * 2, delay: i, x: -dx * 1.4, y: 0 })}/>`;
    }
    return out;
  } });

S({ id: 'nested', name: 'Nested', family: G, font: 'grotesk', about: 'Squares set inside one another, each turned a little further.',
  draw(c) {
    const { p } = c, { x, y, R } = spot(c, 0.86), n = 10, turn = c.r.pick([6, 8, -7]); let out = '';
    if (R < c.u * 4) return '';
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), s = R * 1.36 * 0.83 ** i;
      out += `<rect x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.07)}" fill="${mix(p.bg, mix(c.hue(0), c.hue(1), t), 0.2 + 0.8 * t)}" transform="rotate(${f(i * turn)} ${f(x)} ${f(y)})"/>`;
    }
    return out;
  } });

S({ id: 'phases', name: 'Phases', family: G, font: 'serif', prefers: 'dark', about: 'The moon from new to full and back again, in one row.',
  draw(c) {
    const { p, u } = c, n = 7, rr = Math.min(c.R * 0.2, c.w / (n * 2.9)), gap = rr * 2.6, lit = mix(c.hue(0), '#ffffff', 0.35), dark = mix(p.bg, p.ink, 0.14); let out = '';
    const half = ((n - 1) / 2) * gap + rr * 1.4, mid = Math.max(half, Math.min(c.w - half, c.fx));
    for (let i = 0; i < n; i++) {
      const x = mid + (i - (n - 1) / 2) * gap, y = c.fy;
      if (c.room(x, y, u) < rr * 1.05 || x < rr || x > c.w - rr) continue;
      const t = i / (n - 1), k = Math.cos(t * TAU), wax = t <= 0.5, rx = Math.max(0.01, rr * Math.abs(k));
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${dark}"/>`;
      if (Math.abs(k) < 0.999 || k < 0) out += `<path d="M${f(x)} ${f(y - rr)}A${f(rr)} ${f(rr)} 0 0 ${wax ? 1 : 0} ${f(x)} ${f(y + rr)}A${f(rx)} ${f(rr)} 0 0 ${(k > 0) === wax ? 0 : 1} ${f(x)} ${f(y - rr)}Z" fill="${lit}"${c.an('pulse', { dur: 6, delay: i * 0.8, o: 0.75 })}/>`;
    }
    return out;
  } });

S({ id: 'dial', name: 'Dial', family: G, font: 'sans', about: 'A watch face with sixty ticks and two hands.',
  draw(c) {
    const { p, u, r } = c, { x, y, R } = spot(c, 0.84); let minor = '', major = '';
    if (R < u * 5) return '';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU, big = i % 5 === 0, r1 = R * (big ? 0.8 : 0.88), r2 = R * 0.94, seg = `M${f(x + Math.cos(a) * r1)} ${f(y + Math.sin(a) * r1)}L${f(x + Math.cos(a) * r2)} ${f(y + Math.sin(a) * r2)}`;
      if (big) major += seg; else minor += seg;
    }
    const hand = (len, wid, col, ang, dur) => `<g${c.an('spin', { dur })}>${hub(x, y, R)}<path d="M${f(x)} ${f(y + len * 0.18)}L${f(x)} ${f(y - len)}" stroke="${col}" stroke-width="${f(wid)}" stroke-linecap="round" fill="none" transform="rotate(${f(ang)} ${f(x)} ${f(y)})"/></g>`;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${mix(p.bg, p.ink, 0.06)}" stroke="${p.ink}" stroke-opacity=".5" stroke-width="${f(u * 0.3)}"/><path d="${minor}" stroke="${p.ink}" stroke-opacity=".45" stroke-width="${f(u * 0.22)}" fill="none"/><path d="${major}" stroke="${p.ink}" stroke-width="${f(u * 0.55)}" stroke-linecap="round" fill="none"/>${hand(R * 0.46, u * 1.1, p.ink, r.range(20, 150), 600)}${hand(R * 0.7, u * 0.7, p.ink, r.range(190, 330), 120)}${hand(R * 0.78, u * 0.3, c.hue(0), r.range(0, 360), 30)}<circle cx="${f(x)}" cy="${f(y)}" r="${f(u * 1.1)}" fill="${c.hue(0)}"/>`;
  } });

S({ id: 'spiral', name: 'Spiral', family: G, font: 'sans', about: 'Dots laid out the way seeds sit in a sunflower.',
  draw(c) {
    const { u } = c, { x, y, R } = spot(c, 0.92), n = 260, d = ['', '', ''];
    if (R < u * 4) return '';
    for (let i = 1; i <= n; i++) { const a = i * 2.39996, rr = R * Math.sqrt(i / n) * 0.97; d[i % 3] += dot(x + Math.cos(a) * rr, y + Math.sin(a) * rr, R * (0.008 + 0.024 * (i / n))); }
    return `<g${c.an('spin', { dur: 140 })}>${hub(x, y, R)}${d.map((q, i) => `<path d="${q}" fill="${c.hue(i)}"/>`).join('')}</g>`;
  } });

S({ id: 'polygons', name: 'Polygons', family: G, font: 'mono', about: 'A triangle, a square and every shape up to an octagon, one inside the next.',
  draw(c) {
    const { u, r, p } = c, { x, y, R } = spot(c, 0.9); let out = '';
    if (R < u * 4) return '';
    for (let k = 0; k < 6; k++) {
      const n = k + 3, rr = R * (0.24 + 0.152 * k), pts = ngon(x, y, rr, n, r.range(0, TAU)), col = c.hue(k);
      out += `<path d="${P(pts)}" fill="${col}" fill-opacity=".07" stroke="${col}" stroke-width="${f(Math.max(1, u * 0.45))}" stroke-linejoin="round"${c.an('pulse', { dur: 5 + k, delay: k, o: 0.5 })}/><path d="${pts.map(([a, b]) => dot(a, b, u * 0.75)).join('')}" fill="${k % 2 ? p.ink : col}"/>`;
    }
    return out;
  } });

S({ id: 'gem', name: 'Gem', family: G, font: 'serif', about: 'A cut stone seen from above, with every facet catching the light differently.',
  draw(c) {
    const { p, u } = c, { x, y, R } = spot(c, 0.82), light = -2.2; let out = '';
    if (R < u * 4) return '';
    const O = ngon(x, y, R, 8, -Math.PI / 2 - TAU / 16), T = ngon(x, y, R * 0.54, 8, -Math.PI / 2), base = (i) => mix(c.hue(0), c.hue(1), 0.5 - 0.5 * Math.cos((i / 8) * TAU));
    const tone = (col, ang) => { const v = Math.cos(ang - light); return v > 0 ? mix(col, '#ffffff', v * 0.55) : mix(col, p.dark ? '#000000' : mix(col, '#000000', 0.6), -v * 0.5); };
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8, a = -Math.PI / 2 + (i / 8) * TAU;
      out += `<path d="${P([O[i], O[j], T[i]])}" fill="${tone(base(i), a)}"/><path d="${P([O[j], T[i], T[j]])}" fill="${tone(base(i + 0.5), a + TAU / 16 + 0.5)}"/>`;
    }
    const sx = x - R * 0.5, sy = y - R * 0.62, q = R * 0.16;
    return out + `<path d="${P(T)}" fill="${c.lin([mix(c.hue(0), '#ffffff', 0.6), mix(c.hue(0), c.hue(1), 0.5)], 0, 0, 1, 1)}"/><path d="${P(O)}" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="${f(u * 0.3)}" stroke-linejoin="round"/><path d="M${f(sx)} ${f(sy - q)}Q${f(sx)} ${f(sy)} ${f(sx + q)} ${f(sy)}Q${f(sx)} ${f(sy)} ${f(sx)} ${f(sy + q)}Q${f(sx)} ${f(sy)} ${f(sx - q)} ${f(sy)}Q${f(sx)} ${f(sy)} ${f(sx)} ${f(sy - q)}Z" fill="#ffffff"${c.an('pulse', { dur: 3, o: 0.2 })}/>`;
  } });

S({ id: 'opart', name: 'Op art', family: G, font: 'grotesk', about: 'A checkerboard whose squares shrink and turn as they near one point.',
  draw(c) {
    const { w, h, u } = c, s = Math.max(u * 6, Math.min(w, h) / 9), cols = Math.ceil(w / s) + 1, rows = Math.ceil(h / s) + 1; let out = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      if ((i + j) % 2) continue;
      const x = (i + 0.5) * s, y = (j + 0.5) * s, k = c.clear(x, y, u * 2, u * 18);
      if (k < 0.04) continue;
      const d = Math.min(1, Math.hypot(x - c.fx, y - c.fy) / (c.R * 1.7)), q = s * (0.28 + 0.72 * d);
      out += `<rect x="${f(x - q / 2)}" y="${f(y - q / 2)}" width="${f(q)}" height="${f(q)}" fill="${mix(c.hue(0), c.hue(1), d)}" fill-opacity="${f(k, 2)}" transform="rotate(${f((1 - d) * 45)} ${f(x)} ${f(y)})"/>`;
    }
    return out;
  } });

S({ id: 'bunting', name: 'Bunting', family: G, font: 'grotesk', about: 'Strings of little flags hung across the cover.',
  draw(c) {
    const { w, h, u, p, r } = c, tops = c.ay === 0 ? [0.44, 0.62, 0.8] : [0.03, 0.2, 0.38], bw = Math.max(u * 6, w / 22), fh = bw * 1.25; let out = '';
    tops.forEach((ty, s) => {
      const sag = h * r.range(0.08, 0.15), n = Math.ceil(w / (bw * 1.25)) + 1, off = r.range(0, bw), at = (xx) => { const t = xx / w; return h * ty + sag * 4 * t * (1 - t); };
      for (let i = -1; i < n; i++) {
        const x0 = i * bw * 1.25 + off, x1 = x0 + bw, xm = (x0 + x1) / 2, k = c.clear(xm, at(xm) + fh / 2, u * 3, u * 16);
        if (k < 0.05) continue;
        out += `<path d="M${f(x0 - bw * 0.25)} ${f(at(x0 - bw * 0.25))}L${f(x1)} ${f(at(x1))}" stroke="${p.ink}" stroke-opacity="${f(k * 0.6, 2)}" stroke-width="${f(Math.max(1, u * 0.25))}" fill="none"/><path d="${P([[x0, at(x0)], [x1, at(x1)], [xm, at(xm) + fh]])}" fill="${c.hue(i + s)}" fill-opacity="${f(k, 2)}"/>`;
      }
    });
    return out;
  } });
