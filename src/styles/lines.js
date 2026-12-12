import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, rgba, shade } from '../color.js';

S({ id: 'ridges', name: 'Ridges', family: 'Lines', font: 'sans', prefers: 'dark', about: 'Stacked signal lines that swell into a mountain range.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const n = c.ar >= 2.6 ? 14 : 26;
    const x0 = c.fx - c.R * 1.5, x1 = c.fx + c.R * 1.5, y0 = c.fy - c.R * 0.75, y1 = c.fy + c.R * 0.95;
    for (let j = 0; j < n; j++) {
      const y = y0 + ((y1 - y0) * j) / (n - 1);
      const pts = [];
      for (let i = 0; i <= 44; i++) {
        const t = i / 44, x = x0 + (x1 - x0) * t;
        const env = Math.exp(-Math.pow((t - 0.5) / 0.2, 2));
        const v = c.noise(i * 0.42, j * 0.9) * 0.75 + c.noise(i * 1.3 + 9, j * 2.1) * 0.25;
        pts.push([x, y - env * v * c.R * 0.62 - c.noise(i * 0.8, j) * u * 0.5]);
      }
      const d = curve(pts);
      out += `<path d="${d}L${f(x1)} ${f(y + c.R)}L${f(x0)} ${f(y + c.R)}Z" fill="${p.bg}"/><path d="${d}" fill="none" stroke="${mix(c.hue(0), c.hue(1), j / n)}" stroke-width="${f(Math.max(1, u * 0.26))}" stroke-linecap="round"${c.an('pulse', { dur: 4, delay: j * 0.18, o: 0.45 })}/>`;
    }
    c.scrim = 0.5;
    return out;
  } });

S({ id: 'contour', name: 'Contour', family: 'Lines', font: 'serif', about: 'Map lines tracing the hills of an imagined place.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const peaks = [[c.fx - c.R * 0.3, c.fy + c.R * 0.1, 1], [c.fx + c.R * 0.55, c.fy - c.R * 0.35, 0.62]];
    peaks.forEach(([px, py, k], pi) => {
      const rings = Math.round(11 * k) + 3, ph = r.range(0, 6);
      for (let i = 1; i <= rings; i++) {
        const base = (c.R * 1.25 * k * i) / rings, pts = [];
        for (let a = 0; a < 22; a++) {
          const t = (a / 22) * Math.PI * 2;
          const wob = 1 + (c.noise(Math.cos(t) * 1.3 + pi * 7 + 5, Math.sin(t) * 1.3 + i * 0.16 + ph) - 0.5) * 0.62;
          pts.push([px + Math.cos(t) * base * wob * 1.12, py + Math.sin(t) * base * wob * 0.86]);
        }
        out += `<path d="${blob(pts)}" fill="${i === 1 ? rgba(c.hue(pi), 0.25) : 'none'}" stroke="${mix(c.hue(pi), p.bg, i % 4 === 0 ? 0 : 0.35)}" stroke-width="${f(Math.max(0.8, u * (i % 4 === 0 ? 0.3 : 0.16)))}"/>`;
      }
    });
    c.scrim = 0.72;
    return out;
  } });

S({ id: 'flow', name: 'Flow', family: 'Lines', font: 'italic', about: 'Hundreds of strokes following one invisible current.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = ['', '', ''];
    const n = c.ar >= 2.6 ? 150 : 230, step = u * 2.4, sc = 1 / (u * 46);
    for (let i = 0; i < n; i++) {
      let x = r.range(-0.05, 1.05) * w, y = r.range(-0.05, 1.05) * h;
      let d = `M${f(x)} ${f(y)}`, len = r.int(8, 22), ok = 0;
      for (let k = 0; k < len; k++) {
        const a = c.noise(x * sc + 11, y * sc + 3) * Math.PI * 3.2;
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        if (c.clear(x, y, u * 2, 1) < 0.5) break;
        d += `L${f(x)} ${f(y)}`; ok++;
      }
      if (ok > 3) out[i % 3] += d;
    }
    c.scrim = 0.3;
    return out.map((d, i) => `<path d="${d}" fill="none" stroke="${c.hue(i)}" stroke-width="${f(Math.max(1, u * (0.22 + i * 0.12)))}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${0.9 - i * 0.15}"${c.an('dash', { dur: 30 + i * 8, d: -400 })}${c.animate ? ` stroke-dasharray="${f(u * 30)} ${f(u * 10)}"` : ''}/>`).join('');
  } });

S({ id: 'rays', name: 'Rays', family: 'Lines', font: 'poster', about: 'A sunburst fanning out from behind the horizon.',
  draw(c) {
    const { w, h, r, p } = c;
    const n = 28, L = Math.hypot(w, h) * 1.2;
    let g = '';
    for (let i = 0; i < n; i += 2) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      g += `<path d="M${f(c.fx)} ${f(c.fy)}L${f(c.fx + Math.cos(a0) * L)} ${f(c.fy + Math.sin(a0) * L)}L${f(c.fx + Math.cos(a1) * L)} ${f(c.fy + Math.sin(a1) * L)}Z"/>`;
    }
    let out = `<g fill="${mix(c.hue(0), p.bg, 0.72)}"${c.animate ? ` class="ka-spin" style="animation-duration:120s;transform-box:view-box;transform-origin:${f(c.fx)}px ${f(c.fy)}px"` : ''}>${g}</g>`;
    out += `<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(c.R * 0.42)}" fill="${c.hue(0)}"/><circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(c.R * 0.56)}" fill="none" stroke="${c.hue(1)}" stroke-width="${f(c.u * 0.6)}"/>`;
    c.scrim = 0.8;
    return out;
  } });

S({ id: 'horizon', name: 'Horizon', family: 'Lines', font: 'poster', prefers: 'dark', about: 'A glowing grid running out to a far vanishing point.',
  draw(c) {
    const { w, h, r, p, u } = c;
    const hy = h * (c.ay === 0 ? 0.62 : 0.5), vx = c.fx;
    const a = c.hue(0), b = c.hue(1);
    let out = `<rect width="${w}" height="${f(hy)}" fill="${c.lin([[p.bg, 0], [mix(p.bg, b, 0.35), 1]])}"/>`;
    const R = Math.min(c.R * 0.8, hy * 0.72);
    const mid = c.id(); let slits = '';
    for (let i = 0; i < 6; i++) slits += `<rect x="${f(vx - R)}" y="${f(hy - R * (0.62 - i * 0.11))}" width="${f(R * 2)}" height="${f(R * (0.02 + i * 0.014))}" fill="#000"/>`;
    c.def(`<mask id="${mid}"><rect x="${f(vx - R)}" y="${f(hy - R * 2)}" width="${f(R * 2)}" height="${f(R * 2)}" fill="#fff"/>${slits}</mask>`);
    out += `<circle cx="${f(vx)}" cy="${f(hy - R * 0.38)}" r="${f(R)}" fill="${c.lin([c.hue(2), a])}" mask="url(#${mid})"/>`;
    out += `<rect y="${f(hy)}" width="${w}" height="${f(h - hy)}" fill="${c.lin([[mix(p.bg, a, 0.3), 0], [p.bg, 0.7]])}"/>`;
    let d = '';
    for (let i = -18; i <= 18; i++) {
      // Each floor line stops at the edge of the frame instead of running past it.
      const xa = vx + i * u * 1.2; let xb = vx + i * w * 0.16, yb = h;
      if (xa < 0 || xa > w) continue;
      if (xb < 0) { yb = hy + ((h - hy) * (0 - xa)) / (xb - xa); xb = 0; } else if (xb > w) { yb = hy + ((h - hy) * (w - xa)) / (xb - xa); xb = w; }
      d += `M${f(xa)} ${f(hy)}L${f(xb)} ${f(yb)}`;
    }
    for (let i = 0; i < 12; i++) { const y = hy + (h - hy) * Math.pow(i / 12, 2.1); d += `M0 ${f(y)}L${w} ${f(y)}`; }
    out += `<path d="${d}" fill="none" stroke="${a}" stroke-width="${f(Math.max(0.8, u * 0.2))}" stroke-opacity=".85"/>`;
    out += `<rect y="${f(hy - u * 0.2)}" width="${w}" height="${f(u * 0.5)}" fill="${shade(a, 0.1)}"/>`;
    c.scrim = 0.78;
    return out;
  } });

S({ id: 'hatch', name: 'Hatch', family: 'Lines', font: 'mono', about: 'Shapes shaded with pen strokes of different weights.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const pat = (gap, sw, col, ang) => { const id = c.id(); c.def(`<pattern id="${id}" width="${f(gap)}" height="${f(gap)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><rect width="${f(sw)}" height="${f(gap)}" fill="${col}"/></pattern>`); return `url(#${id})`; };
    const R = c.R;
    const shapes = [
      `<circle cx="${f(c.fx - R * 0.35)}" cy="${f(c.fy - R * 0.2)}" r="${f(R * 0.62)}" fill="${pat(u * 1.5, u * 0.5, c.hue(0), 45)}"/>`,
      `<rect x="${f(c.fx - R * 0.1)}" y="${f(c.fy - R * 0.05)}" width="${f(R * 1.05)}" height="${f(R * 0.9)}" fill="${pat(u * 2.2, u * 0.34, c.hue(1), -45)}"/>`,
      `<path d="M${f(c.fx + R * 0.2)} ${f(c.fy - R * 0.95)}L${f(c.fx + R * 1.1)} ${f(c.fy - R * 0.1)}L${f(c.fx + R * 0.05)} ${f(c.fy + R * 0.1)}Z" fill="${pat(u * 1.1, u * 0.2, p.ink, 0)}"/>`,
      `<circle cx="${f(c.fx + R * 0.55)}" cy="${f(c.fy + R * 0.55)}" r="${f(R * 0.3)}" fill="${c.hue(2)}"/>`,
    ];
    out = r.shuffle(shapes).join('');
    c.scrim = 0.5;
    return out;
  } });

S({ id: 'circuit', name: 'Circuit', family: 'Lines', font: 'mono', about: 'Traces that run, turn and end in solder points.',
  draw(c) {
    const { w, h, r, p, u } = c; let d = ['', ''], dots = '';
    const g = Math.max(u * 4.2, h / 16), n = c.ar >= 2.6 ? 26 : 44;
    for (let i = 0; i < n; i++) {
      let x = Math.round((c.fx + r.gauss() * c.R * 1.8) / g) * g, y = Math.round((c.fy + r.gauss() * c.R * 1.3) / g) * g;
      if (c.clear(x, y, u * 4, 1) < 0.5) continue;
      let path = `M${f(x)} ${f(y)}`, dir = r.int(0, 3), ok = true;
      const sx = x, sy = y;
      for (let k = 0; k < r.int(2, 5); k++) {
        const len = r.int(1, 5) * g, dx = [1, 0, -1, 0][dir], dy = [0, 1, 0, -1][dir];
        const nx = x + dx * len, ny = y + dy * len;
        if (c.clear(nx, ny, u * 4, 1) < 0.5) break;
        x = nx; y = ny; path += `L${f(x)} ${f(y)}`;
        dir = (dir + (r.bool() ? 1 : 3)) % 4;
      }
      const k = i % 5 === 0 ? 1 : 0;
      d[k] += path;
      dots += `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(u * 0.75)}" fill="${p.bg}" stroke="${k ? c.hue(1) : c.hue(0)}" stroke-width="${f(u * 0.3)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(u * 0.55)}" fill="${k ? c.hue(1) : c.hue(0)}"${c.an('pulse', { dur: r.range(2, 5), delay: r.range(0, 4), o: 0.2 })}/>`;
    }
    c.scrim = 0.35;
    return `<path d="${d[0]}" fill="none" stroke="${mix(c.hue(0), p.bg, 0.35)}" stroke-width="${f(Math.max(1, u * 0.3))}" stroke-linejoin="round"/><path d="${d[1]}" fill="none" stroke="${c.hue(1)}" stroke-width="${f(Math.max(1, u * 0.3))}" stroke-linejoin="round"/>${dots}`;
  } });

S({ id: 'spiro', name: 'Spiro', family: 'Lines', font: 'serif', about: 'One unbroken line looping into a rosette.',
  draw(c) {
    const { r, p, u } = c;
    const R = c.R * 1.02, k = r.pick([5, 7, 8, 9, 11, 13]) / r.pick([2, 3, 4]), l = r.range(0.45, 0.85);
    const turns = 12, pts = 900; let d = '';
    for (let i = 0; i <= pts; i++) {
      const t = (i / pts) * Math.PI * 2 * turns;
      const x = c.fx + R * ((1 - 1 / k) * Math.cos(t) + (l / k) * Math.cos((k - 1) * t)) / (1 - 1 / k + l / k);
      const y = c.fy + R * ((1 - 1 / k) * Math.sin(t) - (l / k) * Math.sin((k - 1) * t)) / (1 - 1 / k + l / k);
      d += (i ? 'L' : 'M') + f(x) + ' ' + f(y);
    }
    c.scrim = 0.55;
    return `<g${c.an('spin', { dur: 160 })}><path d="${d}" fill="none" stroke="${c.lin([c.hue(0), c.hue(1), c.hue(2)], 0, 0, 1, 1)}" stroke-width="${f(Math.max(0.7, u * 0.16))}" stroke-linejoin="round"/></g>`;
  } });

S({ id: 'strings', name: 'Strings', family: 'Lines', font: 'sans', about: 'Straight threads pulled tight until they draw a curve.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const R = c.R * 1.15, n = 34;
    const fans = [[-1, -1, 1, -1, 1, 1], [1, 1, -1, 1, -1, -1], [-1, 1, -1, -1, 1, -1]];
    fans.forEach(([ax, ay, bx, by, cx, cy], k) => {
      let d = '';
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x1 = c.fx + (ax + (bx - ax) * t) * R, y1 = c.fy + (ay + (by - ay) * t) * R * 0.86;
        const x2 = c.fx + (bx + (cx - bx) * t) * R, y2 = c.fy + (by + (cy - by) * t) * R * 0.86;
        d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
      }
      out += `<path d="${d}" fill="none" stroke="${c.hue(k)}" stroke-width="${f(Math.max(0.7, u * 0.15))}" stroke-opacity="${k === 2 ? 0.55 : 0.9}"/>`;
    });
    c.scrim = 0.55;
    return out;
  } });

S({ id: 'sound', name: 'Voiceprint', family: 'Lines', font: 'grotesk', about: 'The letters of the name, played back as a waveform.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const codes = [...(c.name || 'keyart')].map((ch) => ch.codePointAt(0));
    const n = c.ar >= 2.6 ? 46 : c.ar >= 1.2 ? 54 : 30;
    const x0 = c.ar >= 1.2 ? (c.ax === 1 ? w * 0.04 : w * 0.38) : w * 0.08, x1 = c.ar >= 1.2 ? (c.ax === 1 ? w * 0.62 : w * 0.96) : w * 0.92;
    const bw = (x1 - x0) / n, cy = c.ar >= 1.2 ? h * 0.5 : c.fy;
    for (let i = 0; i < n; i++) {
      const code = codes[i % codes.length], t = i / (n - 1);
      const env = 0.25 + 0.75 * Math.sin(t * Math.PI);
      const v = (((code * 37 + i * 11) % 23) / 23) * 0.75 + 0.25;
      const bh = Math.max(bw * 0.56, v * env * (c.ar >= 1.2 ? h * 0.74 : c.R * 1.5));
      const x = x0 + i * bw;
      const k = c.clear(x + bw / 2, cy - bh / 2, u, 1) * c.clear(x + bw / 2, cy + bh / 2, u, 1);
      if (k < 0.5) continue;
      out += `<rect x="${f(x + bw * 0.22)}" y="${f(cy - bh / 2)}" width="${f(bw * 0.56)}" height="${f(bh)}" rx="${f(bw * 0.28)}" fill="${mix(c.hue(0), c.hue(1), t)}"${c.animate ? ` class="ka-breathe" style="animation-duration:${f(1.2 + (code % 7) * 0.22)}s;animation-delay:-${f(i * 0.07)}s;--s:.72"` : ''}/>`;
    }
    return out;
  } });

S({ id: 'weave', name: 'Weave', family: 'Lines', font: 'sans', about: 'Bands passing over and under each other like cloth.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const s = Math.max(h / (c.ar >= 2.6 ? 4 : 8), w / 18), cols = Math.ceil(w / s) + 1, rows = Math.ceil(h / s) + 1;
    const a = c.hue(0), b = c.hue(1), t = s * 0.62;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * s, y = j * s, cx = x + s / 2, cy = y + s / 2;
      const fade = Math.hypot(cx - c.fx, cy - c.fy) / (c.R * 1.9);
      if (c.clear(cx, cy, s * 0.7, 1) < 0.5 || fade > 1) continue;
      const over = (i + j) % 2 === 0, op = f(Math.min(1, 1.25 - fade), 2);
      const hbar = `<rect x="${f(x)}" y="${f(cy - t / 2)}" width="${f(s + 0.5)}" height="${f(t)}" fill="${over ? a : shade(a, -0.08)}" fill-opacity="${op}"/>`;
      const vbar = `<rect x="${f(cx - t / 2)}" y="${f(y)}" width="${f(t)}" height="${f(s + 0.5)}" fill="${over ? shade(b, -0.08) : b}" fill-opacity="${op}"/>`;
      out += over ? vbar + hbar : hbar + vbar;
    }
    c.scrim = 0.3;
    return out;
  } });
