import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, rgba, shade } from '../color.js';

S({ id: 'aurora', name: 'Aurora', family: 'Gradient', font: 'sans', about: 'Soft clouds of colour drifting over a calm ground.',
  draw(c) {
    const { w, h, r } = c; let out = '';
    const n = 6;
    for (let i = 0; i < n; i++) {
      const col = c.hue(i);
      const x = c.fx + r.gauss() * w * 0.3, y = c.fy + r.gauss() * h * 0.42;
      const rx = r.range(0.22, 0.42) * Math.max(w, h * 1.2), ry = rx * r.range(0.55, 0.95);
      const g = c.rad([[col, 0, c.p.dark ? 0.85 : 0.9], [col, 0.45, 0.4], [col, 1, 0]]);
      out += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${g}" transform="rotate(${f(r.range(-30, 30))} ${f(x)} ${f(y)})"${c.an('drift', { dur: r.range(10, 20), delay: r.range(0, 10), x: r.range(-60, 60), y: r.range(-40, 40) })}/>`;
    }
    c.scrim = 0.5;
    return out;
  } });

S({ id: 'mesh', name: 'Mesh', family: 'Gradient', font: 'grotesk', about: 'A full-bleed blend of every colour in the palette.',
  draw(c) {
    const { w, h, r, p } = c;
    const base = mix(c.hue(0), p.bg, 0.25);
    let out = `<rect width="${w}" height="${h}" fill="${c.lin([mix(c.hue(0), p.bg, 0.15), mix(c.hue(1), p.bg, 0.2)], 0, 0, 1, 1)}"/>`;
    const pts = [[0.1, 0.1], [0.9, 0.15], [0.85, 0.9], [0.15, 0.85], [0.5, 0.5], [0.55, 0.05]];
    pts.forEach(([px, py], i) => {
      const col = c.hue(i + 1);
      const x = (px + r.range(-0.12, 0.12)) * w, y = (py + r.range(-0.12, 0.12)) * h;
      const rr = r.range(0.45, 0.75) * Math.max(w, h);
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${c.rad([[col, 0, 0.95], [col, 0.5, 0.45], [col, 1, 0]])}"${c.an('drift', { dur: r.range(12, 22), delay: r.range(0, 12), x: r.range(-80, 80), y: r.range(-60, 60) })}/>`;
    });
    c.surface = base; c.scrim = 0.55;
    return out;
  } });

S({ id: 'dusk', name: 'Dusk', family: 'Gradient', font: 'serif', about: 'A low sun sinking behind bands of evening haze.',
  draw(c) {
    const { w, h, p } = c;
    const a = c.hue(0), b = c.hue(1);
    const sky = c.lin([[mix(p.bg, b, 0.42), 0], [mix(p.bg, a, 0.5), 0.6], [mix(p.bg, a, 0.16), 1]]);
    let out = `<rect width="${w}" height="${h}" fill="${sky}"/>`;
    const R = c.R * 0.66, sy = c.fy;
    out += `<circle cx="${f(c.fx)}" cy="${f(sy)}" r="${f(R * 2.4)}" fill="${c.rad([[a, 0, 0.55], [a, 1, 0]])}"${c.an('pulse', { dur: 7, o: 0.6 })}/>`;
    const mid = c.id();
    let slits = '';
    for (let i = 0; i < 5; i++) slits += `<rect x="${f(c.fx - R)}" y="${f(sy + R * (0.12 + i * 0.19))}" width="${f(R * 2)}" height="${f(R * (0.035 + i * 0.022))}" fill="#000"/>`;
    c.def(`<mask id="${mid}"><rect x="${f(c.fx - R)}" y="${f(sy - R)}" width="${f(R * 2)}" height="${f(R * 2)}" fill="#fff"/>${slits}</mask>`);
    out += `<circle cx="${f(c.fx)}" cy="${f(sy)}" r="${f(R)}" fill="${c.lin([shade(mix(a, '#ffffff', 0.35), 0.04), a, mix(a, b, 0.6)])}" mask="url(#${mid})"/>`;
    c.surface = mix(p.bg, a, 0.3); c.scrim = 0.3;
    return out;
  } });

S({ id: 'halo', name: 'Halo', family: 'Gradient', font: 'sans', layout: 'center', about: 'Rings of light that fade out from one point.',
  draw(c) {
    const { r, p } = c; let out = '';
    const n = 7, R = c.R * 2.2;
    for (let i = n; i >= 1; i--) {
      const rr = (R * i) / n;
      const col = mix(c.hue(i), c.hue(i + 1), 0.5);
      out += `<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(rr)}" fill="${col}" fill-opacity="${f(0.07 + (n - i) * 0.035, 3)}"${c.an('breathe', { dur: 6 + i, delay: i * 0.6, s: 1.04 })}/>`;
    }
    out += `<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(R * 0.5)}" fill="${c.rad([[c.hue(0), 0, 0.55], [c.hue(0), 1, 0]])}"/>`;
    c.scrim = c.ax === 0.5 ? 0.6 : 0.2;
    return out;
  } });

S({ id: 'beam', name: 'Beam', family: 'Gradient', font: 'grotesk', prefers: 'dark', about: 'Shafts of light cutting across a dark stage.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const ox = c.fx + c.R * 0.5 * (c.ax === 1 ? -1 : 1), oy = -h * 0.1;
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI / 2) + (c.ax === 1 ? -1 : 1) * (0.1 + i * 0.17 + r.range(-0.04, 0.04));
      const spread = r.range(0.04, 0.11), len = Math.hypot(w, h) * 1.3;
      const x1 = ox + Math.cos(a - spread) * len, y1 = oy + Math.sin(a - spread) * len;
      const x2 = ox + Math.cos(a + spread) * len, y2 = oy + Math.sin(a + spread) * len;
      const col = c.hue(i);
      const g = c.lin([[col, 0, 0.75], [col, 0.6, 0.12], [col, 1, 0]], ox, oy, ox + Math.cos(a) * len * 0.8, oy + Math.sin(a) * len * 0.8, true);
      out += `<path d="M${f(ox)} ${f(oy)}L${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}Z" fill="${g}"${c.an('pulse', { dur: r.range(5, 9), delay: i * 1.3, o: 0.45 })}/>`;
    }
    c.scrim = 0.4;
    return out;
  } });

S({ id: 'silk', name: 'Silk', family: 'Gradient', font: 'italic', about: 'Ribbons of colour that fold across the frame.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const n = 6;
    const base = c.fy - c.R * 0.9;
    for (let i = 0; i < n; i++) {
      const y0 = base + (i * c.R * 2.1) / n, amp = c.R * r.range(0.22, 0.5), ph = r.range(0, 6.28), th = c.R * r.range(0.3, 0.55);
      const k = r.range(0.7, 1.3);
      const top = [], bot = [];
      for (let s = 0; s <= 12; s++) {
        const x = (s / 12) * w * 1.2 - w * 0.1;
        const t = (s / 12) * Math.PI * 2 * k + ph;
        const y = y0 + Math.sin(t) * amp + (x / w - 0.5) * c.R * 0.5 * (i % 2 ? 1 : -1);
        top.push([x, y]); bot.unshift([x, y + th * (0.6 + 0.4 * Math.sin(t * 0.7 + i))]);
      }
      const d = curve(top) + 'L' + curve(bot).slice(1) + 'Z';
      const a = c.hue(i), b = c.hue(i + 1);
      out += `<path d="${d}" fill="${c.lin([[a, 0, 0.9], [mix(a, b, 0.5), 0.5, 0.75], [b, 1, 0.35]], 0, 0, 1, 0)}"${c.an('drift', { dur: r.range(9, 16), delay: i * 1.7, x: r.range(-40, 40), y: r.range(-24, 24) })}/>`;
    }
    c.scrim = 0.92;
    return out;
  } });

S({ id: 'orb', name: 'Orb', family: 'Gradient', font: 'sans', about: 'One glossy sphere, lit from above, and a small moon.',
  draw(c) {
    const { r, p } = c;
    const R = c.R * 0.86, x = c.fx, y = c.fy;
    const a = c.hue(0), b = c.hue(1);
    let out = `<ellipse cx="${f(x)}" cy="${f(y + R * 1.08)}" rx="${f(R * 0.9)}" ry="${f(R * 0.13)}" fill="${c.rad([[p.dark ? '#000000' : p.ink, 0, p.dark ? 0.55 : 0.2], [p.ink, 1, 0]])}"/>`;
    out += `<g${c.an('drift', { dur: 7, x: 0, y: -c.u * 2.4 })}><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c.rad([[shade(a, 0.16), 0], [a, 0.42], [mix(b, p.bg, 0.25), 0.82], [shade(b, -0.22), 1]], 0.34, 0.28, 0.82)}"/>`;
    out += `<ellipse cx="${f(x - R * 0.3)}" cy="${f(y - R * 0.46)}" rx="${f(R * 0.34)}" ry="${f(R * 0.18)}" fill="#ffffff" fill-opacity=".22" transform="rotate(-28 ${f(x - R * 0.3)} ${f(y - R * 0.46)})"/></g>`;
    const ang = r.range(-0.6, 0.2), mr = R * 0.2, mx = x + Math.cos(ang) * R * 1.45, my = y + Math.sin(ang) * R * 1.45;
    out += `<circle cx="${f(mx)}" cy="${f(my)}" r="${f(mr)}" fill="${c.rad([[shade(c.hue(2), 0.1), 0], [c.hue(2), 0.5], [shade(c.hue(2), -0.25), 1]], 0.34, 0.28, 0.82)}" fill-opacity="${f(c.clear(mx, my), 2)}"${c.an('drift', { dur: 9, delay: 2, x: 0, y: c.u * 3 })}/>`;
    return out;
  } });

S({ id: 'fold', name: 'Fold', family: 'Gradient', font: 'grotesk', about: 'A poster creased into panels, each catching the light.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const n = Math.max(5, Math.round((w / h) * 5));
    const pw = w / n;
    for (let i = 0; i < n; i++) {
      const a = mix(c.hue(Math.floor(i / 2)), p.bg, 0.12), b = mix(c.hue(Math.floor(i / 2) + 1), p.bg, 0.3);
      const g = i % 2 ? c.lin([[shade(a, -0.1), 0], [shade(b, -0.02), 1]], 0, 0, 1, 0) : c.lin([[shade(a, 0.05), 0], [shade(b, -0.12), 1]], 1, 0, 0, 0.6);
      out += `<rect x="${f(i * pw - 0.5)}" y="0" width="${f(pw + 1)}" height="${h}" fill="${g}"/>`;
    }
    c.surface = mix(c.hue(0), p.bg, 0.3); c.scrim = 0.85;
    return out;
  } });

S({ id: 'spotlight', name: 'Spotlight', family: 'Gradient', font: 'serif', layout: 'center', prefers: 'dark', about: 'A single pool of light for a title that stands alone.',
  draw(c) {
    const { w, h, p } = c;
    const cx = c.tb.w > 1 ? c.tb.x + c.tb.w / 2 : w / 2, cy = c.tb.w > 1 ? c.tb.y + c.tb.h / 2 : h / 2;
    let out = `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(Math.max(w, h) * 0.62)}" ry="${f(Math.max(w, h) * 0.5)}" fill="${c.rad([[mix(c.hue(0), p.bg, 0.45), 0, 0.9], [mix(c.hue(1), p.bg, 0.7), 0.5, 0.5], [p.bg, 1, 0]])}"${c.an('pulse', { dur: 8, o: 0.7 })}/>`;
    out += `<path d="M${f(cx - w * 0.07)} ${f(-h * 0.05)}L${f(cx + w * 0.07)} ${f(-h * 0.05)}L${f(cx + w * 0.42)} ${f(h * 1.05)}L${f(cx - w * 0.42)} ${f(h * 1.05)}Z" fill="${c.lin([[p.ink, 0, 0.13], [p.ink, 1, 0]])}"/>`;
    return out;
  } });

S({ id: 'glass', name: 'Glass', family: 'Gradient', font: 'sans', layout: 'center', about: 'A frosted pane resting over bright colour.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    for (let i = 0; i < 5; i++) {
      const col = c.hue(i), x = r.range(0.1, 0.9) * w, y = r.range(0.1, 0.9) * h, rr = r.range(0.2, 0.36) * Math.max(w, h);
      out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${c.rad([[col, 0, 0.95], [col, 0.55, 0.5], [col, 1, 0]])}"${c.an('drift', { dur: r.range(10, 18), delay: i * 2, x: r.range(-70, 70), y: r.range(-50, 50) })}/>`;
    }
    const pad = u * 7;
    const has = c.tb.w > 1;
    const gx = has ? c.tb.x - pad : w * 0.2, gy = has ? c.tb.y - pad : h * 0.25, gw = has ? c.tb.w + pad * 2 : w * 0.6, gh = has ? c.tb.h + pad * 2 : h * 0.5;
    const tone = p.dark ? '#ffffff' : '#ffffff';
    out += `<rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" rx="${f(u * 3.2)}" fill="${rgba(p.bg, p.dark ? 0.55 : 0.6)}"/>`;
    out += `<rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" rx="${f(u * 3.2)}" fill="${c.lin([[tone, 0, 0.18], [tone, 1, 0.03]], 0, 0, 1, 1)}" stroke="${rgba(tone, p.dark ? 0.28 : 0.7)}" stroke-width="${f(Math.max(1, u * 0.18))}"/>`;
    c.surface = mix(p.bg, c.hue(0), 0.14);
    return out;
  } });
