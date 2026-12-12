import { registerStyle as S, f, curve } from '../core.js';
import { mix, shade, toOklch } from '../color.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Finds the largest box of the given proportions (width over height) that fits in the space
// the title leaves free, close to the focal point. When no useful space is left the box goes
// behind the words and a scrim is switched on.
export const place = (c, asp, k = 1.4) => {
  const { w, h, tb: t } = c, m = Math.min(w, h) * 0.08, g = c.u * 5;
  const H = Math.max(c.u, Math.min(c.R * k, h - m * 2, (w - m * 2) / asp));
  const free = t.w <= 1 ? [[m, m, w - m, h - m]] : [[t.x + t.w + g, m, w - m, h - m], [m, m, t.x - g, h - m], [m, m, w - m, t.y - g], [m, t.y + t.h + g, w - m, h - m]];
  let best = [0, 0];
  for (const [x0, y0, x1, y1] of free) {
    const s = Math.min(H, y1 - y0, (x1 - x0) / asp), near = c.fx > x0 && c.fx < x1 && c.fy > y0 && c.fy < y1 ? 1.15 : 1;
    if (s * near > best[0]) best = [s * near, s, x0, y0, x1, y1];
  }
  let [, s, x0, y0, x1, y1] = best;
  const behind = !(s > H * 0.22);
  if (behind) { s = H; x0 = y0 = m; x1 = w - m; y1 = h - m; c.scrim = Math.max(c.scrim, 0.9); }
  const bw = s * asp, cx = clamp(c.fx, x0 + bw / 2, Math.max(x0 + bw / 2, x1 - bw / 2)), cy = clamp(c.fy, y0 + s / 2, Math.max(y0 + s / 2, y1 - s / 2));
  return { x: cx - bw / 2, y: cy - s / 2, w: bw, h: s, cx, cy, behind };
};
// Quiet interface colours taken from the palette: a raised surface, a hairline and a muted fill.
const T = (c) => ({ card: c.p.dark ? mix(c.p.bg, c.p.ink, 0.07) : shade(c.p.bg, 0.04), edge: mix(c.p.bg, c.p.ink, 0.16), mute: mix(c.p.bg, c.p.ink, 0.24), sw: Math.max(1, c.u * 0.22) });
const box = (x, y, w, h, r, a = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" rx="${f(clamp(r, 0, Math.max(0, Math.min(w, h) / 2)))}" ${a}/>`;
// Path pieces, so that many small shapes can share one element.
const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;
const pill = (x, y, w, h) => { const r = Math.min(w, h) / 2; return `M${f(x + r)} ${f(y)}h${f(w - r * 2)}a${f(r)} ${f(r)} 0 0 1 0 ${f(r * 2)}h${f(r * 2 - w)}a${f(r)} ${f(r)} 0 0 1 0 ${f(-r * 2)}z`; };
// The palette colours that lean most toward green and toward red, for "good" and "bad" marks.
const lean = (c, deg) => [0, 1, 2, 3].map((i) => c.hue(i)).sort((a, b) => Math.abs(((toOklch(a)[2] - deg + 540) % 360) - 180) - Math.abs(((toOklch(b)[2] - deg + 540) % 360) - 180))[0];
const pair = (c) => { const add = lean(c, 150), del = lean(c, 25); return [add, del !== add ? del : [1, 2, 3].map((i) => c.hue(i)).find((x) => x !== add) || c.p.ink]; };
// A raised panel with a soft shadow and a hairline edge.
const panel = (c, b, r, t = T(c)) => box(b.x + c.u * 0.4, b.y + c.u * 1.2, b.w, b.h, r, `fill="#000" fill-opacity="${c.p.dark ? 0.22 : 0.08}"`) + box(b.x, b.y, b.w, b.h, r, `fill="${t.card}" stroke="${t.edge}" stroke-width="${f(t.sw)}"`);

S({ id: 'brackets', name: 'Brackets', family: 'Tech', font: 'mono', about: 'A pair of giant angle brackets with a slash between them.',
  draw(c) {
    const { p } = c, b = place(c, 1.75, 1.2), s = b.h, cx = b.cx, cy = b.cy, sw = s * 0.12;
    const g = c.lin([[c.hue(0), 0], [c.hue(1), 1]], b.x, b.y, b.x + b.w, b.y + b.h, true);
    const ch = (d) => `M${f(cx + d * s * 0.44)} ${f(cy - s * 0.36)}L${f(cx + d * s * 0.79)} ${f(cy)}L${f(cx + d * s * 0.44)} ${f(cy + s * 0.36)}`;
    let out = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(s * 1.1)}" fill="${c.rad([[c.hue(0), 0, 0.16], [c.hue(0), 1, 0]])}"/>`;
    out += `<path d="${ch(-1)}${ch(1)}" fill="none" stroke="${g}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"${c.an('breathe', { dur: 9, s: 1.02 })}/>`;
    out += `<path d="M${f(cx + s * 0.15)} ${f(cy - s * 0.44)}L${f(cx - s * 0.15)} ${f(cy + s * 0.44)}" fill="none" stroke="${p.ink}" stroke-width="${f(sw)}" stroke-linecap="round"${c.an('pulse', { dur: 3.5, o: 0.5 })}/>`;
    return out;
  } });

S({ id: 'gitgraph', name: 'Branches', family: 'Tech', font: 'mono', about: 'Branches that fork from a main line and merge back, with a dot for each commit.',
  draw(c) {
    const { r, p } = c, b = place(c, 1.9, 1.1), t = T(c), n = 9, dx = b.w / n, gap = b.h * 0.3, y0 = b.y + b.h * 0.82;
    const X = (i) => b.x + dx * (i + 0.5), Y = (l) => y0 - l * gap, sw = Math.max(1.5, b.h * 0.024), rad = sw * 2;
    const a0 = r.int(0, 1), a1 = r.int(5, 6), cols = [mix(p.ink, p.bg, 0.3), c.hue(0), c.hue(1), c.hue(2)];
    // Each branch: lane, parent lane, fork slot, merge slot (a slot past the end means it is still open).
    const br = [[1, 0, a0, a1, 1], [2, 1, a0 + 1, a1 - 1, 2], [1, 0, a1 + 1, n, 3]];
    let lines = `<path d="M${f(b.x)} ${f(y0)}H${f(b.x + b.w)}" fill="none" stroke="${c.lin([[cols[0], 0, 0], [cols[0], 0.16, 1]], b.x, 0, b.x + b.w, 0, true)}" stroke-width="${f(sw)}"/>`, dots = '';
    const commit = (i, l, col, big) => { dots += `<circle cx="${f(X(i))}" cy="${f(Y(l))}" r="${f(rad * (big ? 1.5 : 1))}" fill="${big ? col : p.bg}" stroke="${col}" stroke-width="${f(sw)}"${big ? c.an('pulse', { dur: 3, o: 0.5 }) : ''}/>`; };
    for (let i = 0; i < n; i++) if (br.some((q) => q[1] === 0 && (q[2] === i || q[3] === i)) || r.bool(0.6)) commit(i, 0, cols[0]);
    for (const [l, par, from, to, k] of br) {
      const open = to >= n, end = open ? n - 1 : to - 1, h = dx * 0.55;
      let d = `M${f(X(from))} ${f(Y(par))}C${f(X(from) + h)} ${f(Y(par))} ${f(X(from + 1) - h)} ${f(Y(l))} ${f(X(from + 1))} ${f(Y(l))}H${f(X(end))}`;
      if (!open) d += `C${f(X(end) + h)} ${f(Y(l))} ${f(X(to) - h)} ${f(Y(par))} ${f(X(to))} ${f(Y(par))}`;
      lines += `<path d="${d}" fill="none" stroke="${cols[k]}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
      for (let i = from + 1; i <= end; i++) commit(i, l, cols[k], open && i === end);
      if (open) dots += `<path d="${pill(X(end) - dx * 0.5, Y(l) - rad * 5.4, dx, rad * 2.2)}" fill="${cols[k]}" fill-opacity=".22"/><path d="${pill(X(end) - dx * 0.26, Y(l) - rad * 4.6, dx * 0.52, rad * 0.6)}" fill="${cols[k]}"/>`;
    }
    return lines + dots;
  } });

S({ id: 'nodes', name: 'Network', family: 'Tech', font: 'sans', about: 'A small network of round nodes joined by straight links, with one hub.',
  draw(c) {
    const { w, h, r, p, u } = c, t = T(c), pts = [], rx = c.ar >= 1.2 ? c.R * 1.55 : c.R * 1.05, ry = c.ar >= 1.2 ? c.R * 1.02 : c.R * 1.3;
    // Best-candidate sampling keeps the nodes evenly spread.
    for (let i = 0; i < 15; i++) {
      let best = null, bd = -1;
      for (let k = 0; k < 14; k++) {
        const a = r.range(0, Math.PI * 2), q = Math.sqrt(r()), x = c.fx + Math.cos(a) * rx * q, y = c.fy + Math.sin(a) * ry * q;
        if (x < u * 6 || x > w - u * 6 || y < u * 6 || y > h - u * 6 || c.clear(x, y, u * 7, 1) < 0.5) continue;
        const d = pts.reduce((m, q2) => Math.min(m, Math.hypot(q2[0] - x, q2[1] - y)), 1e9);
        if (d > bd) { bd = d; best = [x, y]; }
      }
      if (best) pts.push(best);
    }
    const deg = pts.map(() => 0), seen = new Set(); let links = '', out = '';
    pts.forEach((a, i) => {
      const near = pts.map((q, j) => [Math.hypot(q[0] - a[0], q[1] - a[1]), j]).filter((q) => q[1] !== i).sort((m, n) => m[0] - n[0]).slice(0, 2);
      for (const [, j] of near) { const key = Math.min(i, j) + '-' + Math.max(i, j); if (seen.has(key)) continue; seen.add(key); deg[i]++; deg[j]++; links += `M${f(a[0])} ${f(a[1])}L${f(pts[j][0])} ${f(pts[j][1])}`; }
    });
    const hub = deg.indexOf(Math.max(...deg, 0));
    out += `<path d="${links}" fill="none" stroke="${mix(p.ink, p.bg, 0.6)}" stroke-width="${f(Math.max(1, u * 0.3))}"${c.animate ? ` stroke-dasharray="${f(u * 1.2)} ${f(u * 1.2)}"` : ''}${c.an('dash', { dur: 30 })}/>`;
    pts.forEach(([x, y], i) => {
      const rad = u * (1.5 + deg[i] * 0.55), col = i === hub ? c.hue(0) : deg[i] > 2 ? c.hue(1 + (i % 2)) : null;
      if (i === hub) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad * 2.1)}" fill="${c.hue(0)}" fill-opacity=".16"${c.an('pulse', { dur: 4, o: 0.3 })}/>`;
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${col || t.card}" stroke="${col ? p.bg : mix(p.ink, p.bg, 0.45)}" stroke-width="${f(Math.max(1, u * 0.3))}"/>`;
    });
    return out;
  } });

S({ id: 'chip', name: 'Chip', family: 'Tech', font: 'grotesk', about: 'A processor seen from above, with pins on each side and traces leading away.',
  draw(c) {
    const { r, p, u } = c, b = place(c, 1, 1.5), t = T(c), s = b.h, cx = b.cx, cy = b.cy, half = s * 0.2, n = 6, sw = Math.max(1, s * 0.011);
    let pins = '', traces = '', pads = '';
    for (let side = 0; side < 4; side++) for (let i = 0; i < n; i++) {
      const o = ((i + 0.5) / n - 0.5) * half * 1.56, ca = Math.cos(side * Math.PI / 2), sa = Math.sin(side * Math.PI / 2);
      // Local frame: x runs outward from the chip edge, y runs along it.
      const P = (lx, ly) => `${f(cx + (half + lx) * ca - ly * sa)} ${f(cy + (half + lx) * sa + ly * ca)}`;
      pins += `M${P(0, o)}L${P(s * 0.034, o)}`;
      if (r.bool(0.72)) {
        const run = s * r.range(0.07, 0.11), bend = (o / half) * s * r.range(0.07, 0.11), len = s * r.range(0.2, 0.29);
        traces += `M${P(s * 0.034, o)}L${P(run, o)}L${P(run + Math.abs(bend), o + bend)}L${P(len, o + bend)}`;
        const [ex, ey] = P(len, o + bend).split(' ').map(Number);
        pads += dot(ex, ey, sw * 1.7);
      }
    }
    let out = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(s * 0.5)}" fill="${c.rad([[c.hue(0), 0, 0.2], [c.hue(0), 1, 0]])}"/>`;
    out += `<path d="${traces}" fill="none" stroke="${mix(c.hue(0), p.bg, 0.35)}" stroke-width="${f(sw)}" stroke-linejoin="round"${c.animate ? ` stroke-dasharray="${f(s * 0.03)} ${f(s * 0.015)}"` : ''}${c.an('dash', { dur: 24 })}/><path d="${pads}" fill="${p.bg}" stroke="${c.hue(0)}" stroke-width="${f(sw)}"/>`;
    out += `<path d="${pins}" fill="none" stroke="${mix(p.ink, p.bg, 0.35)}" stroke-width="${f(s * 0.022)}" stroke-linecap="round"/>`;
    out += box(cx - half, cy - half, half * 2, half * 2, s * 0.03, `fill="${t.card}" stroke="${t.edge}" stroke-width="${f(sw)}"`);
    out += box(cx - half * 0.58, cy - half * 0.58, half * 1.16, half * 1.16, s * 0.018, `fill="${c.lin([[c.hue(0), 0], [c.hue(1), 1]], 0, 0, 1, 1)}"${c.an('pulse', { dur: 4, o: 0.7 })}`);
    out += `<circle cx="${f(cx - half * 0.78)}" cy="${f(cy - half * 0.78)}" r="${f(s * 0.012)}" fill="${mix(p.ink, p.bg, 0.4)}"/>`;
    return out;
  } });

S({ id: 'kanban', name: 'Board', family: 'Tech', font: 'sans', about: 'A task board with three columns of cards, one card lifted mid-move.',
  draw(c) {
    const { r, p, u } = c, b = place(c, 1.42, 1.45), t = T(c), n = 3, g = b.w * 0.035, cw = (b.w - g * (n - 1)) / n, pad = cw * 0.07, rad = cw * 0.05;
    const colBg = mix(p.bg, p.ink, 0.055), cardBg = p.dark ? mix(p.bg, p.ink, 0.14) : shade(p.bg, 0.05);
    let out = '', lifted = '';
    const card = (x, y, hh, col, two) => box(x, y, cw - pad * 2, hh, rad, `fill="${cardBg}" stroke="${t.edge}" stroke-width="${f(t.sw * 0.8)}"`) + `<path d="${pill(x + pad, y + pad, cw * 0.2, cw * 0.05)}" fill="${col}"/><path d="${pill(x + pad, y + pad + cw * 0.12, cw * 0.6, cw * 0.045)}${two ? pill(x + pad, y + pad + cw * 0.21, cw * 0.38, cw * 0.045) : ''}" fill="${t.mute}"/>`;
    for (let i = 0; i < n; i++) {
      const x = b.x + i * (cw + g), k = [3, 2, 2][i], hs = [];
      for (let j = 0; j < k; j++) hs.push(cw * (r.bool(0.55) ? 0.36 : 0.27));
      const total = cw * 0.2 + hs.reduce((a, v) => a + v + pad, 0) + (i === 1 ? cw * 0.34 : 0) + pad;
      out += box(x, b.y, cw, Math.min(b.h, total), rad * 1.6, `fill="${colBg}"`) + `<circle cx="${f(x + pad * 1.6)}" cy="${f(b.y + cw * 0.105)}" r="${f(cw * 0.026)}" fill="${c.hue(i)}"/><path d="${pill(x + pad * 2.6, b.y + cw * 0.083, cw * 0.3, cw * 0.045)}" fill="${mix(p.ink, p.bg, 0.45)}"/>`;
      let y = b.y + cw * 0.2;
      hs.forEach((hh, j) => { if (y + hh < b.y + b.h) out += card(x + pad, y, hh, c.hue(i + j + 1), hh > cw * 0.3); y += hh + pad; });
      // The middle column keeps an empty slot for the card that is being moved.
      if (i === 1) { out += box(x + pad, y, cw - pad * 2, cw * 0.27, rad, `fill="none" stroke="${t.mute}" stroke-width="${f(t.sw)}" stroke-dasharray="${f(u * 0.9)} ${f(u * 0.9)}"`); lifted = `<g transform="rotate(-5 ${f(x + cw)} ${f(y)})"><g${c.an('drift', { dur: 5, x: -6, y: 8 })}>${box(x + cw * 0.34 + u * 0.5, y - cw * 0.1 + u * 1.6, cw - pad * 2, cw * 0.27, rad, 'fill="#000" fill-opacity=".2"')}${card(x + cw * 0.34, y - cw * 0.1, cw * 0.27, c.hue(0), false)}</g></g>`; }
    }
    return out + lifted;
  } });

S({ id: 'chart', name: 'Chart', family: 'Tech', font: 'grotesk', about: 'A row of bars that climbs to the right, with a trend line and its points drawn above.',
  draw(c) {
    const { r, p, u } = c, b = place(c, 1.5, 1.35), t = T(c), n = 9, step = b.w / n, bw = step * 0.56, a = c.hue(0), sw = Math.max(1.5, b.h * 0.016);
    const v = [], pts = []; let out = '', grid = '', bars = '';
    for (let i = 0; i < n; i++) v.push(clamp(0.2 + 0.5 * Math.pow(i / (n - 1), 1.2) + r.range(-0.1, 0.1), 0.1, 0.78));
    for (let i = 0; i < 4; i++) grid += `M${f(b.x)} ${f(b.y + b.h * (i / 4 + 0.04))}H${f(b.x + b.w)}`;
    out += `<path d="${grid}" stroke="${t.edge}" stroke-width="${f(t.sw)}" stroke-dasharray="${f(u * 0.6)} ${f(u * 1.2)}"/><path d="M${f(b.x)} ${f(b.y + b.h)}H${f(b.x + b.w)}" stroke="${t.mute}" stroke-width="${f(t.sw * 1.4)}"/>`;
    v.forEach((q, i) => {
      const x = b.x + step * i + (step - bw) / 2, hh = b.h * q, rr = bw * 0.22;
      bars += `M${f(x)} ${f(b.y + b.h)}V${f(b.y + b.h - hh + rr)}a${f(rr)} ${f(rr)} 0 0 1 ${f(rr)} ${f(-rr)}h${f(bw - rr * 2)}a${f(rr)} ${f(rr)} 0 0 1 ${f(rr)} ${f(rr)}V${f(b.y + b.h)}z`;
      pts.push([x + bw / 2, b.y + b.h - b.h * clamp((v[Math.max(0, i - 1)] + q + v[Math.min(n - 1, i + 1)]) / 3 + 0.16, 0, 0.97)]);
    });
    out += `<path d="${bars}" fill="${c.lin([[a, 0, 0.95], [a, 1, 0.25]], 0, b.y, 0, b.y + b.h, true)}"/>`;
    const line = c.hue(1) === a ? p.ink : c.hue(1), end = pts[n - 1];
    out += `<path d="${curve(pts)}" fill="none" stroke="${line}" stroke-width="${f(sw)}" stroke-linecap="round"/><path d="${pts.slice(0, -1).map((q) => dot(q[0], q[1], sw * 1.5)).join('')}" fill="${p.bg}" stroke="${line}" stroke-width="${f(sw * 0.8)}"/>`;
    out += `<circle cx="${f(end[0])}" cy="${f(end[1])}" r="${f(sw * 5)}" fill="${line}" fill-opacity=".2"${c.an('pulse', { dur: 3, o: 0.3 })}/><circle cx="${f(end[0])}" cy="${f(end[1])}" r="${f(sw * 2.2)}" fill="${line}"/>`;
    return out;
  } });

S({ id: 'cursor', name: 'Select', family: 'Tech', font: 'sans', about: 'A pointer drags a dashed selection box across a few simple shapes.',
  draw(c) {
    const { r, p, u } = c, b = place(c, 1.5, 1.3), t = T(c), a = c.hue(0), s = b.h * 0.15, sw = Math.max(1.2, b.h * 0.012);
    const x0 = b.x + b.w * 0.2, y0 = b.y + b.h * 0.12, x1 = b.x + b.w * 0.8, y1 = b.y + b.h * 0.78; let out = '';
    const shape = (k, x, y, a2) => k === 0 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" ${a2}/>` : k === 1 ? box(x - s * 0.92, y - s * 0.92, s * 1.84, s * 1.84, s * 0.3, a2) : k === 2 ? `<path d="M${f(x)} ${f(y - s)}L${f(x + s * 1.1)} ${f(y + s * 0.85)}H${f(x - s * 1.1)}Z" stroke-linejoin="round" ${a2}/>` : box(x - s * 1.5, y - s * 0.7, s * 3, s * 1.4, s, a2);
    [[0.1, 0.3], [0.38, 0.28], [0.66, 0.34], [0.94, 0.26], [0.2, 0.84], [0.5, 0.62], [0.82, 0.86]].forEach(([qx, qy], i) => {
      const x = b.x + b.w * qx + r.range(-0.02, 0.02) * b.w, y = b.y + b.h * qy + r.range(-0.04, 0.04) * b.h, inside = x > x0 && x < x1 && y > y0 && y < y1;
      out += shape((i + r.int(0, 1)) % 4, x, y, inside ? `fill="${c.hue(i)}"` : `fill="none" stroke="${t.mute}" stroke-width="${f(sw)}"`);
    });
    out += `<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="${a}" fill-opacity=".1" stroke="${a}" stroke-width="${f(sw)}" stroke-dasharray="${f(sw * 4)} ${f(sw * 3)}"${c.an('dash', { dur: 12, d: -140 })}/>`;
    for (const [hx, hy] of [[x0, y0], [x1, y0], [x0, y1]]) out += box(hx - sw * 2.4, hy - sw * 2.4, sw * 4.8, sw * 4.8, sw, `fill="${p.bg}" stroke="${a}" stroke-width="${f(sw)}"`);
    const k = b.h * 0.0135;
    out += `<g transform="translate(${f(x1)} ${f(y1)})"><path d="M0 0V${f(k * 16)}L${f(k * 4.3)} ${f(k * 12.3)}L${f(k * 7.1)} ${f(k * 18.6)}L${f(k * 9.8)} ${f(k * 17.4)}L${f(k * 7)} ${f(k * 11.3)}H${f(k * 12.4)}Z" fill="${p.ink}" stroke="${p.bg}" stroke-width="${f(k * 1.3)}" stroke-linejoin="round"${c.an('drift', { dur: 4, x: 5, y: 4 })}/></g>`;
    return out;
  } });

S({ id: 'diff', name: 'Diff', family: 'Tech', font: 'mono', about: 'Lines of a code change, with added rows marked by a plus and removed rows by a minus.',
  draw(c) {
    const { r, p, u } = c, b = place(c, 1.4, 1.45), t = T(c), [add, del] = pair(c), n = 10, top = b.h * 0.13, rh = (b.h - top - b.h * 0.05) / n, bar = rh * 0.32, sx = b.x + b.w * 0.075, sg = bar * 0.75;
    const kinds = []; let code = '', out = panel(c, b, b.h * 0.045, t);
    while (kinds.length < n) { for (let i = r.int(1, 2); i--;) kinds.push(0); for (let i = r.int(1, 2); i--;) kinds.push(2); for (let i = r.int(1, 3); i--;) kinds.push(1); }
    out += `<path d="${pill(b.x + b.w * 0.05, b.y + top / 2 - bar / 2, b.w * 0.28, bar)}" fill="${mix(p.ink, p.bg, 0.4)}"/><path d="M${f(b.x)} ${f(b.y + top)}H${f(b.x + b.w)}" stroke="${t.edge}" stroke-width="${f(t.sw)}"/>`;
    for (let i = 0; i < 5; i++) out += box(b.x + b.w * 0.95 - (5 - i) * bar * 1.35, b.y + top / 2 - bar / 2, bar, bar, bar * 0.25, `fill="${i < 3 ? add : del}"`);
    for (let i = 0; i < n; i++) {
      const k = kinds[i], y = b.y + top + b.h * 0.012 + i * rh, my = y + rh / 2, col = k === 1 ? add : del;
      if (k) out += `<rect x="${f(b.x + t.sw)}" y="${f(y)}" width="${f(b.w - t.sw * 2)}" height="${f(rh)}" fill="${col}" fill-opacity=".14"/><path d="M${f(sx - sg)} ${f(my)}h${f(sg * 2)}${k === 1 ? `M${f(sx)} ${f(my - sg)}v${f(sg * 2)}` : ''}" stroke="${col}" stroke-width="${f(bar * 0.42)}" stroke-linecap="round"/>`;
      let x = b.x + b.w * 0.15 + r.int(0, 2) * b.w * 0.045, d = '';
      for (let j = r.int(1, 3); j--;) { const wd = b.w * r.range(0.07, 0.24); if (x + wd > b.x + b.w * 0.93) break; d += pill(x, my - bar / 2, wd, bar); x += wd + bar; }
      if (k) out += `<path d="${d}" fill="${col}" fill-opacity=".85"/>`; else code += d;
    }
    return out + `<path d="${code}" fill="${t.mute}"/>`;
  } });

S({ id: 'editor', name: 'Editor', family: 'Tech', font: 'mono', about: 'A code editor window with numbered lines of coloured tokens and a caret.',
  draw(c) {
    const { r, p, u } = c, b = place(c, 1.45, 1.45), t = T(c), top = b.h * 0.12, n = 11, rh = (b.h - top - b.h * 0.07) / n, bar = rh * 0.36, cur = r.int(3, 7);
    const cols = [c.hue(0), c.hue(1), c.hue(2), mix(p.ink, p.bg, 0.3), t.mute], d = cols.map(() => '');
    let out = panel(c, b, b.h * 0.045, t), nums = '', ind = 0;
    out += `<path d="${[0, 1, 2].map((i) => dot(b.x + top * 0.5 + i * top * 0.34, b.y + top / 2, top * 0.095)).join('')}${pill(b.x + b.w * 0.36, b.y + top / 2 - bar / 2, b.w * 0.28, bar)}" fill="${t.mute}"/><path d="M${f(b.x)} ${f(b.y + top)}H${f(b.x + b.w)}" stroke="${t.edge}" stroke-width="${f(t.sw)}"/>`;
    for (let i = 0; i < n; i++) {
      const y = b.y + top + b.h * 0.035 + i * rh + (rh - bar) / 2;
      nums += pill(b.x + b.w * 0.045, y, b.w * 0.032, bar);
      ind = i ? clamp(ind + r.pick([-1, 0, 0, 1]), 0, 3) : 0;
      if (i !== cur && r.bool(0.12)) continue;
      let x = b.x + b.w * 0.125 + ind * b.w * 0.045;
      for (let j = 0, k = r.int(2, 4); j < k; j++) { const wd = b.w * r.range(0.05, 0.19); if (x + wd > b.x + b.w * 0.92) break; d[j ? r.int(1, 4) : r.int(0, 1)] += pill(x, y, wd, bar); x += wd + bar; }
      if (i === cur) out += `<rect x="${f(b.x + t.sw)}" y="${f(y - (rh - bar) / 2)}" width="${f(b.w - t.sw * 2)}" height="${f(rh)}" fill="${p.ink}" fill-opacity=".06"/>` + box(x, y - bar * 0.6, bar * 0.36, bar * 2.2, bar, `fill="${p.ink}"${c.an('pulse', { dur: 1.2, o: 0 })}`);
    }
    out += `<path d="${nums}" fill="${t.edge}"/>`;
    cols.forEach((col, i) => { out += `<path d="${d[i]}" fill="${col}"/>`; });
    return out;
  } });

S({ id: 'pipeline', name: 'Pipeline', family: 'Tech', font: 'sans', about: 'Five build steps joined in a row, the first ones ticked off and one still running.',
  draw(c) {
    const { r, p, u } = c, t = T(c), n = 5, done = r.int(2, 3), ok = lean(c, 150), run = [0, 1, 2, 3].map((i) => c.hue(i)).find((x) => x !== ok) || p.ink;
    // Lay the steps out in a row or a column, whichever gets more space.
    const hb = place(c, 4.4, 0.95), vb = place(c, 0.72, 1.6), row = hb.w * hb.h >= vb.w * vb.h, b = row ? hb : vb;
    const gap = (row ? b.w : b.h) * 0.06, len = ((row ? b.w : b.h) - gap * (n - 1)) / n, cw = row ? len : b.w, ch = row ? b.h : len, m = Math.min(cw, ch), rr = m * (row ? 0.19 : 0.26), sw = Math.max(1.2, rr * 0.16);
    let out = '', links = '';
    for (let i = 0; i < n; i++) {
      const x = row ? b.x + i * (len + gap) : b.x, y = row ? b.y : b.y + i * (len + gap), ix = row ? x + cw / 2 : x + ch / 2, iy = row ? y + ch * 0.36 : y + ch / 2, col = i < done ? ok : i === done ? run : t.mute;
      if (i) links += `<path d="M${f(row ? x - gap : x + cw / 2)} ${f(row ? y + ch / 2 : y - gap)}${row ? 'h' : 'v'}${f(gap)}" stroke="${i <= done ? ok : t.mute}" stroke-width="${f(sw)}"${i > done ? ` stroke-dasharray="${f(sw)} ${f(sw * 1.6)}"` : ''}/>`;
      out += box(x, y, cw, ch, m * 0.12, `fill="${t.card}" stroke="${i === done ? run : t.edge}" stroke-width="${f(t.sw)}"`);
      if (i < done) out += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(rr)}" fill="${ok}"/><path d="M${f(ix - rr * 0.42)} ${f(iy + rr * 0.04)}l${f(rr * 0.3)} ${f(rr * 0.3)}l${f(rr * 0.56)} ${f(-rr * 0.6)}" fill="none" stroke="${t.card}" stroke-width="${f(sw * 1.3)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      else if (i === done) out += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(rr - sw / 2)}" fill="none" stroke="${run}" stroke-opacity=".25" stroke-width="${f(sw)}"/><path d="M${f(ix)} ${f(iy - rr + sw / 2)}A${f(rr - sw / 2)} ${f(rr - sw / 2)} 0 0 1 ${f(ix + rr - sw / 2)} ${f(iy)}" fill="none" stroke="${run}" stroke-width="${f(sw)}" stroke-linecap="round"${c.animate ? ` class="ka-spin" style="animation-duration:1.6s;transform-box:view-box;transform-origin:${f(ix)}px ${f(iy)}px"` : ''}/>`;
      else out += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(rr - sw / 2)}" fill="none" stroke="${t.mute}" stroke-width="${f(sw)}" stroke-dasharray="${f(sw * 1.2)} ${f(sw * 1.8)}"/>`;
      const lx = row ? x + cw * 0.5 : x + ch + cw * 0.02, ly = row ? y + ch * 0.68 : y + ch / 2, bh = m * 0.075, lw = row ? cw * 0.5 : cw * 0.42;
      out += `<path d="${pill(row ? lx - lw / 2 : lx, ly - (row ? 0 : bh * 1.4), lw, bh)}" fill="${mix(p.ink, p.bg, i > done ? 0.7 : 0.4)}"/><path d="${pill(row ? lx - lw * 0.32 : lx, ly + (row ? bh * 2 : bh * 0.6), lw * 0.64, bh)}" fill="${t.mute}"/>`;
    }
    return links + out;
  } });
