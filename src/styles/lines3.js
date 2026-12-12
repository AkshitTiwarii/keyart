import { registerStyle as S, f } from '../core.js';
import { mix } from '../color.js';
import { veil } from './pattern.js';

const L = 'Lines', TAU = Math.PI * 2;
const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;
const poly = (pts, close) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + (close ? 'Z' : '');
const spot = (c, k = 0.8) => ({ x: c.fx, y: c.fy, R: Math.min(c.R * k, c.room(c.fx, c.fy) * 0.95) });
const hub = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none"/>`;

S({ id: 'orbitals', name: 'Orbitals', family: L, font: 'sans', about: 'Electron paths crossing around a small bright core.',
  draw(c) {
    const { u, r } = c, { x, y, R } = spot(c, 0.92), n = 4; let out = '';
    if (R < u * 4) return '';
    for (let i = 0; i < n; i++) {
      const ang = (i * 180) / n + r.range(-8, 8), ry = R * r.range(0.26, 0.4), t = r.range(0, TAU), col = c.hue(i);
      out += `<g transform="rotate(${f(ang)} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(ry)}" fill="none" stroke="${col}" stroke-width="${f(Math.max(1, u * 0.4))}"/><circle cx="${f(x + Math.cos(t) * R)}" cy="${f(y + Math.sin(t) * ry)}" r="${f(u * 1.2)}" fill="${col}"${c.an('pulse', { dur: 3 + i, delay: i, o: 0.3 })}/></g>`;
    }
    return out + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.3)}" fill="${c.rad([[c.hue(0), 0, 0.5], [c.hue(0), 1, 0]])}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.09)}" fill="${mix(c.hue(0), '#ffffff', 0.5)}"/>`;
  } });

S({ id: 'wiremesh', name: 'Wire mesh', family: L, font: 'mono', about: 'A sheet of wire lifted into hills, seen from one corner.',
  draw(c) {
    const { u } = c, { x, y, R } = spot(c, 1), n = 15, a = R * 0.068, amp = R * 0.34; let rows = '', cols = '';
    if (R < u * 5) return '';
    const at = (i, j) => [x + (i - j) * a, y + (i + j - n + 1) * a * 0.5 - (c.noise(i * 0.24 + 3, j * 0.24 + 7) - 0.35) * amp];
    for (let j = 0; j < n; j++) rows += poly(Array.from({ length: n }, (_, i) => at(i, j)));
    for (let i = 0; i < n; i++) cols += poly(Array.from({ length: n }, (_, j) => at(i, j)));
    const sw = f(Math.max(0.8, u * 0.28));
    return `<path d="${rows}" fill="none" stroke="${c.hue(0)}" stroke-width="${sw}" stroke-linejoin="round"/><path d="${cols}" fill="none" stroke="${c.hue(1)}" stroke-width="${sw}" stroke-linejoin="round"${c.an('pulse', { dur: 6, o: 0.45 })}/>`;
  } });

S({ id: 'radar', name: 'Radar', family: L, font: 'mono', prefers: 'dark', about: 'A radar screen with a turning sweep and a few contacts.',
  draw(c) {
    const { u, r, p } = c, { x, y, R } = spot(c, 0.86), col = c.hue(0); let rings = '', sweep = hub(x, y, R), blips = '';
    if (R < u * 5) return '';
    for (let k = 1; k <= 4; k++) rings += dot(x, y, (R * k) / 4);
    for (let i = 0; i < 14; i++) { const a0 = (i / 14) * 1.1, a1 = ((i + 1.1) / 14) * 1.1; sweep += `<path d="M${f(x)} ${f(y)}L${f(x + Math.cos(a0) * R)} ${f(y + Math.sin(a0) * R)}A${f(R)} ${f(R)} 0 0 1 ${f(x + Math.cos(a1) * R)} ${f(y + Math.sin(a1) * R)}Z" fill="${col}" fill-opacity="${f(0.03 + 0.4 * (i / 13) ** 2, 2)}"/>`; }
    for (let i = 0; i < 5; i++) { const a = r.range(0, TAU), d = R * r.range(0.25, 0.9); blips += `<circle cx="${f(x + Math.cos(a) * d)}" cy="${f(y + Math.sin(a) * d)}" r="${f(u * r.range(0.7, 1.2))}" fill="${i ? col : c.hue(1)}"${c.an('pulse', { dur: 2.5 + i * 0.6, delay: i, o: 0.15 })}/>`; }
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${mix(p.bg, col, 0.07)}"/><path d="${rings}M${f(x - R)} ${f(y)}H${f(x + R)}M${f(x)} ${f(y - R)}V${f(y + R)}" fill="none" stroke="${col}" stroke-opacity=".5" stroke-width="${f(Math.max(0.8, u * 0.22))}"/><g${c.an('spin', { dur: 6 })}>${sweep}</g>${blips}`;
  } });

S({ id: 'staff', name: 'Staff', family: L, font: 'italic', about: 'Five lines of sheet music drifting across the cover with a run of notes.',
  draw(c) {
    const { w, h, u, r, p } = c, g = Math.max(u * 2.4, c.R * 0.09), ph = r.range(0, TAU), yAt = (x) => c.fy + Math.sin((x / w) * 4 + ph) * h * 0.07; let lines = '', notes = '';
    for (let k = -2; k <= 2; k++) lines += poly(Array.from({ length: 41 }, (_, i) => [(i / 40) * w, yAt((i / 40) * w) + k * g]));
    const n = c.ar >= 2.6 ? 14 : 9, x0 = c.fx - c.R * 0.95, step = (c.R * 1.9) / (n - 1); let pos = r.int(-2, 2);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step, k = c.clear(x, yAt(x), u * 3, u * 10);
      pos = Math.max(-4, Math.min(4, pos + r.int(-2, 2)));
      if (k < 0.5 || x < 0 || x > w) continue;
      const y = yAt(x) + pos * g * 0.5, up = pos > 0, sx = x + (up ? g * 0.56 : -g * 0.56), col = i % 3 === 0 ? c.hue(0) : p.ink;
      notes += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(g * 0.62)}" ry="${f(g * 0.44)}" fill="${col}" transform="rotate(-22 ${f(x)} ${f(y)})"/><path d="M${f(sx)} ${f(y)}V${f(y + (up ? -1 : 1) * g * 3.3)}" stroke="${col}" stroke-width="${f(Math.max(1, g * 0.14))}" fill="none"/>`;
    }
    return `<path d="${lines}" fill="none" stroke="${p.ink}" stroke-opacity=".75" stroke-width="${f(Math.max(0.9, u * 0.24))}"/>${veil(c, p.bg, 0.8)}${notes}`;
  } });

S({ id: 'tunnel', name: 'Tunnel', family: L, font: 'grotesk', about: 'Thin frames receding toward a vanishing point.',
  draw(c) {
    const { w, h, u, p } = c, n = 13, ew = Math.max(u * 3, w * 0.03), eh = (ew * h) / w, sw = Math.max(0.8, u * 0.3); let out = '', rays = '';
    for (let i = 0; i <= n; i++) {
      const e = (i / n) ** 0.62, x0 = (c.fx - ew / 2) * e, y0 = (c.fy - eh / 2) * e, ww = w + (ew - w) * e, hh = h + (eh - h) * e;
      if (i) out += `<rect x="${f(x0)}" y="${f(y0)}" width="${f(ww)}" height="${f(hh)}" fill="none" stroke="${mix(c.hue(0), c.hue(1), i / n)}" stroke-opacity="${f(0.25 + 0.75 * (i / n), 2)}" stroke-width="${f(sw)}"${c.an('pulse', { dur: 4, delay: (n - i) * 0.3, o: 0.35 })}/>`;
    }
    [[0, 0], [w, 0], [w, h], [0, h]].forEach(([x, y]) => { rays += `M${x} ${y}L${f(c.fx + (x ? 1 : -1) * ew / 2)} ${f(c.fy + (y ? 1 : -1) * eh / 2)}`; });
    c.scrim = 0.8;
    return `<path d="${rays}" stroke="${p.ink}" stroke-opacity=".25" stroke-width="${f(sw)}" fill="none"/>${out}<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(c.R * 0.5)}" fill="${c.rad([[c.hue(1), 0, 0.5], [c.hue(1), 1, 0]])}"/>`;
  } });

S({ id: 'heartbeat', name: 'Heartbeat', family: L, font: 'sans', prefers: 'dark', about: 'A monitor trace that runs flat, spikes and settles again.',
  draw(c) {
    const { w, u, p } = c, y0 = c.fy, A = Math.min(c.R * 0.62, c.h * 0.3), per = Math.max(u * 34, c.R * 1.25), col = c.hue(0);
    const beat = [[0, 0], [0.3, 0], [0.36, -0.1], [0.42, 0], [0.47, 0], [0.5, 0.16], [0.54, -1], [0.59, 0.42], [0.63, 0], [0.72, 0], [0.8, -0.2], [0.88, 0], [1, 0]];
    const start = c.fx - per * 0.54 - Math.ceil(c.fx / per + 1) * per; let pts = [];
    for (let x = start; x < w + per; x += per) for (const [bx, by] of beat) { const px = x + bx * per; pts.push([px, y0 + by * A * c.clear(px, y0, u * 4, u * 22)]); }
    let d = '', pen = false;
    for (const [px, py] of pts) { if (c.clear(px, y0, u * 3, 1) < 0.5) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${f(px)} ${f(py)}`; pen = true; }
    const fade = c.lin([[col, 0, 0], [col, 0.12, 1], [col, 0.88, 1], [col, 1, 0]], 0, 0, w, 0, true);
    c.scrim = 0.5;
    return `<path d="${d}" fill="none" stroke="${col}" stroke-opacity=".22" stroke-width="${f(u * 2.2)}" stroke-linejoin="round"${c.an('pulse', { dur: 1.6, o: 0.3 })}/><path d="${d}" fill="none" stroke="${fade}" stroke-width="${f(Math.max(1.2, u * 0.6))}" stroke-linejoin="round"/><circle cx="${f(c.fx + per * 0.46)}" cy="${f(y0)}" r="${f(u * 1.1)}" fill="${mix(col, '#ffffff', 0.5)}"${c.an('pulse', { dur: 1.6, o: 0.2 })}/>`;
  } });

S({ id: 'knot', name: 'Knot', family: L, font: 'serif', about: 'One closed line that loops through itself three times.',
  draw(c) {
    const { u, p } = c, { x, y, R } = spot(c, 0.88), k = R / 3.45, pts = [];
    if (R < u * 4) return '';
    for (let i = 0; i < 240; i++) { const t = (i / 240) * TAU, q = 2 + Math.cos(3 * t); pts.push([x + Math.cos(2 * t) * q * k, y + Math.sin(2 * t) * q * k]); }
    const d = poly(pts, true), sw = R * 0.15;
    return `<g${c.an('spin', { dur: 90 })}>${hub(x, y, R)}<path d="${d}" fill="none" stroke="${c.lin([c.hue(0), c.hue(1), c.hue(2)], 0, 0, 1, 1)}" stroke-width="${f(sw)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${p.bg}" stroke-width="${f(sw * 0.42)}" stroke-linejoin="round"/></g>`;
  } });

S({ id: 'rain', name: 'Rain', family: L, font: 'sans', about: 'Slanted streaks of rain in the colours of the palette.',
  draw(c) {
    const { w, h, u, r } = c, layers = ['', '', ''];
    for (let i = 0; i < 150; i++) {
      const x = r() * w * 1.15, y = r() * h, len = u * r.range(3, 10), k = c.clear(x, y + len / 2, u * 2, u * 14) * r.range(0.35, 1);
      if (k < 0.06) continue;
      layers[i % 3] += `<path d="M${f(x)} ${f(y)}l${f(-len * 0.34)} ${f(len * 0.94)}" stroke="${c.hue(i)}" stroke-opacity="${f(k, 2)}" stroke-width="${f(Math.max(1, u * r.range(0.25, 0.6)))}" stroke-linecap="round"/>`;
    }
    return layers.map((q, i) => `<g fill="none"${c.an('drift', { dur: 2.4 + i * 0.9, x: -u * 3, y: u * 8.3 })}>${q}</g>`).join('');
  } });

S({ id: 'warp', name: 'Warp', family: L, font: 'mono', about: 'A flat grid pulled inward by something heavy.',
  draw(c) {
    const { w, h, u, p } = c, g = Math.max(u * 6, Math.min(w, h) / 12), st = g / 2, R = c.R * 0.95; let a = '', b = '';
    const bend = (x, y) => { const d = Math.hypot(x - c.fx, y - c.fy), s = 0.62 * Math.exp(-((d / R) ** 2)); return [x + (c.fx - x) * s, y + (c.fy - y) * s]; };
    for (let y = 0, j = 0; y <= h + g; y += g, j++) { const pts = []; for (let x = -g; x <= w + g; x += st) pts.push(bend(x, y)); if (j % 4) a += poly(pts); else b += poly(pts); }
    for (let x = 0, i = 0; x <= w + g; x += g, i++) { const pts = []; for (let y = -g; y <= h + g; y += st) pts.push(bend(x, y)); if (i % 4) a += poly(pts); else b += poly(pts); }
    const sw = f(Math.max(0.8, u * 0.22));
    return `<path d="${a}" fill="none" stroke="${p.ink}" stroke-opacity=".4" stroke-width="${sw}"/><path d="${b}" fill="none" stroke="${c.hue(0)}" stroke-width="${sw}"/><circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(R * 0.5)}" fill="${c.rad([[c.hue(1), 0, 0.85], [c.hue(1), 0.3, 0.3], [c.hue(1), 1, 0]])}"${c.an('pulse', { dur: 5, o: 0.6 })}/>${veil(c, p.bg, 0.92)}`;
  } });

S({ id: 'fingerprint', name: 'Fingerprint', family: L, font: 'sans', about: 'Broken loops that ring one another like the ridges of a fingertip.',
  draw(c) {
    const { u, r, p } = c, { x, y, R } = spot(c, 0.88), n = 13; let out = '';
    if (R < u * 4) return '';
    for (let k = 1; k <= n; k++) {
      const rk = (R * k) / n, pts = [];
      for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, q = rk * (0.86 + 0.26 * c.noise(Math.cos(a) * 1.1 + k * 0.12 + 5, Math.sin(a) * 1.1 + 9)); pts.push([x + Math.cos(a) * q * 0.74, y + Math.sin(a) * q * 0.94]); }
      out += `<path d="${poly(pts, true)}" fill="none" stroke="${k % 4 === 0 ? c.hue(0) : p.ink}" stroke-opacity="${k % 4 === 0 ? 1 : 0.7}" stroke-width="${f(Math.max(1, R * 0.028))}" stroke-linecap="round" stroke-dasharray="${f(rk * r.range(1.2, 3.6))} ${f(R * r.range(0.05, 0.12))}" stroke-dashoffset="${f(rk * r.range(0, 3))}"/>`;
    }
    return out;
  } });

S({ id: 'maze', name: 'Maze', family: L, font: 'mono', about: 'A real maze with one wall decided for every cell.',
  draw(c) {
    const { w, h, u, r, p } = c, s = Math.max(u * 4.5, Math.min(w, h) / 16), cols = Math.ceil(w / s), rows = Math.ceil(h / s); let d = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) d += r.bool() ? `M${f(i * s)} ${f((j + 1) * s)}h${f(s)}` : `M${f((i + 1) * s)} ${f(j * s)}v${f(s)}`;
    const cx = Math.floor(c.fx / s) * s + s / 2, cy = Math.floor(c.fy / s) * s + s / 2;
    return `<path d="${d}" fill="none" stroke="${p.ink}" stroke-opacity=".6" stroke-width="${f(Math.max(1, s * 0.12))}" stroke-linecap="square"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(s * 0.26)}" fill="${c.hue(0)}"${c.an('pulse', { dur: 2, o: 0.3 })}/><circle cx="${f(cx + s * 3)}" cy="${f(cy - s * 2)}" r="${f(s * 0.26)}" fill="${c.hue(1)}"/>${veil(c, p.bg, 0.94)}`;
  } });

S({ id: 'compass', name: 'Compass', family: L, font: 'serif', about: 'A compass rose with eight points inside a ring of ticks.',
  draw(c) {
    const { u, p } = c, { x, y, R } = spot(c, 0.86); let ticks = '', star = '';
    if (R < u * 5) return '';
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, r1 = R * (i % 9 === 0 ? 0.86 : 0.92); ticks += `M${f(x + Math.cos(a) * r1)} ${f(y + Math.sin(a) * r1)}L${f(x + Math.cos(a) * R)} ${f(y + Math.sin(a) * R)}`; }
    const point = (a, len, b, col) => { const tip = [x + Math.cos(a) * len, y + Math.sin(a) * len], s1 = [x + Math.cos(a + Math.PI / 4) * b, y + Math.sin(a + Math.PI / 4) * b], s2 = [x + Math.cos(a - Math.PI / 4) * b, y + Math.sin(a - Math.PI / 4) * b]; return `<path d="${poly([[x, y], tip, s1], true)}" fill="${col}"/><path d="${poly([[x, y], tip, s2], true)}" fill="${mix(col, p.dark ? '#000000' : p.ink, 0.45)}"/>`; };
    for (let i = 0; i < 4; i++) star += point(Math.PI / 4 + (i * TAU) / 4, R * 0.5, R * 0.1, c.hue(1));
    for (let i = 0; i < 4; i++) star += point(-Math.PI / 2 + (i * TAU) / 4, R * 0.8, R * 0.15, i ? mix(p.ink, p.bg, 0.1) : c.hue(0));
    const sw = f(Math.max(0.8, u * 0.25));
    return `<g${c.an('spin', { dur: 240 })}>${hub(x, y, R)}<path d="${ticks}" stroke="${p.ink}" stroke-opacity=".7" stroke-width="${sw}" fill="none"/></g><path d="${dot(x, y, R)}${dot(x, y, R * 0.6)}" fill="none" stroke="${p.ink}" stroke-opacity=".5" stroke-width="${sw}"/>${star}<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.045)}" fill="${p.bg}"/>`;
  } });

S({ id: 'zen', name: 'Zen', family: L, font: 'serif', about: 'Raked sand that parts around a few dark stones.',
  draw(c) {
    const { w, h, u, r, p } = c, g = Math.max(u * 1.7, Math.min(w, h) / 44), R = c.R, ground = mix(p.bg, c.hue(0), 0.1), line = mix(ground, p.ink, 0.42);
    const stones = [[c.fx, c.fy, R * 0.17], [c.fx - R * 0.95, c.fy + R * 0.4, R * 0.1], [c.fx + R * 0.7, c.fy - R * 0.55, R * 0.07]].filter(([x, y, q], i) => !i || c.clear(x, y, q + g * 5, 1) > 0.5);
    let d = '', rings = '', rocks = '';
    for (let y = g / 2; y < h; y += g) {
      const cuts = stones.map(([sx, sy, q]) => { const ro = q + g * 4.5, dy = y - sy; return Math.abs(dy) < ro ? [sx - Math.sqrt(ro * ro - dy * dy), sx + Math.sqrt(ro * ro - dy * dy)] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]);
      let x = 0;
      for (const [a, b] of cuts) { if (a > x) d += `M${f(x)} ${f(y)}H${f(a)}`; x = Math.max(x, b); }
      if (x < w) d += `M${f(x)} ${f(y)}H${w}`;
    }
    stones.forEach(([sx, sy, q], i) => { for (let k = 1; k <= 4; k++) rings += dot(sx, sy, q + g * k); rocks += `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(q)}" ry="${f(q * r.range(0.78, 0.95))}" fill="${c.lin([mix(p.ink, ground, i ? 0.4 : 0.25), mix(p.ink, '#000000', 0.3)], 0, 0, 1, 1)}" transform="rotate(${f(r.range(-30, 30))} ${f(sx)} ${f(sy)})"/>`; });
    const sw = f(Math.max(0.8, g * 0.2));
    return `<rect width="${w}" height="${h}" fill="${ground}"/><path d="${d}${rings}" fill="none" stroke="${line}" stroke-width="${sw}"/>${rocks}${veil(c, ground, 0.92)}`;
  } });
