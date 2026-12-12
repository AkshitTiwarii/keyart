import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, rgba, shade } from '../color.js';

const ring = (r, cx, cy, rad, n = 9, wob = 0.3, sx = 1, sy = 1) => {
  const pts = [], ph = r.range(0, 6.28);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ph, d = rad * (1 + r.range(-wob, wob)); pts.push([cx + Math.cos(a) * d * sx, cy + Math.sin(a) * d * sy]); }
  return pts;
};

S({ id: 'blobs', name: 'Blobs', family: 'Organic', font: 'grotesk', about: 'Soft shapes that overlap and blend where they meet.',
  draw(c) {
    const { r, p } = c; let out = '';
    const spots = [[-0.42, -0.12, 0.72], [0.4, -0.3, 0.6], [0.18, 0.42, 0.66], [-0.2, 0.5, 0.36]];
    spots.forEach(([dx, dy, k], i) => {
      const col = c.hue(i);
      out += `<g style="mix-blend-mode:${p.dark ? 'screen' : 'multiply'}"><path d="${blob(ring(r, c.fx + dx * c.R, c.fy + dy * c.R, c.R * k, 8, 0.26))}" fill="${c.lin([[shade(col, 0.05), 0], [shade(col, -0.07), 1]], 0, 0, 1, 1)}" fill-opacity=".88"${c.an('breathe', { dur: 8 + i * 2.5, delay: i * 2, s: 1.07 })}/></g>`;
    });
    c.scrim = 0.4;
    return out;
  } });

S({ id: 'waves', name: 'Waves', family: 'Organic', font: 'sans', about: 'Layered swells rolling in from the edge of the frame.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const n = 6, top = c.ay === 0;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const base = top ? h * (0.02 + t * 0.44) : h * (0.3 + t * 0.6);
      const amp = h * r.range(0.035, 0.085), k = r.range(0.8, 1.9), ph = r.range(0, 6.28), pts = [];
      for (let s = 0; s <= 16; s++) { const x = (s / 16) * w * 1.3 - w * 0.15; pts.push([x, base + Math.sin((s / 16) * Math.PI * 2 * k + ph) * amp + Math.sin((s / 16) * Math.PI * 5.3 + ph * 2) * amp * 0.3]); }
      const col = mix(c.hue(0), c.hue(1), t);
      const d = curve(pts) + (top ? `L${f(w * 1.15)} ${-h * 0.2}L${f(-w * 0.15)} ${-h * 0.2}Z` : `L${f(w * 1.15)} ${f(h * 1.2)}L${f(-w * 0.15)} ${f(h * 1.2)}Z`);
      const tt = top ? 1 - t : t;
      out += `<path d="${d}" fill="${mix(p.bg, col, 0.22 + tt * 0.6)}"${c.an('drift', { dur: 7 + i * 1.6, delay: i, x: (i % 2 ? 1 : -1) * 36, y: 0 })}/>`;
    }
    c.surface = mix(p.bg, mix(c.hue(0), c.hue(1), 0.8), top ? 0.3 : 0.74); c.scrim = 0;
    if (c.ay === 0.5) c.scrim = 0.7;
    return top ? `<g transform="translate(0 ${f(h)}) scale(1 -1)">${out.replace(/class="ka-drift"/g, 'class="ka-drift"')}</g>` : out;
  } });

S({ id: 'terrain', name: 'Terrain', family: 'Organic', font: 'serif', about: 'Ranges of hills fading into the haze behind them.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const sunR = c.R * 0.3;
    out += `<circle cx="${f(c.fx)}" cy="${f(h * 0.3)}" r="${f(sunR)}" fill="${c.hue(1)}"${c.an('pulse', { dur: 6, o: 0.75 })}/>`;
    const n = 5;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), base = h * (0.42 + t * 0.4), pts = [];
      const rough = h * (0.16 - t * 0.07);
      for (let s = 0; s <= 30; s++) {
        const x = (s / 30) * w;
        const v = c.noise(s * (0.22 + t * 0.12) + i * 13, i * 3.1) * 0.7 + c.noise(s * 0.8 + i * 5, i) * 0.3;
        pts.push([x, base - v * rough]);
      }
      out += `<path d="M${pts.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}L${w} ${h}L0 ${h}Z" fill="${mix(mix(p.bg, c.hue(0), 0.22), mix(c.hue(0), p.ink, p.dark ? 0 : 0.35), t)}"/>`;
    }
    c.surface = mix(c.hue(0), p.ink, p.dark ? 0 : 0.35);
    if (c.ay !== 1) { c.surface = p.bg; c.scrim = 0.6; }
    return out;
  } });

S({ id: 'bubbles', name: 'Bubbles', family: 'Organic', font: 'sans', about: 'Circles packed together without ever touching.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const placed = [];
    for (let i = 0; i < 520 && placed.length < 64; i++) {
      const x = c.fx + r.gauss() * c.R * 1.25, y = c.fy + r.gauss() * c.R * 0.95;
      let rad = u * r.range(1.4, 13) * (1 - Math.min(0.75, placed.length / 70));
      for (const q of placed) rad = Math.min(rad, Math.hypot(q[0] - x, q[1] - y) - q[2] - u * 0.7);
      if (rad < u * 1 || c.clear(x, y, rad + u * 2, 1) < 0.5) continue;
      placed.push([x, y, rad]);
    }
    placed.forEach(([x, y, rad], i) => {
      const k = i % 5, col = c.hue(i);
      const an = c.an('breathe', { dur: 4 + (i % 6), delay: i * 0.4, s: 1.08 });
      if (k === 0 || k === 3) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${col}"${an}/>`;
      else if (k === 1) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad - u * 0.3)}" fill="none" stroke="${col}" stroke-width="${f(u * 0.6)}"${an}/>`;
      else if (k === 2) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${rgba(col, 0.28)}"${an}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(rad * 0.42)}" fill="${col}"/>`;
      else out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${c.rad([[shade(col, 0.12), 0], [shade(col, -0.1), 1]], 0.35, 0.3, 0.8)}"${an}/>`;
    });
    return out;
  } });

S({ id: 'inkblot', name: 'Inkblot', family: 'Organic', font: 'serif', layout: 'bottom-center', about: 'A mirrored blot that looks like something different to everyone.',
  draw(c) {
    const { r, p, u } = c; let half = '';
    const cx = c.fx, cy = c.fy, R = c.R;
    const n = r.int(4, 6);
    for (let i = 0; i < n; i++) {
      const x = cx + R * r.range(0.02, 0.85), y = cy + R * r.range(-0.72, 0.72), rad = R * r.range(0.16, 0.44);
      half += `<path d="${blob(ring(r, x, y, rad, 7, 0.34, 1.15, 1))}"/>`;
    }
    half += `<path d="${blob(ring(r, cx + R * 0.1, cy, R * 0.42, 8, 0.3, 0.8, 1.5))}"/>`;
    let spl = '';
    for (let i = 0; i < 12; i++) { const x = cx + R * r.range(0.3, 1.25), y = cy + R * r.range(-0.95, 0.95); spl += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(u * r.range(0.3, 1.3))}"/>`; }
    const g = `<g fill="${c.lin([[c.hue(0), 0], [c.hue(1), 1]], 0, 0, 0, 1)}">${half}${spl}</g>`;
    c.scrim = 0.3;
    return `<g${c.an('breathe', { dur: 9, s: 1.03 })}>${g}<g transform="translate(${f(cx * 2)} 0) scale(-1 1)">${g}</g></g>`;
  } });

S({ id: 'fronds', name: 'Fronds', family: 'Organic', font: 'italic', about: 'Stems and leaves growing in from the corner.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const ox = c.ax === 1 ? -w * 0.02 : w * 1.02, oy = c.ay === 0 ? h * 1.05 : -h * 0.05, dirx = c.ax === 1 ? 1 : -1, diry = c.ay === 0 ? -1 : 1;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (0.12 + (i / (n - 1)) * 1.25) * (Math.PI / 2), len = c.R * r.range(1.3, 2.3), bend = r.range(-0.5, 0.5);
      const col = c.hue(i), pts = [];
      const steps = 14; let leaves = '';
      for (let s = 0; s <= steps; s++) {
        const t = s / steps, aa = a + bend * t * t;
        const x = ox + dirx * Math.cos(aa) * len * t, y = oy + diry * Math.sin(aa) * len * t;
        pts.push([x, y]);
        if (s > 2 && s < steps) {
          const size = c.R * 0.2 * Math.sin(t * Math.PI) + u, deg = (Math.atan2(diry * Math.sin(aa), dirx * Math.cos(aa)) * 180) / Math.PI;
          for (const side of [-1, 1]) leaves += `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(deg + side * 52)})" d="M0 0C${f(size * 0.35)} ${f(-size * 0.3)} ${f(size * 0.8)} ${f(-size * 0.22)} ${f(size)} 0C${f(size * 0.8)} ${f(size * 0.22)} ${f(size * 0.35)} ${f(size * 0.3)} 0 0Z"/>`;
        }
      }
      out += `<g fill="${col}" fill-opacity="${i % 2 ? 0.92 : 0.7}"${c.an('drift', { dur: 6 + i, delay: i * 0.8, x: 6, y: 8 })}>${leaves}<path d="${curve(pts)}" fill="none" stroke="${col}" stroke-width="${f(Math.max(1, u * 0.3))}" stroke-linecap="round"/></g>`;
    }
    c.scrim = 0.5;
    return out;
  } });

S({ id: 'strata', name: 'Strata', family: 'Organic', font: 'grotesk', about: 'Bands of rock laid down one layer at a time.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const n = 9; let y = -h * 0.05;
    for (let i = 0; i < n; i++) {
      const th = (h * 1.15) / n * r.range(0.7, 1.4), pts = [];
      for (let s = 0; s <= 12; s++) pts.push([(s / 12) * w * 1.1 - w * 0.05, y + (c.noise(s * 0.5 + i * 7, i * 2.3) - 0.5) * h * 0.11 + ((s / 12) - 0.5) * h * 0.16]);
      const col = i % 3 === 0 ? c.hue(i / 3) : mix(p.bg, c.hue(i), 0.18 + (i % 3) * 0.2);
      out += `<path d="${curve(pts)}L${f(w * 1.1)} ${f(h * 1.3)}L${f(-w * 0.1)} ${f(h * 1.3)}Z" fill="${col}"/>`;
      y += th;
    }
    c.surface = mix(p.bg, c.hue(0), 0.2); c.scrim = 0.9;
    return out;
  } });
