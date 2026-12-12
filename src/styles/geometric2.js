import { registerStyle as S, f } from '../core.js';
import { mix, shade } from '../color.js';

const TAU = Math.PI * 2;
const pt = (x, y) => `${f(x)} ${f(y)}`;
const poly = (pts) => 'M' + pts.map((q) => pt(q[0], q[1])).join('L') + 'Z';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

// A centre and radius for one whole object: near the focal point, inside the frame and clear of the title.
// When the title sits on the focal point the object goes behind it and a scrim keeps the words readable.
function seat(c, k = 1, scrim = 0.82) {
  const m = c.u * 5, edge = (x, y) => Math.min(c.R * k, x - m, c.w - x - m, y - m, c.h - y - m);
  let best = null;
  for (const [x, y] of [[c.fx, c.fy], [c.fx, c.h / 2], [c.w / 2, c.fy]]) {
    const R = Math.min(edge(x, y), c.room(x, y, m));
    if (!best || R > best.R * 1.04) best = { x, y, R };
  }
  if (best.R >= c.R * k * 0.42) return best;
  c.scrim = scrim;
  return { x: c.fx, y: c.fy, R: edge(c.fx, c.fy) };
}

S({ id: 'hexagons', name: 'Hexagons', family: 'Geometric', font: 'grotesk', about: 'A honeycomb that gathers on one side, with a few of its cells filled in.',
  draw(c) {
    const { w, h, r, p } = c;
    const s = Math.max(h / (c.ar >= 2.6 ? 5.4 : 9.6), w / 27), dx = s * Math.sqrt(3), dy = s * 1.5, reach = c.R * 2.4;
    const hex = (x, y, k) => poly([0, 1, 2, 3, 4, 5].map((i) => [x + Math.sin((i * TAU) / 6) * k, y - Math.cos((i * TAU) / 6) * k]));
    const cells = ['', '', '', ''];
    for (let j = -1; j * dy < h + s; j++) for (let i = -1; i * dx < w + dx; i++) {
      const x = i * dx + (j & 1 ? dx / 2 : 0), y = j * dy, d = Math.hypot(x - c.fx, y - c.fy) / reach, k = r(), pick = r.int(1, 3);
      if (d > 1 || c.clear(x, y, s * 1.2, 1) < 0.5) continue;
      cells[k < 0.46 * (1 - d) ** 2.2 ? pick : 0] += hex(x, y, s * 0.9);
    }
    const tones = [c.hue(0), c.hue(1), mix(c.hue(0), p.bg, 0.55)];
    let out = `<path d="${cells[0]}" fill="${c.rad([[p.ink, 0, p.dark ? 0.11 : 0.09], [p.ink, 0.55, 0.05], [p.ink, 1, 0]], c.fx, c.fy, reach, true)}"/>`;
    tones.forEach((col, k) => { out += `<path d="${cells[k + 1]}" fill="${col}"${c.an('pulse', { dur: 5 + k * 1.5, delay: k * 1.7, o: 0.55 })}/>`; });
    return out;
  } });

S({ id: 'triangles', name: 'Triangles', family: 'Geometric', font: 'grotesk', about: 'A sheet of equal triangles whose shading follows a slow drift of noise.',
  draw(c) {
    const { w, h, p } = c;
    const rows = c.ar >= 2.6 ? 5 : c.ar >= 1.2 ? 9 : Math.round(9 / c.ar), th = h / rows, s = th / 0.866, cols = Math.ceil(w / (s / 2)) + 1;
    const paths = new Map();
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) {
      const up = (i + j) % 2 === 0, x = (i * s) / 2, y = j * th, cx = x + s / 2, cy = y + th * (up ? 0.64 : 0.36);
      const fall = clamp(1.3 - Math.hypot(cx - c.fx, cy - c.fy) / (c.R * 2.5)) * c.clear(cx, cy, s * 0.7, s * 2.6);
      const v = Math.round(clamp((c.noise(cx / (s * 3.1), cy / (s * 3.1)) * 1.7 - 0.3) * fall) * 6) / 6;
      if (v < 0.15) continue;
      const tint = Math.round(c.noise(cx / (s * 5) + 9, cy / (s * 5) + 4) * 4) / 4;
      const col = shade(mix(p.bg, mix(c.hue(0), c.hue(1), tint), v * 0.92), up ? 0.018 : -0.018);
      paths.set(col, (paths.get(col) || '') + (up ? poly([[x, y + th], [cx, y], [x + s, y + th]]) : poly([[x, y], [x + s, y], [cx, y + th]])));
    }
    let out = '', k = 0;
    for (const [col, d] of paths) out += `<path d="${d}" fill="${col}"${c.an('pulse', { dur: 6 + (k % 4), delay: k++ * 0.9, o: 0.7 })}/>`;
    return out;
  } });

S({ id: 'chevrons', name: 'Chevrons', family: 'Geometric', font: 'grotesk', about: 'A run of tall chevrons that all point away from the title.',
  draw(c) {
    const { w, h, u, p, tb } = c;
    const flat = c.ar >= 1.2, L = flat ? w : h, B = flat ? h : w, mid = B / 2, dir = (flat ? c.ax === 1 : c.ay !== 0) ? -1 : 1;
    const H = B * 0.56, D = H * (flat ? 0.6 : 0.42), t = B * (flat ? 0.085 : 0.075), step = t * 2;
    const at = (a, b) => (flat ? [dir > 0 ? a : L - a, mid + b] : [mid + b, dir > 0 ? a : L - a]);
    // The title, measured along the run and across it.
    const [a0, a1] = flat ? [tb.x, tb.x + tb.w] : [tb.y, tb.y + tb.h], [b0, b1] = flat ? [tb.y - mid, tb.y + tb.h - mid] : [tb.x - mid, tb.x + tb.w - mid];
    const ta = dir > 0 ? [a0, a1] : [L - a1, L - a0], near = b0 <= 0 && b1 >= 0 ? 0 : Math.min(Math.abs(b0), Math.abs(b1)), far = Math.min(H, Math.max(Math.abs(b0), Math.abs(b1)));
    let out = '';
    for (let i = 0, A = L - u * 6; A > -t; i++, A -= step) {
      const hit = tb.w > 1 && near < H && A - t - (D * far) / H < ta[1] + u * 4 && A - (D * near) / H > ta[0] - u * 4;
      if (hit && c.ax !== 0.5) break;
      if (hit) continue;
      const k = 1 - A / L, shape = [at(A, 0), at(A - D, -H), at(A - D - t, -H), at(A - t, 0), at(A - D - t, H), at(A - D, H)];
      out += `<path d="${poly(shape)}" fill="${mix(c.hue(0), c.hue(1), clamp(k * 1.6))}" fill-opacity="${f(clamp(1 - k * 1.25, 0.06), 2)}"${c.an('pulse', { dur: 3.2, delay: 3.2 - i * 0.28, o: 0.4 })}/>`;
    }
    return out;
  } });

S({ id: 'pinwheel', name: 'Pinwheel', family: 'Geometric', font: 'sans', about: 'Curved blades that sweep round a centre like a paper windmill.',
  draw(c) {
    const { r, p, u } = c;
    const { x, y, R } = seat(c, 0.96), n = r.int(4, 7) * 2, a0 = r.range(0, TAU), tip = (i) => [x + Math.cos(a0 + (i * TAU) / n) * R, y + Math.sin(a0 + (i * TAU) / n) * R];
    let blades = '';
    for (let i = 0; i < n; i++) {
      const col = c.hue(i >> 1), fill = i % 2 ? mix(col, p.bg, 0.42) : col;
      blades += `<path d="M${pt(x, y)}A${f(R / 2)} ${f(R / 2)} 0 0 1 ${pt(...tip(i))}A${f(R)} ${f(R)} 0 0 1 ${pt(...tip(i + 1))}A${f(R / 2)} ${f(R / 2)} 0 0 0 ${pt(x, y)}Z" fill="${fill}"/>`;
    }
    return `<g${c.an('spin', { dur: 70 })}>${blades}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.075)}" fill="${p.bg}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.028)}" fill="${p.ink}"/>`;
  } });
