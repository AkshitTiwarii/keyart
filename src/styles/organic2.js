import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, rgba, shade } from '../color.js';

const TAU = Math.PI * 2, UP = -Math.PI / 2;
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;
// A wobbly closed ring of points around a centre.
const ring = (r, cx, cy, rad, n = 8, wob = 0.2, sx = 1, sy = 1, rot = 0) => {
  const pts = [], ph = r.range(0, TAU), co = Math.cos(rot), si = Math.sin(rot);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + ph, d = rad * (1 + r.range(-wob, wob)), x = Math.cos(a) * d * sx, y = Math.sin(a) * d * sy; pts.push([cx + x * co - y * si, cy + x * si + y * co]); }
  return pts;
};
// Finds a spot to root something that grows upward: the bottom edge, or a side edge above the words.
const foot = (c, side) => {
  const { w, h, u, tb } = c, over = (x) => tb.w > 1 && x > tb.x - u * 7 && x < tb.x + tb.w + u * 7;
  for (const x of c.ax === 0.5 ? [w * (0.5 + side * 0.33), w * (0.5 + side * 0.43)] : [c.fx, w * (0.5 + side * 0.41)]) {
    const top = over(x) ? tb.y + tb.h + u * 5 : 0;
    if (h - top > c.R * 0.62) return [x, h + u, UP, h - top];
  }
  const y = Math.max(h * 0.3, Math.min(h * 0.8, tb.y - u * 9));
  return [side > 0 ? w + u : -u, y, UP - side * 0.75, y];
};
// Grows a branching form and returns its limbs as [x0, y0, x1, y1, width, depth].
const grow = (c, x, y, a, len, wid, d, o, segs = []) => {
  const { r, u } = c, x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
  if (c.clear(x1, y1, wid + u * 2.5, 1) < 0.5 || x1 < -len || x1 > c.w + len || y1 < -len) return segs;
  segs.push([x, y, x1, y1, wid, d]);
  const n = d > 0 ? (r.bool(o.fork) ? 2 : 1) : 0, sp = r.range(0.65, 1) * o.spread, tilt = r.range(-0.35, 0.35) * o.spread;
  for (let i = 0; i < n; i++) {
    const b = a + (n === 1 ? r.range(-0.7, 0.7) * sp : (i ? sp : -sp) + tilt);
    grow(c, x1, y1, b + Math.sin(UP - b) * o.up, len * r.range(o.len[0], o.len[1]), wid * o.taper, d - 1, o, segs);
  }
  return segs;
};

S({ id: 'coral', name: 'Coral', family: 'Organic', font: 'grotesk', about: 'Sea fans that fork again and again as they rise, with a bud on every tip.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    for (const side of c.ax === 0.5 ? [-1, 1] : [c.ax === 1 ? -1 : 1]) for (const k of [0, 1]) {
      const [x, y, a, H] = foot(c, side), tall = Math.min(H * 0.9, c.R * 1.9) * (k ? 0.86 : 1), len = tall / 4.1, segs = [];
      for (const b of [-0.62, 0, 0.62]) grow(c, x + (k ? 0 : side * len * 0.9), y, a + b + r.range(-0.12, 0.12), len * r.range(0.75, 1.05), len * (k ? 0.2 : 0.13), 5, { fork: 0.92, spread: 0.4, up: 0.1, len: [0.7, 0.95], taper: 0.87 }, segs);
      const top = mix(c.hue(0), c.hue(1), 0.8), col = k ? c.lin([[c.hue(0), 0], [top, 1]], 0, y, 0, y - tall, true) : mix(p.bg, c.hue(2), p.dark ? 0.3 : 0.36);
      let g = '', tips = '';
      for (let d = 5; d >= 0; d--) {
        const ss = segs.filter((s) => s[5] === d); if (!ss.length) continue;
        // Each limb leaves sideways and then turns upward, the way coral forks.
        g += `<path d="${ss.map(([x0, y0, x1, y1]) => `M${f(x0)} ${f(y0)}Q${f(x0 + (x1 - x0) * 0.85)} ${f(y0 + (y1 - y0) * 0.3)} ${f(x1)} ${f(y1)}`).join('')}" stroke-width="${f(ss[0][4])}"/>`;
        if (d === 0) tips = ss.map((s) => dot(s[2], s[3], s[4] * 0.9)).join('');
      }
      out += `<g${c.an('drift', { dur: 7 + k * 2, delay: k * 3, x: side * (k ? 5 : -5), y: 0 })}><g fill="none" stroke="${col}" stroke-linecap="round">${g}</g>${tips ? `<path d="${tips}" fill="${k ? shade(top, p.dark ? 0.08 : -0.05) : col}"/>` : ''}</g>`;
    }
    if (c.ax === 0.5) c.scrim = 0.35;
    return out;
  } });

S({ id: 'cells', name: 'Cells', family: 'Organic', font: 'sans', about: 'Soft cells pressed together, each with a small nucleus, thinning out toward the edges.',
  draw(c) {
    const { r, p, u } = c; let out = '', nuc = '';
    const s = c.R * 0.34, wall = Math.max(1.2, u * 0.5), pts = [];
    for (let j = -7; j <= 7; j++) for (let i = -9; i <= 9; i++) pts.push([c.fx + (i + (j & 1) * 0.5 + r.range(-0.3, 0.3)) * s, c.fy + (j * 0.87 + r.range(-0.3, 0.3)) * s]);
    for (const [px, py] of pts) {
      const d = Math.hypot((px - c.fx) / 1.25, py - c.fy) / c.R, rr = s * 0.14, inset = wall / 2 + rr + s * 0.42 * sm(0.75, 1.75, d + c.noise(px / s * 0.4, py / s * 0.4) * 0.5);
      if (d > 1.9 || c.clear(px, py, s * 0.75, 1) < 0.5) continue;
      let poly = [[px - s * 1.3, py - s * 1.3], [px + s * 1.3, py - s * 1.3], [px + s * 1.3, py + s * 1.3], [px - s * 1.3, py + s * 1.3]];
      for (const [qx, qy] of pts) {
        const L = Math.hypot(qx - px, qy - py); if (L < 0.001 || L > s * 2.6 || poly.length < 3) continue;
        const nx = (qx - px) / L, ny = (qy - py) / L, lim = L / 2 - inset, next = [];
        // Cut the cell back to the halfway line between it and this neighbour.
        poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length], da = (a[0] - px) * nx + (a[1] - py) * ny - lim, db = (b[0] - px) * nx + (b[1] - py) * ny - lim; if (da <= 0) next.push(a); if (da * db < 0) next.push([a[0] + (b[0] - a[0]) * da / (da - db), a[1] + (b[1] - a[1]) * da / (da - db)]); });
        poly = next;
      }
      if (poly.length < 3) continue;
      const t = c.noise(px / s * 0.35 + 7, py / s * 0.35), col = mix(p.bg, mix(c.hue(0), c.hue(1), sm(0.3, 0.7, t)), 0.3 + 0.6 * sm(0.2, 0.8, c.noise(px / s * 0.8, py / s * 0.8 + 9)));
      out += `<path d="M${poly.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}Z" fill="${col}" stroke="${col}" stroke-width="${f(rr * 2)}" stroke-linejoin="round"/>`;
      const mx = poly.reduce((a, q) => a + q[0], 0) / poly.length, my = poly.reduce((a, q) => a + q[1], 0) / poly.length;
      if (inset < s * 0.34) nuc += dot(mx + r.range(-0.1, 0.1) * s, my + r.range(-0.1, 0.1) * s, s * r.range(0.07, 0.11));
    }
    return out + `<path d="${nuc}" fill="${p.dark ? p.ink : p.bg}" fill-opacity=".55"${c.an('pulse', { dur: 5, o: 0.25 })}/>`;
  } });

S({ id: 'branches', name: 'Branches', family: 'Organic', font: 'serif', about: 'A bare winter tree that forks into finer and finer twigs in front of a pale disc.',
  draw(c) {
    const { r, p, u } = c;
    const side = c.ax === 0.5 ? r.sign() : c.ax === 1 ? -1 : 1, [x, y, a, H] = foot(c, side), tall = Math.min(H * 0.98, c.R * 2.4), len = tall / 5.2;
    const segs = grow(c, x, y, a - side * 0.06, len, len * 0.2, 10, { fork: 0.66, spread: 0.46, up: 0.07, len: [0.76, 0.93], taper: 0.74 });
    let d = '';
    for (const [x0, y0, x1, y1, wd] of segs) {
      const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, a0 = Math.max(wd, u * 0.16) / 2, a1 = Math.max(wd * 0.74, u * 0.16) / 2;
      d += `M${f(x0 + nx * a0)} ${f(y0 + ny * a0)}L${f(x1 + nx * a1)} ${f(y1 + ny * a1)}A${f(a1)} ${f(a1)} 0 0 0 ${f(x1 - nx * a1)} ${f(y1 - ny * a1)}L${f(x0 - nx * a0)} ${f(y0 - ny * a0)}Z`;
    }
    const sx = c.fx, sy = c.fy - c.R * 0.1, sr = Math.min(c.R * 0.62, Math.max(c.R * 0.34, c.room(sx, sy) * 0.8)), ink = mix(p.ink, c.hue(0), p.dark ? 0.12 : 0.25);
    c.scrim = c.ax === 0.5 ? 0.6 : 0.3;
    return `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr)}" fill="${mix(p.bg, c.hue(1), p.dark ? 0.42 : 0.5)}"${c.an('pulse', { dur: 8, o: 0.8 })}/><path d="${d}" fill="${ink}"${c.an('drift', { dur: 9, x: side * -3, y: 0 })}/>`;
  } });

S({ id: 'smoke', name: 'Smoke', family: 'Organic', font: 'italic', about: 'Thin wisps of smoke that twist as they rise from a single ember.',
  draw(c) {
    const { h, r, p, u, tb } = c; let out = '';
    const x0 = c.fx, over = tb.w > 1 && x0 > tb.x - u * 4 && x0 < tb.x + tb.w + u * 4;
    const y0 = over && c.ay === 1 ? tb.y - u * 8 : h * (c.ar >= 2.6 ? 0.8 : 0.86), top = over && c.ay === 0 ? tb.y + tb.h + u * 4 : -h * 0.04, H = y0 - top, A = Math.min(c.R * 0.55, H * 0.32);
    for (let i = 0; i < 3; i++) {
      const col = mix(p.ink, c.hue(i), 0.55), k = r.range(2.2, 3.6), ph = r.range(0, TAU), tw = r.range(1.2, 2.2), ph2 = r.range(0, TAU), lean = r.range(-0.5, 0.5), N = 9; let d = '';
      for (let j = 0; j < N; j++) {
        const pts = [];
        for (let s = 0; s <= 22; s++) {
          const t = s / 22, e = Math.pow(t, 1.25), cx = x0 + A * e * (lean + Math.sin(t * k + ph) * 0.8 + (c.noise(t * 2.6 + i * 11, i * 3.7) - 0.5) * 1.2);
          pts.push([cx + A * 0.5 * Math.pow(t, 0.8) * ((j / (N - 1)) * 2 - 1) * Math.cos(ph2 + t * tw * Math.PI), y0 - t * H]);
        }
        d += curve(pts);
      }
      out += `<path d="${d}" fill="none" stroke="${c.lin([[col, 0, 0.1], [col, 0.14, 0.85], [col, 0.6, 0.45], [col, 1, 0]], 0, y0, 0, top, true)}" stroke-width="${f(Math.max(0.7, u * 0.17))}" stroke-linecap="round"${c.an('drift', { dur: 8 + i * 3, delay: i * 2, x: (i - 1) * 10 + 5, y: -6 })}/>`;
    }
    out += `<path d="M${f(x0)} ${f(y0)}L${f(x0 + u * 2.4)} ${f(Math.min(h + u, y0 + c.R * 0.9))}" stroke="${mix(p.bg, p.ink, 0.5)}" stroke-width="${f(Math.max(1, u * 0.34))}" stroke-linecap="round"/>`;
    out += `<circle cx="${f(x0)}" cy="${f(y0)}" r="${f(u * 4)}" fill="${c.rad([[c.hue(0), 0, 0.5], [c.hue(0), 1, 0]])}"/><circle cx="${f(x0)}" cy="${f(y0)}" r="${f(u * 0.8)}" fill="${c.hue(0)}"${c.an('pulse', { dur: 2.5, o: 0.5 })}/>`;
    c.scrim = 0.55;
    return out;
  } });

S({ id: 'pebbles', name: 'Pebbles', family: 'Organic', font: 'sans', about: 'Smooth river stones of different sizes, each resting on its own soft shadow.',
  draw(c) {
    const { r, p, u } = c; let sh = '', out = '';
    const placed = [], grey = mix(p.bg, p.ink, p.dark ? 0.42 : 0.3);
    for (let i = 0; i < 500 && placed.length < 24; i++) {
      const x = c.fx + r.gauss() * c.R * 1.35, y = c.fy + r.gauss() * c.R * 0.95;
      let rad = Math.min(c.R * r.range(0.1, 0.46) * (1 - placed.length / 36), c.room(x, y, u * 2));
      for (const q of placed) rad = Math.min(rad, Math.hypot(q[0] - x, q[1] - y) - q[2] - u * 1.4);
      if (rad >= c.R * 0.07) placed.push([x, y, rad]);
    }
    placed.forEach(([x, y, rad], i) => {
      const d = blob(ring(r, 0, 0, rad * 0.9, 7, 0.07, 1, r.range(0.68, 0.92), r.range(0, 3.14)));
      const col = i % 6 === 1 ? c.hue(i) : mix(mix(grey, p.dark ? p.ink : p.bg, r.range(0, 0.55)), c.hue(i), r.range(0.12, 0.4));
      sh += `<path transform="translate(${f(x + rad * 0.07)} ${f(y + rad * 0.13)})" d="${d}"/>`;
      out += `<g transform="translate(${f(x)} ${f(y)})"><path d="${d}" fill="${c.lin([[shade(col, 0.07), 0], [shade(col, -0.09), 1]], 0.2, 0, 0.8, 1)}"${c.an('breathe', { dur: 7 + (i % 5), delay: i, s: 1.03 })}/><path d="M${f(-rad * 0.5)} ${f(-rad * 0.2)}Q${f(-rad * 0.36)} ${f(-rad * 0.5)} ${f(-rad * 0.02)} ${f(-rad * 0.56)}" fill="none" stroke="#fff" stroke-opacity="${p.dark ? 0.22 : 0.4}" stroke-width="${f(rad * 0.07)}" stroke-linecap="round"/></g>`;
    });
    return `<g fill="#000" fill-opacity="${p.dark ? 0.34 : 0.14}">${sh}</g>${out}`;
  } });

S({ id: 'ripples', name: 'Ripples', family: 'Organic', font: 'serif', about: 'Rings spreading across still water around one floating leaf.',
  draw(c) {
    const { w, h, r, p, u } = c;
    const line = mix(p.ink, c.hue(0), 0.55), cx = c.fx, cy = c.fy + c.R * 0.08, flat = 0.36;
    let out = `<rect width="${w}" height="${h}" fill="${c.lin([[p.bg, 0], [mix(p.bg, c.hue(0), 0.16), 1]])}"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(c.R * 1.5)}" ry="${f(c.R * 1.5 * flat)}" fill="${c.rad([[c.hue(0), 0, 0.2], [c.hue(0), 1, 0]])}"/>`;
    for (const [ox, oy, n, k] of [[0, 0, 9, 1], [-1.5, 0.52, 4, 0.4], [1.05, -0.5, 3, 0.3]]) for (let i = 0; i < n; i++) {
      const rad = c.R * k * (0.3 + i * 0.26 + i * i * 0.012), x0 = cx + ox * c.R, y0 = cy + oy * c.R, ph = r.range(0, 9); let d = '', on = false;
      for (let s = 0; s <= 96; s++) {
        const a = (s / 96) * TAU, x = x0 + Math.cos(a) * rad, y = y0 + Math.sin(a) * rad * flat;
        // Each ring breaks up more the farther it has travelled, and stops short of the words.
        const show = c.clear(x, y, u * 4, 1) >= 0.5 && c.noise(a * 1.6 + ph, i * 1.7 + ox * 5) > 0.2 + (i / n) * 0.34 && x > -u && x < w + u && y > -u && y < h + u;
        if (show) d += (on ? 'L' : 'M') + f(x) + ' ' + f(y);
        on = show;
      }
      if (d) out += `<path d="${d}" fill="none" stroke="${line}" stroke-opacity="${f(0.85 * (1 - (i / n) * 0.72), 2)}" stroke-width="${f(Math.max(0.8, u * (0.5 - (i / n) * 0.3)))}" stroke-linecap="round"${c.an('pulse', { dur: 5, delay: i * 0.6, o: 0.35 })}/>`;
    }
    const L = c.R * 0.3, W = L * 0.5, leaf = `M${f(-L)} 0C${f(-L * 0.5)} ${f(-W)} ${f(L * 0.45)} ${f(-W * 0.95)} ${f(L)} 0C${f(L * 0.45)} ${f(W * 0.95)} ${f(-L * 0.5)} ${f(W)} ${f(-L)} 0Z`, rot = r.range(-38, -12);
    out += `<g transform="translate(${f(cx + c.R * 0.05)} ${f(cy)})"><g${c.an('drift', { dur: 8, x: 6, y: 2 })}><g transform="scale(1 0.62) rotate(${f(rot)})"><path d="${leaf}" transform="translate(${f(L * 0.08)} ${f(L * 0.2)})" fill="#000" fill-opacity="${p.dark ? 0.3 : 0.14}"/><path d="${leaf}" fill="${c.lin([[shade(c.hue(1), 0.06), 0], [shade(c.hue(1), -0.1), 1]])}"/><path d="M${f(-L * 1.25)} 0H${f(L * 0.8)}" fill="none" stroke="${shade(c.hue(1), p.dark ? -0.26 : 0.2)}" stroke-width="${f(Math.max(0.8, u * 0.26))}" stroke-linecap="round"/></g></g></g>`;
    c.surface = mix(p.bg, c.hue(0), c.ay === 1 ? 0.13 : c.ay === 0 ? 0.03 : 0.08);
    return out;
  } });

S({ id: 'blooms', name: 'Blooms', family: 'Organic', font: 'serif', about: 'Open flowers seen from above, each built from rings of overlapping petals.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const mid = c.ax === 0.5 && c.ay === 0.5, R = c.R;
    const spots = mid ? [[w * 0.08, h * 0.2, 0.74], [w * 0.93, h * 0.82, 0.66], [w * 0.88, h * 0.1, 0.3], [w * 0.1, h * 0.92, 0.26]] : [[c.fx + R * 0.2, c.fy - R * 0.08, 0.8], [c.fx - R * 0.78, c.fy + R * 0.56, 0.36], [c.fx + R * 0.95, c.fy + R * 0.78, 0.26]];
    spots.forEach(([x, y, k], i) => {
      const rad = Math.min(R * k, c.room(x, y) * 0.94), col = c.hue(i); if (rad < R * 0.09) return;
      let g = '';
      for (let l = 0; l < 3; l++) {
        const n = 9 - l * 2 + (i % 2), len = rad * (1 - l * 0.26), wd = len * Math.sin(Math.PI / n) * 1.5, ph = r.range(0, TAU), tone = mix(mix(p.bg, col, 0.62), shade(col, p.dark ? 0.06 : 0.02), l / 2);
        for (let j = 0; j < n; j++) {
          const pl = len * r.range(0.92, 1.04);
          g += `<path transform="rotate(${f(((j / n) * TAU + ph) * 57.3 + r.range(-4, 4))})" d="M0 0C${f(pl * 0.3)} ${f(-wd * 0.7)} ${f(pl * 0.72)} ${f(-wd * 0.72)} ${f(pl * 0.97)} ${f(-wd * 0.2)}Q${f(pl * 1.03)} 0 ${f(pl * 0.97)} ${f(wd * 0.2)}C${f(pl * 0.72)} ${f(wd * 0.72)} ${f(pl * 0.3)} ${f(wd * 0.7)} 0 0Z" fill="${shade(tone, r.range(-0.035, 0.035))}" stroke="${shade(tone, -0.1)}" stroke-opacity=".5" stroke-width="${f(Math.max(0.6, u * 0.16))}"/>`;
        }
      }
      let st = '';
      for (let j = 0; j < 9; j++) st += dot(Math.cos(j * 0.698) * rad * 0.15, Math.sin(j * 0.698) * rad * 0.15, rad * 0.028);
      out += `<g transform="translate(${f(x)} ${f(y)})"><g${c.an('breathe', { dur: 8 + i * 2, delay: i * 2, s: 1.04 })}>${g}<circle r="${f(rad * 0.1)}" fill="${c.hue(i + 1)}"/><path d="${st}" fill="${shade(c.hue(i + 1), p.dark ? 0.14 : -0.14)}"/></g></g>`;
    });
    return out;
  } });

S({ id: 'shell', name: 'Shell', family: 'Organic', font: 'serif', about: 'A nautilus shell cut open to show its spiral of chambers.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const Rs = Math.min(c.R * 0.95, Math.max(c.R * 0.5, c.room(c.fx, c.fy) * 0.86)), R0 = Rs * 1.27, b = Math.log(3) / TAU, end = r.range(0.5, 1.3), per = 13, K = 30;
    const ox = c.fx - R0 * (0.21 * Math.cos(end) + 0.16 * Math.sin(end)), oy = c.fy - R0 * (0.21 * Math.sin(end) - 0.16 * Math.cos(end));
    const at = (t, turn = 0) => { const rad = R0 * Math.exp(b * (t - end - turn * TAU)); return [ox + Math.cos(t) * rad, oy + Math.sin(t) * rad]; };
    // The wall between two chambers bows back toward the centre of the spiral.
    const wall = (t, rev) => { const o = at(t), i = at(t, 1), g = Math.hypot(o[0] - i[0], o[1] - i[1]) * 0.42, m = [(o[0] + i[0]) / 2 + Math.sin(t) * g, (o[1] + i[1]) / 2 - Math.cos(t) * g], e = rev ? o : i; return `Q${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}`; };
    const arc = (t0, t1, turn) => { let s = ''; for (let q = 1; q <= 6; q++) { const v = at(t0 + ((t1 - t0) * q) / 6, turn); s += `L${f(v[0])} ${f(v[1])}`; } return s; };
    const edge = end - 0.34 * TAU, a = c.hue(0), z = c.hue(1), line = p.dark ? p.bg : mix(p.bg, '#ffffff', 0.5);
    for (let k = K; k >= 0; k--) {
      const t1 = k ? edge - ((k - 1) / per) * TAU : end, t0 = k ? edge - (k / per) * TAU : edge, s = at(t0);
      const col = k ? shade(mix(a, z, Math.pow(k / K, 0.8)), k % 2 ? 0.025 : -0.025) : mix(a, p.dark ? p.ink : p.bg, 0.3);
      out += `<path d="M${f(s[0])} ${f(s[1])}${arc(t0, t1, 0)}${wall(t1, false)}${arc(t1, t0, 1)}${wall(t0, true)}Z" fill="${col}"/>`;
    }
    const core = at(edge - (K / per) * TAU);
    out = `<g stroke="${line}" stroke-width="${f(Math.max(0.8, u * 0.4))}" stroke-linejoin="round">${out}</g><circle cx="${f(ox)}" cy="${f(oy)}" r="${f(Math.hypot(core[0] - ox, core[1] - oy) * 1.02)}" fill="${z}"/>`;
    c.scrim = 0.5;
    return `<g${c.an('breathe', { dur: 10, s: 1.03 })}>${out}</g>`;
  } });
