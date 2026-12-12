import { registerStyle as S, f } from '../core.js';
import { mix, rgba, shade } from '../color.js';

S({ id: 'halftone', name: 'Halftone', family: 'Grid', font: 'poster', about: 'Print dots that grow and shrink to shade a shape.',
  draw(c) {
    const { w, h, p, u } = c; let a = '', b = '';
    const s = Math.max(u * 2.6, h / 30), rows = Math.ceil(h / (s * 0.866)) + 1, cols = Math.ceil(w / s) + 1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * s + (j % 2 ? s / 2 : 0), y = j * s * 0.866;
      const d = Math.hypot(x - c.fx, (y - c.fy) * 1.05) / (c.R * 1.55);
      const v = Math.max(0, 1 - d) * (0.55 + c.noise(x / (u * 18), y / (u * 18)) * 0.7) * c.clear(x, y, u * 2, u * 10);
      const rr = Math.min(0.56, v * 0.62) * s;
      if (rr < s * 0.05) continue;
      const dot = `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`;
      if (c.noise(x / (u * 30) + 40, y / (u * 30)) > 0.52) b += dot; else a += dot;
    }
    return `<path d="${a}" fill="${c.hue(0)}"/><path d="${b}" fill="${c.hue(1)}"${c.an('pulse', { dur: 5, o: 0.55 })}/>`;
  } });

S({ id: 'pixels', name: 'Pixels', family: 'Grid', font: 'mono', about: 'A mirrored mosaic, like an identicon grown to cover size.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const n = 9, s = (c.R * 1.7) / n, x0 = c.fx - (n * s) / 2, y0 = c.fy - (n * s) / 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < Math.ceil(n / 2); i++) {
      const k = r();
      if (k > 0.56) continue;
      const col = k < 0.3 ? c.hue(0) : k < 0.46 ? c.hue(1) : c.hue(2);
      for (const ii of i === n - 1 - i ? [i] : [i, n - 1 - i]) {
        const x = x0 + ii * s, y = y0 + j * s;
        if (c.clear(x + s / 2, y + s / 2, s * 0.6, 1) < 0.5) continue;
        out += `<rect x="${f(x + s * 0.05)}" y="${f(y + s * 0.05)}" width="${f(s * 0.9)}" height="${f(s * 0.9)}" rx="${f(s * 0.12)}" fill="${col}"${c.an('pulse', { dur: 3 + ((i * 7 + j * 3) % 5), delay: (i + j) * 0.3, o: 0.5 })}/>`;
      }
    }
    return out;
  } });

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
S({ id: 'dither', name: 'Dither', family: 'Grid', font: 'mono', prefers: 'dark', about: 'A gradient rebuilt from square pixels, the way old screens did it.',
  draw(c) {
    const { w, h, r, p, u } = c; let a = '', b = '';
    const s = Math.max(u * 1.7, h / 44), cols = Math.ceil(w / s), rows = Math.ceil(h / s);
    const ang = r.range(-0.5, 0.5);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * s + s / 2, y = j * s + s / 2;
      const d = Math.hypot(x - c.fx, y - c.fy) / (c.R * 1.9);
      let v = 1 - d + (c.noise(x / (u * 26), y / (u * 26)) - 0.5) * 0.5 + ((x - c.fx) / w) * ang;
      v *= c.clear(x, y, u * 2, u * 14);
      const t = (BAYER[(j % 4) * 4 + (i % 4)] + 0.5) / 16;
      if (v > t) { const sq = `M${f(i * s)} ${f(j * s)}h${f(s * 0.92)}v${f(s * 0.92)}h${f(-s * 0.92)}z`; if (v > t + 0.5) b += sq; else a += sq; }
    }
    return `<path d="${a}" fill="${c.hue(0)}"/><path d="${b}" fill="${c.hue(1)}"/>`;
  } });

S({ id: 'constellation', name: 'Constellation', family: 'Grid', font: 'serif', prefers: 'dark', about: 'Scattered stars joined into a figure nobody has named yet.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '', dust = '';
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rr = u * r.range(0.08, 0.26); dust += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`; }
    out += `<path d="${dust}" fill="${p.ink}" fill-opacity=".5"/>`;
    const n = r.int(7, 10), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r.range(-0.35, 0.35), d = c.R * r.range(0.35, 1.05);
      pts.push([c.fx + Math.cos(a) * d * 0.98, c.fy + Math.sin(a) * d * 0.78]);
    }
    let d = `M${pts.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}`;
    const extra = r.int(1, 3);
    for (let i = 0; i < extra; i++) { const a = pts[r.int(0, n - 1)], b = pts[r.int(0, n - 1)]; d += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; }
    out += `<path d="${d}" fill="none" stroke="${mix(c.hue(0), p.bg, 0.3)}" stroke-width="${f(Math.max(0.8, u * 0.18))}"${c.animate ? ` stroke-dasharray="${f(u * 2)} ${f(u * 1.2)}"` : ''}${c.an('dash', { dur: 40, d: -300 })}/>`;
    pts.forEach((q, i) => {
      const big = i % 3 === 0, rr = u * (big ? 1.1 : 0.6);
      out += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr * 3.2)}" fill="${c.hue(i)}" fill-opacity=".16"/><circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${big ? c.hue(1) : p.ink}"${c.an('pulse', { dur: 2.5 + (i % 4), delay: i * 0.6, o: 0.35 })}/>`;
    });
    c.scrim = 0.6;
    return out;
  } });

S({ id: 'confetti', name: 'Confetti', family: 'Grid', font: 'grotesk', about: 'A handful of small shapes thrown across the page.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const n = c.ar >= 2.6 ? 40 : 64;
    for (let i = 0; i < n; i++) {
      const x = c.fx + r.range(-1, 1) * c.R * 1.75, y = c.fy + r.range(-1, 1) * c.R * 1.2;
      if (x < -u * 4 || x > w + u * 4 || y < -u * 4 || y > h + u * 4 || c.clear(x, y, u * 5, 1) < 0.5) continue;
      const col = c.hue(r.int(0, 3)), s = u * r.range(2.4, 6.5), rot = r.int(0, 359), k = r.int(0, 4);
      const an = c.an('drift', { dur: r.range(5, 11), delay: r.range(0, 8), x: r.range(-14, 14), y: r.range(-18, 18) });
      let sh;
      if (k === 0) sh = `<circle r="${f(s * 0.5)}" fill="${col}"/>`;
      else if (k === 1) sh = `<rect x="${f(-s * 0.5)}" y="${f(-s * 0.2)}" width="${f(s)}" height="${f(s * 0.4)}" rx="${f(s * 0.2)}" fill="${col}"/>`;
      else if (k === 2) sh = `<path d="M${f(-s * 0.6)} 0q${f(s * 0.3)} ${f(-s * 0.7)} ${f(s * 0.6)} 0t${f(s * 0.6)} 0" fill="none" stroke="${col}" stroke-width="${f(s * 0.2)}" stroke-linecap="round"/>`;
      else if (k === 3) sh = `<path d="M0 ${f(-s * 0.55)}L${f(s * 0.5)} ${f(s * 0.4)}L${f(-s * 0.5)} ${f(s * 0.4)}Z" fill="${col}"/>`;
      else sh = `<circle r="${f(s * 0.42)}" fill="none" stroke="${col}" stroke-width="${f(s * 0.18)}"/>`;
      out += `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><g${an}>${sh}</g></g>`;
    }
    return out;
  } });

S({ id: 'keys', name: 'Keys', family: 'Grid', font: 'mono', about: 'A field of key caps with a few of them lit.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const s = Math.max(u * 8, h / 8), gap = s * 0.14, cols = Math.ceil(w / s) + 1, rows = Math.ceil(h / s) + 1;
    const chars = [...new Set([...(c.name || 'keyart').toUpperCase()].filter((ch) => /[A-Z0-9]/.test(ch)))];
    const ox = -((cols * s - w) / 2), oy = -((rows * s - h) / 2);
    let lit = 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = ox + i * s + (j % 2 ? s * 0.33 : 0), y = oy + j * s, cx = x + s / 2, cy = y + s / 2;
      if (c.clear(cx, cy, s * 0.62, 1) < 0.5) continue;
      const fade = Math.max(0, 1 - Math.hypot(cx - c.fx, cy - c.fy) / (c.R * 2.4));
      if (fade <= 0.04) continue;
      const on = r() < 0.3 * fade + 0.03 && chars.length;
      const face = on ? (lit % 3 === 2 ? p.ink : c.hue(lit % 3)) : mix(p.bg, p.ink, 0.1);
      out += `<g fill-opacity="${f(0.25 + fade * 0.75, 2)}"><rect x="${f(x + gap / 2)}" y="${f(y + gap / 2 + s * 0.05)}" width="${f(s - gap)}" height="${f(s - gap)}" rx="${f(s * 0.16)}" fill="${on ? shade(face, -0.18) : mix(p.bg, p.ink, 0.28)}"/><rect x="${f(x + gap / 2)}" y="${f(y + gap / 2)}" width="${f(s - gap)}" height="${f(s - gap - s * 0.05)}" rx="${f(s * 0.16)}" fill="${face}"${on ? c.an('pulse', { dur: 2.4 + (lit % 4) * 0.7, delay: lit * 0.5, o: 0.6 }) : ''}/>`;
      if (on) { const ch = chars[lit % chars.length]; out += c.line('mono', ch, cx, cy + s * 0.13, s * 0.36, { anchor: 'middle', fill: p.bg }); lit++; }
      out += '</g>';
    }
    return out;
  } });

S({ id: 'crosses', name: 'Crosses', family: 'Grid', font: 'sans', about: 'Registration marks that swell around one point of focus.',
  draw(c) {
    const { w, h, r, p, u } = c; let a = '', b = '';
    const s = Math.max(u * 5, h / 13), cols = Math.ceil(w / s) + 1, rows = Math.ceil(h / s) + 1;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * s + s / 2, y = j * s + s / 2;
      const k = Math.max(0, 1 - Math.hypot(x - c.fx, y - c.fy) / (c.R * 1.8)) * c.clear(x, y, u * 3, u * 8);
      const l = s * (0.07 + k * 0.34), t = s * (0.03 + k * 0.1);
      const d = `M${f(x - l)} ${f(y - t / 2)}h${f(l * 2)}v${f(t)}h${f(-l * 2)}zM${f(x - t / 2)} ${f(y - l)}h${f(t)}v${f(l * 2)}h${f(-t)}z`;
      if (k > 0.5 && (i + j) % 3 === 0) b += d; else a += d;
    }
    return `<path d="${a}" fill="${mix(c.hue(0), p.bg, 0.25)}"/><path d="${b}" fill="${c.hue(1)}"/>`;
  } });

S({ id: 'matrix', name: 'Cascade', family: 'Grid', font: 'mono', prefers: 'dark', about: 'Columns of the name falling like rain on a terminal.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const chars = [...(c.name || 'keyart').replace(/\s+/g, '')];
    const s = Math.max(u * 3.4, h / 22), cols = Math.ceil(w / (s * 0.9));
    for (let i = 0; i < cols; i++) {
      const x = i * s * 0.9 + s * 0.45;
      const dx = Math.abs(x - c.fx) / (c.R * 1.9);
      if (r() < 0.25 + dx * 0.5) continue;
      const len = r.int(4, 14), y0 = r.range(-0.2, 0.9) * h, off = r.int(0, chars.length - 1);
      let col = '';
      for (let k = 0; k < len; k++) {
        const y = y0 + k * s * 1.12;
        if (y < -s || y > h + s || c.clear(x, y, u * 3, 1) < 0.5) continue;
        const head = k === len - 1, o = head ? 1 : 0.15 + (k / len) * 0.6;
        col += c.line('mono', chars[(off + k) % chars.length], x, y, s * 0.92, { anchor: 'middle', fill: head ? p.ink : c.hue(i % 2), opacity: f(o, 2) });
      }
      if (col) out += `<g${c.an('pulse', { dur: r.range(2, 5), delay: r.range(0, 5), o: 0.4 })}>${col}</g>`;
    }
    c.scrim = 0.4;
    return out;
  } });
