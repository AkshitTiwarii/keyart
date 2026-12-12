import { registerStyle as S, f, curve } from '../core.js';
import { mix } from '../color.js';

const G = 'Gradient';
const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;

S({ id: 'sunrise', name: 'Sunrise', family: G, font: 'grotesk', about: 'Bands of colour stepping outward from a sun on the edge of the frame.',
  draw(c) {
    const { w, h, p } = c, cx = c.fx, cy = c.room(c.fx, 0) > c.room(c.fx, h) ? 0 : h, n = 6, max = Math.min(c.R * 1.9, c.room(cx, cy) * 0.97);
    let out = `<rect width="${w}" height="${h}" fill="${c.lin([[p.bg, 0], [mix(p.bg, c.hue(0), 0.16), 1]], 0, cy ? 0 : 1, 0, cy ? 1 : 0)}"/>`;
    for (let i = n; i >= 1; i--) {
      const t = i / n;
      out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(max * t)}" fill="${mix(mix(c.hue(1), c.hue(0), t), p.bg, t ** 1.4 * 0.78)}"${i === 1 ? c.an('pulse', { dur: 6, o: 0.8 }) : ''}/>`;
    }
    return out;
  } });

S({ id: 'lens', name: 'Lens', family: G, font: 'sans', about: 'A round lens that turns the gradient behind it the other way.',
  draw(c) {
    const { w, h, p } = c, a = c.hue(0), b = c.hue(1), x = c.fx, y = c.fy, r = Math.min(c.R * 0.74, c.room(x, y) * 0.92);
    const g0 = mix(p.bg, a, 0.55), g1 = mix(p.bg, b, 0.4);
    let out = `<rect width="${w}" height="${h}" fill="${c.lin([g0, g1], 0, 0, 1, 1)}"/>`;
    c.surface = mix(g0, g1, c.ax);
    if (r < c.u * 4) return out;
    out += `<circle cx="${f(x + r * 0.08)}" cy="${f(y + r * 0.12)}" r="${f(r * 1.08)}" fill="${c.rad([['#000000', 0.6, 0.22], ['#000000', 1, 0]])}"/>`;
    out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c.lin([mix(b, '#ffffff', 0.12), mix(a, b, 0.5), a], 0, 0, 1, 1)}" stroke="#ffffff" stroke-opacity=".4" stroke-width="${f(c.u * 0.25)}"${c.an('breathe', { dur: 9, s: 1.04 })}/>`;
    return out + `<circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.34)}" r="${f(r * 0.5)}" fill="${c.rad([['#ffffff', 0, 0.3], ['#ffffff', 1, 0]])}"/>`;
  } });

S({ id: 'lava', name: 'Lava', family: G, font: 'grotesk', prefers: 'dark', about: 'Slow blobs rising and merging, as in a lava lamp.',
  draw(c) {
    const { w, h, r, p } = c, fill = c.lin([[c.hue(0), 0], [c.hue(1), 0.5], [c.hue(2), 1]], 0, 0, 0, h, true), n = c.ar < 1.2 ? 9 : 7;
    let out = `<rect width="${w}" height="${h}" fill="${c.rad([[mix(p.bg, c.hue(1), 0.2), 0], [p.bg, 1]], c.fx / w, c.fy / h, 0.7)}"/>`;
    for (let i = 0; i < n; i++) {
      const x = c.fx + r.gauss() * c.R * 0.8, y = (h * (i + 0.5)) / n + r.range(-0.04, 0.04) * h, rr = Math.min(c.R * r.range(0.17, 0.44), c.room(x, y) * 0.9);
      if (rr > c.u * 2) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${fill}"${c.an('drift', { dur: r.range(9, 16), delay: r.range(0, 9), x: 0, y: -h * 0.07 })}/>`;
    }
    c.scrim = 0.3;
    return out;
  } });

S({ id: 'plasma', name: 'Plasma', family: G, font: 'mono', about: 'A field of coarse cells, each one a step in a slow colour drift.',
  draw(c) {
    const { w, h, u, p } = c, cols = c.ar >= 2.6 ? 24 : c.ar >= 1.2 ? 18 : 10, s = w / cols, rows = Math.ceil(h / s); let out = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const n = c.noise(i * 0.21, j * 0.21), m = c.noise(i * 0.12 + 9, j * 0.12 + 4), k = c.clear((i + 0.5) * s, (j + 0.5) * s, 0, u * 48);
      out += `<rect x="${f(i * s)}" y="${f(j * s)}" width="${f(s + 0.6)}" height="${f(s + 0.6)}" fill="${mix(p.bg, mix(mix(c.hue(0), c.hue(1), n), c.hue(2), m * 0.7), 0.22 + 0.78 * k)}"/>`;
    }
    return out;
  } });

S({ id: 'ribbon', name: 'Ribbon', family: G, font: 'italic', about: 'One wide ribbon of colour curling through the frame.',
  draw(c) {
    const { p } = c, R = c.R, x = c.fx, y = c.fy, sw = Math.min(R * 0.44, c.room(x, y) * 0.5);
    if (sw < c.u * 2) return '';
    const pts = [[x + R * 1.9, y - R * 1.2], [x + R * 0.5, y - R * 0.62], [x - R * 0.42, y - R * 0.05], [x + R * 0.3, y + R * 0.62], [x + R * 1.9, y + R * 0.95]].map(([px, py]) => [c.ax === 1 ? 2 * x - px : px, py]);
    const d = curve(pts), g = c.lin([c.hue(0), c.hue(1), c.hue(2)], pts[0][0], pts[0][1], pts[4][0], pts[4][1], true);
    c.scrim = 0.4;
    return `<path d="${d}" fill="none" stroke="${mix(p.bg, '#000000', 0.5)}" stroke-opacity=".25" stroke-width="${f(sw)}" stroke-linecap="round" transform="translate(${f(sw * 0.1)} ${f(sw * 0.16)})"/><path d="${d}" fill="none" stroke="${g}" stroke-width="${f(sw)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="${f(sw * 0.16)}" stroke-linecap="round" transform="translate(${f(-sw * 0.16)} ${f(-sw * 0.2)})"${c.an('pulse', { dur: 6, o: 0.4 })}/>`;
  } });

S({ id: 'sweep', name: 'Sweep', family: G, font: 'sans', about: 'A ring that runs once around every colour in the palette.',
  draw(c) {
    const { w, h, p } = c, x = c.fx, y = c.fy, r2 = Math.min(c.R * 0.86, c.room(x, y) * 0.94), r1 = r2 * 0.62, n = 72, cols = [c.hue(0), c.hue(1), c.hue(2), c.hue(0)];
    let out = `<rect width="${w}" height="${h}" fill="${c.rad([[mix(p.bg, c.hue(0), 0.2), 0], [p.bg, 1]], x / w, y / h, 0.75)}"/>`, ring = '';
    if (r2 < c.u * 4) return out;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 3, k = Math.min(2, Math.floor(t)), a0 = (i / n) * 6.2832, a1 = ((i + 1.15) / n) * 6.2832, pt = (rr, a) => `${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr)}`;
      ring += `<path d="M${pt(r1, a0)}L${pt(r2, a0)}A${f(r2)} ${f(r2)} 0 0 1 ${pt(r2, a1)}L${pt(r1, a1)}A${f(r1)} ${f(r1)} 0 0 0 ${pt(r1, a0)}Z" fill="${mix(cols[k], cols[k + 1], t - k)}"/>`;
    }
    return out + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r2 * 1.5)}" fill="${c.rad([[c.hue(1), 0.5, 0.3], [c.hue(1), 1, 0]])}"/><g${c.an('spin', { dur: 40 })}>${ring}</g>`;
  } });

S({ id: 'pillars', name: 'Pillars', family: G, font: 'grotesk', about: 'A row of rounded bars, each filled with its own blend.',
  draw(c) {
    const { r, u } = c, n = c.ar >= 2.6 ? 8 : 6, bw = c.R * 0.25, gap = bw * 0.32, x0 = c.fx - (n * bw + (n - 1) * gap) / 2; let out = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (bw + gap), y = c.fy + r.range(-0.22, 0.22) * c.R, ht = Math.min(c.R * r.range(0.8, 1.9), c.room(x + bw / 2, y, u * 2) * 1.9);
      if (ht < bw * 1.3) continue;
      out += `<rect x="${f(x)}" y="${f(y - ht / 2)}" width="${f(bw)}" height="${f(ht)}" rx="${f(bw / 2)}" fill="${c.lin([c.hue(i), mix(c.hue(i + 1), c.p.bg, 0.25)])}"${c.an('drift', { dur: r.range(7, 12), delay: i * 1.3, x: 0, y: (i % 2 ? 1 : -1) * c.R * 0.12 })}/>`;
    }
    return out;
  } });

S({ id: 'nebula', name: 'Nebula', family: G, font: 'sans', prefers: 'dark', about: 'Glowing clouds of gas with stars scattered through them.',
  draw(c) {
    const { w, h, r, u, p } = c; let out = '', d = '', e = '';
    for (let i = 0; i < 6; i++) {
      const col = c.hue(i), x = c.fx + r.gauss() * w * 0.2, y = c.fy + r.gauss() * h * 0.26, rx = c.R * r.range(0.7, 1.5);
      out += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * r.range(0.4, 0.75))}" fill="${c.rad([[col, 0, 0.7], [col, 0.5, 0.24], [col, 1, 0]])}" transform="rotate(${f(r.range(-50, 50))} ${f(x)} ${f(y)})"${c.an('pulse', { dur: r.range(6, 11), delay: i, o: 0.6 })}/>`;
    }
    for (let i = 0; i < 150; i++) { const x = r() * w, y = r() * h; if (c.clear(x, y, u * 2, 1) > 0.5) { if (i % 9) d += dot(x, y, u * r.range(0.1, 0.24)); else e += dot(x, y, u * r.range(0.3, 0.5)); } }
    c.scrim = 0.45;
    return out + `<path d="${d}" fill="${p.ink}" fill-opacity=".75"/><path d="${e}" fill="${mix(p.ink, c.hue(1), 0.3)}"${c.an('pulse', { dur: 4, o: 0.3 })}/>`;
  } });

S({ id: 'discs', name: 'Discs', family: G, font: 'grotesk', about: 'Three translucent discs that mix where they overlap.',
  draw(c) {
    const { p } = c, R = c.R, mode = p.dark ? 'screen' : 'multiply'; let out = '';
    [[-0.36, 0.08, 20], [0.3, -0.26, 140], [0.12, 0.4, 260]].forEach(([dx, dy, ang], i) => {
      const x = c.fx + dx * R, y = c.fy + dy * R, rr = Math.min(R * 0.6, c.room(x, y) * 0.95), col = c.hue(i);
      if (rr < c.u * 3) return;
      out += `<g style="mix-blend-mode:${mode}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${c.lin([[col, 0, 0.98], [col, 1, 0.3]])}" transform="rotate(${ang} ${f(x)} ${f(y)})"${c.an('breathe', { dur: 8 + i * 2, delay: i * 2, s: 1.07 })}/></g>`;
    });
    return out;
  } });

S({ id: 'sheen', name: 'Sheen', family: G, font: 'serif', about: 'Slanted bars of light crossing a deep gradient.',
  draw(c) {
    const { w, h, r, p } = c, R = c.R; let out = `<rect width="${w}" height="${h}" fill="${c.lin([mix(p.bg, c.hue(0), 0.36), p.bg, mix(p.bg, c.hue(1), 0.2)], 0, 0, 1, 1)}"/>`;
    let x = c.fx - R * 1.25;
    for (let i = 0; i < 6; i++) {
      const bw = R * r.range(0.1, 0.36), col = c.hue(i), len = R * r.range(2.4, 3.4);
      out += `<rect x="${f(x)}" y="${f(c.fy - len / 2)}" width="${f(bw)}" height="${f(len)}" fill="${c.lin([[col, 0, 0], [col, 0.5, p.dark ? 0.8 : 0.9], [col, 1, 0]])}" transform="rotate(32 ${f(c.fx)} ${f(c.fy)})"${c.an('pulse', { dur: r.range(5, 9), delay: i, o: 0.5 })}/>`;
      x += bw + R * r.range(0.08, 0.2);
    }
    c.surface = mix(p.bg, c.hue(0), 0.12); c.scrim = 0.55;
    return out;
  } });

S({ id: 'corners', name: 'Corners', family: G, font: 'sans', layout: 'center', about: 'Colour glowing in from all four corners, leaving the middle calm.',
  draw(c) {
    const { w, h } = c, rr = Math.max(w, h) * 0.62; let out = '';
    [[0, 0], [w, 0], [w, h], [0, h]].forEach(([x, y], i) => { const col = c.hue(i); out += `<circle cx="${x}" cy="${y}" r="${f(rr)}" fill="${c.rad([[col, 0, 0.92], [col, 0.45, 0.4], [col, 1, 0]])}"${c.an('pulse', { dur: 7 + i, delay: i * 1.7, o: 0.55 })}/>`; });
    c.scrim = 0.35;
    return out;
  } });

S({ id: 'iris', name: 'Iris', family: G, font: 'sans', prefers: 'dark', about: 'Fine spokes of colour around a dark centre, like the iris of an eye.',
  draw(c) {
    const { u, r, p } = c, x = c.fx, y = c.fy, R = Math.min(c.R * 0.8, c.room(x, y) * 0.95), d = ['', '', ''];
    if (R < u * 4) return '';
    for (let i = 0; i < 180; i++) { const a = (i / 180) * 6.2832 + r.range(-0.01, 0.01), r1 = R * r.range(0.3, 0.42), r2 = R * r.range(0.72, 0.98); d[i % 3] += `M${f(x + Math.cos(a) * r1)} ${f(y + Math.sin(a) * r1)}L${f(x + Math.cos(a) * r2)} ${f(y + Math.sin(a) * r2)}`; }
    let out = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 1.5)}" fill="${c.rad([[c.hue(0), 0.4, 0.3], [c.hue(0), 1, 0]])}"/><g${c.an('spin', { dur: 90 })}><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${mix(p.bg, c.hue(0), 0.18)}"/>`;
    d.forEach((q, i) => { out += `<path d="${q}" stroke="${c.hue(i)}" stroke-width="${f(Math.max(0.6, u * 0.32))}" stroke-linecap="round" fill="none"/>`; });
    return out + `</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.3)}" fill="${mix(p.bg, '#000000', 0.5)}"/><circle cx="${f(x - R * 0.1)}" cy="${f(y - R * 0.1)}" r="${f(R * 0.06)}" fill="#ffffff" fill-opacity=".8"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="none" stroke="${c.hue(1)}" stroke-opacity=".7" stroke-width="${f(u * 0.5)}"/>`;
  } });

S({ id: 'limb', name: 'Daybreak', family: G, font: 'sans', prefers: 'dark', about: 'First light spilling over the curve of a planet.',
  draw(c) {
    const { w, h, r, u, p, tb } = c, big = Math.max(w, h * 1.4) * 1.9, cx = w / 2 + (c.fx - w / 2) * 0.5;
    const dx = Math.max(Math.abs(tb.x - cx), Math.abs(tb.x + tb.w - cx)), drop = big - Math.sqrt(Math.max(1, big * big - dx * dx));
    const top = c.ay === 1 && tb.w > 1 ? Math.max(h * 0.14, Math.min(tb.y - u * 5 - drop, h * 0.56)) : h * 0.78, cy = top + big, ground = mix(p.bg, '#000000', p.dark ? 0.4 : 0.1), a = c.hue(0), b = c.hue(1);
    let d = '';
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * top; if (c.clear(x, y, u * 2, 1) > 0.5) d += dot(x, y, u * r.range(0.1, 0.26)); }
    c.surface = c.ay === 1 ? ground : p.bg;
    return `<path d="${d}" fill="${p.ink}" fill-opacity=".6"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(big * 1.16)}" fill="${c.rad([[a, 0.8, 0], [a, 0.86, 0.95], [b, 0.9, 0.5], [b, 1, 0]])}"${c.an('pulse', { dur: 7, o: 0.7 })}/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(big)}" fill="${ground}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(big)}" fill="none" stroke="${mix(a, '#ffffff', 0.6)}" stroke-opacity=".8" stroke-width="${f(u * 0.3)}"/>`;
  } });

S({ id: 'spectrum', name: 'Spectrum', family: G, font: 'grotesk', about: 'The whole palette side by side, blurring from one colour into the next.',
  draw(c) {
    const { w, h, p } = c, ay = c.ay, band = c.lin([c.hue(0), c.hue(1), c.hue(2), c.hue(3)], 0, 0, 1, 0);
    const fade = ay === 0.5 ? [[p.bg, 0, 0.9], [p.bg, 0.5, 0], [p.bg, 1, 0.9]] : [[p.bg, 0, 0.97], [p.bg, 0.45, 0.72], [p.bg, 1, 0]];
    let lines = '';
    for (let i = 1; i < 40; i++) lines += `M${f((w * i) / 40)} 0V${h}`;
    if (ay === 0.5) c.scrim = 0.8;
    return `<rect width="${w}" height="${h}" fill="${band}"/><path d="${lines}" stroke="${p.bg}" stroke-opacity=".16" stroke-width="${f(c.u * 0.2)}" fill="none"/><rect width="${w}" height="${h}" fill="${c.lin(fade, 0, ay === 0 ? 0 : 1, 0, ay === 0 ? 1 : 0)}"/>`;
  } });

S({ id: 'portal', name: 'Portal', family: G, font: 'grotesk', about: 'Rounded frames stepping inward toward a bright doorway.',
  draw(c) {
    const { w, h, p } = c, n = 8, ew = Math.max(c.R * 0.3, w * 0.06), eh = ew * Math.min(1.6, Math.max(0.62, h / w)); let out = '';
    for (let i = 1; i <= n; i++) {
      const t = i / n, e = t ** 1.25, x0 = (c.fx - ew / 2) * e, y0 = (c.fy - eh / 2) * e, ww = w + (ew - w) * e, hh = h + (eh - h) * e;
      out += `<rect x="${f(x0)}" y="${f(y0)}" width="${f(ww)}" height="${f(hh)}" rx="${f(Math.min(ww, hh) * 0.12)}" fill="${i === n ? mix(c.hue(1), '#ffffff', 0.25) : mix(p.bg, mix(c.hue(0), c.hue(1), t), t * 0.85)}"${i === n ? c.an('pulse', { dur: 5, o: 0.7 }) : ''}/>`;
    }
    c.surface = mix(p.bg, c.hue(0), 0.12); c.scrim = 0.6;
    return out;
  } });
