import { registerStyle as S, f, curve } from '../core.js';
import { mix, shade, contrast, luminance } from '../color.js';

const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;
const poly = (pts) => 'M' + pts.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';

// How far art standing on the ground at x can rise before it would meet the title.
function rise(c, x, y, half = 0, pad = c.u * 5) {
  const { tb } = c;
  if (tb.w <= 1 || x + half < tb.x - pad || x - half > tb.x + tb.w + pad || y <= tb.y) return y;
  return Math.max(0, y - (tb.y + tb.h + pad));
}

// Sets the stage for a flat scene. The horizon is placed so the title rests wholly on the
// ground or wholly in the sky, and the tones deepen as layers come nearer.
function stage(c, base = 0.62) {
  const { w, h, u, p, tb } = c, a = c.hue(0);
  let hy = h * base, on = false;
  if (tb.w > 1) {
    const top = tb.y - u * 7, bot = tb.y + tb.h + u * 7;
    if (c.ay === 1 && top >= h * 0.36) { hy = Math.min(hy, top); on = true; }
    else if (c.ay !== 1 && bot <= h * 0.86) hy = Math.max(hy, bot);
    else c.scrim = 0.6;
  }
  const far = mix(p.bg, a, p.dark ? 0.34 : 0.24), near = p.dark ? shade(mix(p.bg, a, 0.05), -0.03) : mix(a, p.ink, 0.3);
  const top = p.dark ? mix(p.bg, a, 0.1) : p.bg, low = mix(p.bg, c.hue(1), p.dark ? 0.4 : 0.24);
  c.surface = on ? near : top;
  // The clearest spot in the sky for a sun or moon, leaning toward the focal side.
  const sr = Math.min(c.R * 0.26, hy * 0.24); let sx = c.fx, sy = hy * 0.5, best = -1e9;
  for (let i = 1; i < 12; i++) for (let j = 1; j < 4; j++) {
    const x = (w * i) / 12, y = hy * (0.25 + j * 0.14), s = Math.min(c.room(x, y), sr * 2.4) - Math.hypot(x - c.fx, y - hy * 0.53) * 0.12;
    if (s > best) { best = s; sx = x; sy = y; }
  }
  return {
    hy, on, sx, sy, near, far, low, sr: Math.max(0, Math.min(sr, c.room(sx, sy) * 0.8)), H: Math.min(c.R, hy * 0.8),
    tone: (t) => mix(far, near, t),
    sky: `<rect width="${w}" height="${f(hy + 1)}" fill="${c.lin([[top, 0], [low, 1]])}"/>`,
    ground: (fill = near) => `<rect y="${f(hy)}" width="${w}" height="${f(h - hy)}" fill="${fill}"/>`,
  };
}

// The lightest palette colour that still stands out from the sky, for suns, moons and lamps.
function glow(c) {
  const low = mix(c.p.bg, c.hue(1), c.p.dark ? 0.4 : 0.24), all = [c.hue(1), c.hue(2), c.hue(3)], ok = all.filter((x) => contrast(x, low) >= 1.3);
  return (ok.length ? ok : all).sort((a, b) => (ok.length ? luminance(b) - luminance(a) : contrast(b, low) - contrast(a, low)))[0];
}

// A sun or moon with a soft glow around it.
function sun(c, x, y, r, col = glow(c)) {
  if (r < c.u) return '';
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.6)}" fill="${c.rad([[col, 0, 0.32], [col, 1, 0]])}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}"${c.an('pulse', { dur: 7, o: 0.82 })}/>`;
}

// Small stars over the sky, kept off the title.
function stars(c, n, yMax) {
  let d = '';
  for (let i = 0; i < n; i++) { const x = c.r() * c.w, y = c.r() * yMax, s = c.u * c.r.range(0.12, 0.3); if (c.clear(x, y, c.u * 2, 1) > 0.5) d += dot(x, y, s); }
  return d ? `<path d="${d}" fill="${c.p.ink}" fill-opacity=".7"${c.an('pulse', { dur: 5, o: 0.4 })}/>` : '';
}

S({ id: 'skyline', name: 'Skyline', family: 'Scenes', font: 'grotesk', about: 'A city skyline at dusk with a few windows still lit.',
  draw(c) {
    const { w, r, u } = c, st = stage(c); let out = st.sky + sun(c, st.sx, st.sy, st.sr), lit = '';
    for (let k = 0; k < 2; k++) {
      let d = '', x = -r() * st.H * 0.2;
      while (x < w) {
        const bw = st.H * r.range(0.13, 0.26), lean = 0.5 + 0.5 * Math.exp(-(((x + bw / 2 - c.fx) / (w * 0.3)) ** 2));
        const bh = Math.min(st.H * r.range(0.28, 0.62) * (k ? lean * 1.5 : 1.15), rise(c, x + bw / 2, st.hy, bw / 2));
        if (bh > u * 2) {
          const y = st.hy - bh, cut = r.bool(0.35) && bw > u * 9 ? bw * 0.3 : 0;
          d += `M${f(x)} ${f(st.hy + 1)}V${f(y + (cut ? u * 3 : 0))}H${f(x + cut)}V${f(y)}H${f(x + bw)}V${f(st.hy + 1)}Z`;
          if (k && r.bool(0.3)) d += `M${f(x + cut + (bw - cut) / 2 - u * 0.2)} ${f(y + 1)}v${f(-u * 5)}h${f(u * 0.4)}v${f(u * 5)}Z`;
          if (k) for (let wy = y + u * 3.4; wy < st.hy - u * 3; wy += u * 3.1) for (let wx = x + cut + u * 1.6; wx < x + bw - u * 2.2; wx += u * 2.5) if (r.bool(0.13)) lit += `M${f(wx)} ${f(wy)}h${f(u * 1.1)}v${f(u * 1.5)}h${f(-u * 1.1)}Z`;
        }
        x += bw + (r.bool(0.25) ? u * r.range(1, 4) : 0);
      }
      out += `<path d="${d}" fill="${st.tone(k ? 1 : 0.3)}"/>`;
    }
    return out + st.ground() + `<path d="${lit}" fill="${glow(c)}"${c.an('pulse', { dur: 6, o: 0.55 })}/>`;
  } });

S({ id: 'ocean', name: 'Ocean', family: 'Scenes', font: 'serif', about: 'A low sun over the sea, its reflection broken into short lines.',
  draw(c) {
    const { w, h, r, u } = c, st = stage(c, 0.56), sr = st.sr * 1.25, sy = st.hy - sr * 0.3, col = glow(c); let out = st.sky + sun(c, st.sx, sy, sr), d = '', e = '';
    out += st.ground(c.lin([[st.tone(0.45), 0], [st.near, 0.7]]));
    const n = Math.max(4, Math.round((h - st.hy) / (u * 5)));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / n, y = st.hy + (h - st.hy) * t ** 1.5 * 0.92, half = sr * (0.5 + t * 1.5), parts = 1 + (i % 3);
      for (let k = 0, x = st.sx - half + r() * half * 0.3; k < parts; k++) {
        const len = (half * 2 * r.range(0.5, 1)) / parts;
        if (c.clear(x + len / 2, y, len / 2 + u * 2, 1) > 0.5) d += `M${f(x)} ${f(y)}h${f(len)}`;
        x += len + u * r.range(2, 5);
      }
      const x2 = r() * w, l2 = w * r.range(0.08, 0.2);
      if (c.clear(x2, y + u * 2, l2, 1) > 0.5) e += `M${f(x2 - l2)} ${f(y + u * 2)}h${f(l2 * 2)}`;
    }
    out += `<path d="${e}" stroke="${st.far}" stroke-opacity=".45" stroke-width="${f(u * 0.35)}" stroke-linecap="round" fill="none"/>`;
    return out + `<path d="${d}" stroke="${col}" stroke-width="${f(u * 0.9)}" stroke-linecap="round" fill="none"${c.an('pulse', { dur: 5, o: 0.6 })}/>`;
  } });

S({ id: 'desert', name: 'Desert', family: 'Scenes', font: 'serif', about: 'Dunes under a low sun, with a cactus or two standing on the sand.',
  draw(c) {
    const { w, r, u } = c, st = stage(c); let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    const crest = (i, x) => st.hy - Math.min(st.H * (0.12 + (2 - i) * 0.16) * (0.35 + c.noise(x / w * (2.2 + i) + i * 9, i * 4)), rise(c, x, st.hy));
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let s = 0; s <= 24; s++) pts.push([(w * s) / 24, crest(i, (w * s) / 24)]);
      out += `<path d="${curve(pts)}V${f(st.hy + 1)}H0Z" fill="${st.tone(0.15 + i * 0.42)}"/>`;
      if (i !== 1) continue;
      for (let k = 0; k < 2; k++) {
        const x = c.fx + (k ? -st.H * 0.75 : st.H * 0.2) + r.range(-1, 1) * u * 4, s = Math.min(st.H * (k ? 0.3 : 0.5), rise(c, x, st.hy, st.H * 0.2) * 0.8), y = crest(2, x) + u, sw = s * 0.15;
        if (s < u * 6) continue;
        out += `<path d="M${f(x)} ${f(y)}V${f(y - s)}M${f(x - s * 0.28)} ${f(y - s * 0.62)}V${f(y - s * 0.38)}H${f(x)}M${f(x + s * 0.28)} ${f(y - s * 0.8)}V${f(y - s * 0.52)}H${f(x)}" fill="none" stroke="${st.near}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    }
    return out + st.ground();
  } });

S({ id: 'forest', name: 'Pines', family: 'Scenes', font: 'serif', about: 'Rows of pine trees, each row paler than the one in front of it.',
  draw(c) {
    const { w, r, u } = c, st = stage(c); let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    const tiers = [[0.36, 0], [0.13, 0.36], [0.27, 0.36], [0.08, 0.68], [0.18, 0.68], [0, 1]];
    for (let i = 0; i < 4; i++) {
      const base = st.hy - st.H * (3 - i) * 0.13, size = st.H * (0.22 + i * 0.09); let d = `M0 ${f(base)}H${w}V${f(st.hy + 1)}H0Z`;
      for (let x = -r() * size * 0.4; x < w + size * 0.3; x += size * r.range(0.3, 0.55)) {
        const s = Math.min(size * r.range(0.6, 1.15), rise(c, x, base, size * 0.3) + (st.hy - base) * 0);
        if (s < u * 3) continue;
        d += poly([...tiers.map(([dx, dy]) => [x - dx * s, base - dy * s]), ...tiers.slice(0, -1).reverse().map(([dx, dy]) => [x + dx * s, base - dy * s])]);
      }
      out += `<path d="${d}" fill="${st.tone(i / 3)}"/>`;
    }
    return out + st.ground();
  } });

S({ id: 'peaks', name: 'Peaks', family: 'Scenes', font: 'grotesk', about: 'Mountain ridges stacked behind one another, with snow on the highest.',
  draw(c) {
    const { w, r, u } = c, st = stage(c); let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    for (let i = 0; i < 3; i++) {
      const amp = st.H * (0.92 - i * 0.26), pts = []; let x = -r() * st.H * 0.3, up = false, snow = '';
      while (x < w + st.H * 0.5) {
        const lean = 0.4 + 0.6 * Math.exp(-(((x - c.fx) / (w * 0.3)) ** 2)), top = rise(c, x, st.hy, st.H * 0.2);
        pts.push([x, st.hy - Math.min(amp * (up ? r.range(0.62, 1) : r.range(0.12, 0.3)) * lean, top)]);
        x += st.H * r.range(0.2, 0.36) * (1 - i * 0.12); up = !up;
      }
      for (let j = 1; i === 0 && j < pts.length - 1; j++) {
        const [a, b, n] = [pts[j - 1], pts[j], pts[j + 1]], ht = st.hy - b[1];
        if (b[1] >= a[1] || b[1] >= n[1] || ht < amp * 0.45) continue;
        const L = [b[0] + (a[0] - b[0]) * 0.3, b[1] + (a[1] - b[1]) * 0.3], R = [b[0] + (n[0] - b[0]) * 0.3, b[1] + (n[1] - b[1]) * 0.3], low = Math.max(L[1], R[1]);
        snow += poly([L, b, R, [b[0] + (R[0] - b[0]) * 0.45, low - ht * 0.07], [b[0], low + ht * 0.02], [b[0] + (L[0] - b[0]) * 0.5, low - ht * 0.08]]);
      }
      out += `<path d="M0 ${f(st.hy + 1)}L${pts.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}L${w} ${f(st.hy + 1)}Z" fill="${st.tone(0.12 + i * 0.44)}"/>`;
      if (snow) out += `<path d="${snow}" fill="${mix(st.tone(0.1), '#ffffff', c.p.dark ? 0.55 : 0.8)}"/>`;
    }
    return out + st.ground();
  } });

S({ id: 'saturn', name: 'Saturn', family: 'Scenes', font: 'grotesk', prefers: 'dark', about: 'A ringed planet turning slowly among a few faint stars.',
  draw(c) {
    const { w, h, u, p } = c, a = c.hue(0), b = c.hue(1), R = Math.min(c.R * 0.52, c.room(c.fx, c.fy) * 0.55), x = c.fx, y = c.fy;
    let out = `<rect width="${w}" height="${h}" fill="${c.rad([[mix(p.bg, a, 0.22), 0], [p.bg, 1]], x / w, y / h, 0.9)}"/>` + stars(c, 70, h);
    if (R < u * 3) return out;
    const tilt = `transform="rotate(-18 ${f(x)} ${f(y)})"`, ring = (k, sw, col, o) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R * k)}" ry="${f(R * k * 0.26)}" fill="none" stroke="${col}" stroke-opacity="${o}" stroke-width="${f(sw)}"/>`;
    const rings = ring(1.62, R * 0.2, b, 0.85) + ring(1.98, R * 0.07, a, 0.7) + ring(1.3, R * 0.03, b, 0.5), id = c.id();
    c.def(`<clipPath id="${id}"><rect x="${f(x - R * 2.4)}" y="${f(y)}" width="${f(R * 4.8)}" height="${f(R)}"/></clipPath>`);
    out += `<g ${tilt}>${rings}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c.lin([[mix(a, '#ffffff', 0.25), 0], [a, 0.45], [mix(a, p.bg, 0.6), 1]], 0.2, 0, 0.8, 1)}"/>`;
    for (let i = 0; i < 3; i++) out += `<ellipse cx="${f(x)}" cy="${f(y + R * (i * 0.3 - 0.25))}" rx="${f(R * Math.sqrt(1 - (i * 0.3 - 0.25) ** 2))}" ry="${f(R * 0.06)}" fill="${p.bg}" fill-opacity=".14" ${tilt}/>`;
    return out + `<g ${tilt}><g clip-path="url(#${id})">${rings}</g></g>`;
  } });

S({ id: 'lighthouse', name: 'Lighthouse', family: 'Scenes', font: 'serif', prefers: 'dark', about: 'A lighthouse on a rock, sweeping its beam across the dark.',
  draw(c) {
    const { w, h, u } = c, st = stage(c, 0.7), x = c.fx, col = glow(c), H = Math.min(st.H * 0.9, rise(c, x, st.hy, st.H * 0.2) * 0.9); let out = st.sky + stars(c, 40, st.hy * 0.8);
    out += st.ground(c.lin([[st.tone(0.5), 0], [st.near, 0.8]]));
    if (H < u * 8) return out;
    const top = st.hy - H, bw = H * 0.11, tw = H * 0.07, ly = top + H * 0.16, dir = c.ax === 1 ? 1 : -1, len = Math.max(w, h);
    out += `<path d="${poly([[x, ly - H * 0.03], [x + dir * len, ly - H * 0.03 - len * 0.16], [x + dir * len, ly - H * 0.03 + len * 0.1]])}" fill="${c.lin([[col, 0, 0.55], [col, 0.5, 0.12], [col, 1, 0]], x, ly, x + dir * len * 0.7, ly, true)}"${c.an('pulse', { dur: 5, o: 0.35 })}/>`;
    out += `<path d="M${f(x - H * 0.42)} ${f(st.hy + 1)}Q${f(x - H * 0.2)} ${f(st.hy - H * 0.1)} ${f(x)} ${f(st.hy - H * 0.08)}T${f(x + H * 0.4)} ${f(st.hy + 1)}Z" fill="${st.near}"/>`;
    out += `<path d="${poly([[x - bw, st.hy - H * 0.06], [x - tw, ly], [x + tw, ly], [x + bw, st.hy - H * 0.06]])}" fill="${st.tone(0.1)}"/>`;
    for (let i = 0; i < 2; i++) { const y0 = ly + (st.hy - ly) * (0.22 + i * 0.36), y1 = y0 + (st.hy - ly) * 0.16, k = (y) => tw + ((bw - tw) * (y - ly)) / (st.hy - H * 0.06 - ly); out += `<path d="${poly([[x - k(y0), y0], [x + k(y0), y0], [x + k(y1), y1], [x - k(y1), y1]])}" fill="${c.hue(0)}"/>`; }
    out += `<rect x="${f(x - tw * 1.35)}" y="${f(ly - H * 0.012)}" width="${f(tw * 2.7)}" height="${f(H * 0.024)}" fill="${st.near}"/><rect x="${f(x - tw * 0.8)}" y="${f(ly - H * 0.075)}" width="${f(tw * 1.6)}" height="${f(H * 0.065)}" fill="${col}"/>`;
    return out + `<path d="${poly([[x - tw * 1.1, ly - H * 0.075], [x, ly - H * 0.14], [x + tw * 1.1, ly - H * 0.075]])}" fill="${st.near}"/>`;
  } });

S({ id: 'island', name: 'Island', family: 'Scenes', font: 'italic', about: 'One small island with a leaning palm, alone on a flat sea.',
  draw(c) {
    const { u } = c, st = stage(c, 0.6), x = c.fx, H = Math.min(st.H * 0.62, rise(c, x, st.hy, st.H * 0.35) * 0.9); let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    out += st.ground(c.lin([[st.tone(0.4), 0], [st.near, 0.8]]));
    if (H < u * 7) return out;
    const dark = st.tone(0.95), tx = x + H * 0.22, ty = st.hy - H * 0.86;
    out += `<path d="M${f(x - H * 0.62)} ${f(st.hy + 1)}Q${f(x)} ${f(st.hy - H * 0.3)} ${f(x + H * 0.62)} ${f(st.hy + 1)}Z" fill="${dark}"/>`;
    out += `<path d="M${f(x - H * 0.05)} ${f(st.hy - H * 0.12)}Q${f(x)} ${f(st.hy - H * 0.6)} ${f(tx)} ${f(ty)}" fill="none" stroke="${dark}" stroke-width="${f(H * 0.045)}" stroke-linecap="round"/>`;
    let d = '';
    for (const [dx, dy, s] of [[-0.42, 0.02, 0.2], [-0.3, -0.2, 0.14], [0.02, -0.3, 0.12], [0.34, -0.16, 0.14], [0.42, 0.08, 0.2], [-0.2, 0.2, 0.2], [0.24, 0.24, 0.2]]) d += `M${f(tx)} ${f(ty)}Q${f(tx + dx * H * 0.55)} ${f(ty + dy * H - H * s)} ${f(tx + dx * H)} ${f(ty + dy * H)}Q${f(tx + dx * H * 0.5)} ${f(ty + dy * H * 0.4 - H * s * 0.3)} ${f(tx)} ${f(ty)}Z`;
    out += `<path d="${d}" fill="${dark}"/>`;
    let e = '';
    for (let i = 0; i < 4; i++) e += `M${f(x - H * (0.5 - i * 0.07))} ${f(st.hy + u * (2 + i * 2.4))}h${f(H * (1 - i * 0.14))}`;
    return out + `<path d="${e}" stroke="${dark}" stroke-opacity=".35" stroke-width="${f(u * 0.5)}" stroke-linecap="round" fill="none"/>`;
  } });

S({ id: 'northern', name: 'Northern lights', family: 'Scenes', font: 'sans', prefers: 'dark', about: 'Curtains of light hanging over a dark line of hills.',
  draw(c) {
    const { w, h, r, u, p } = c, st = stage(c, 0.8); let out = `<rect width="${w}" height="${h}" fill="${c.lin([[p.bg, 0], [mix(p.bg, c.hue(0), 0.14), 1]])}"/>` + stars(c, 60, st.hy);
    for (let i = 0; i < 3; i++) {
      const col = c.hue(i), base = st.hy * (0.52 + i * 0.13), ht = st.hy * r.range(0.4, 0.55), ph = r() * 6.28, top = [], bot = [];
      for (let s = 0; s <= 28; s++) { const x = (w * s) / 28, y = base + Math.sin(s * 0.42 + ph) * st.hy * 0.08 + Math.sin(s * 0.17 + ph * 2) * st.hy * 0.07; bot.push([x, y]); top.push([x, y - ht * (0.7 + 0.3 * Math.sin(s * 0.9 + ph))]); }
      out += `<path d="${curve(bot)}L${top.reverse().map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}Z" fill="${c.lin([[col, 0, 0], [col, 0.72, 0.42], [col, 0.96, 0.7], [col, 1, 0]])}"${c.an('pulse', { dur: 6 + i * 2, delay: i * 2, o: 0.55 })}/>`;
    }
    const pts = [];
    for (let s = 0; s <= 20; s++) { const x = (w * s) / 20; pts.push([x, st.hy - Math.min(st.H * 0.16 * c.noise(s * 0.4, 3), rise(c, x, st.hy))]); }
    c.surface = p.bg; if (!st.on) c.scrim = Math.max(c.scrim, 0.5);
    return out + `<path d="${curve(pts)}V${h}H0Z" fill="${mix(p.bg, '#000000', 0.45)}"/>`;
  } });

S({ id: 'balloons', name: 'Balloons', family: 'Scenes', font: 'grotesk', about: 'Hot air balloons drifting at different heights over low hills.',
  draw(c) {
    const { w, r, u } = c, st = stage(c, 0.8); let out = st.sky;
    const spots = [[0, -0.05, 1], [-0.62, 0.22, 0.56], [0.55, -0.3, 0.42], [-1.25, -0.25, 0.34], [1.1, 0.3, 0.3]];
    spots.forEach(([dx, dy, k], i) => {
      const x = c.fx + dx * st.H * 0.8, y = st.hy * 0.46 + dy * st.H * 0.6, R = Math.min(st.H * 0.3 * k, c.room(x, y) * 0.62, (st.hy - y) * 0.5);
      if (R < u * 2.5 || x < R || x > w - R) return;
      const a = c.hue(i), b = c.hue(i + 1), by = y + R * 1.75, id = c.id();
      c.def(`<clipPath id="${id}"><path d="M${f(x - R)} ${f(y)}A${f(R)} ${f(R)} 0 1 1 ${f(x + R)} ${f(y)}Q${f(x + R * 0.9)} ${f(y + R * 0.8)} ${f(x + R * 0.26)} ${f(y + R * 1.42)}H${f(x - R * 0.26)}Q${f(x - R * 0.9)} ${f(y + R * 0.8)} ${f(x - R)} ${f(y)}Z"/></clipPath>`);
      let body = `<rect x="${f(x - R)}" y="${f(y - R)}" width="${f(R * 2)}" height="${f(R * 2.5)}" fill="${a}"/>`;
      for (const k2 of [0.72, 0.3]) body += `<ellipse cx="${f(x)}" cy="${f(y + R * 0.2)}" rx="${f(R * k2)}" ry="${f(R * 1.5)}" fill="${k2 > 0.5 ? b : a}"/>`;
      out += `<g${c.an('drift', { dur: 9 + i * 2, delay: i * 3, x: 0, y: -R * 0.25 })}><g clip-path="url(#${id})">${body}</g><path d="M${f(x - R * 0.24)} ${f(y + R * 1.42)}L${f(x - R * 0.13)} ${f(by)}M${f(x + R * 0.24)} ${f(y + R * 1.42)}L${f(x + R * 0.13)} ${f(by)}" stroke="${st.near}" stroke-width="${f(Math.max(0.6, R * 0.02))}"/><rect x="${f(x - R * 0.16)}" y="${f(by)}" width="${f(R * 0.32)}" height="${f(R * 0.22)}" rx="${f(R * 0.04)}" fill="${st.near}"/></g>`;
    });
    for (let i = 0; i < 2; i++) { const pts = []; for (let s = 0; s <= 20; s++) { const x = (w * s) / 20; pts.push([x, st.hy - Math.min(st.H * (0.2 - i * 0.1) * c.noise(s * 0.3 + i * 7, i), rise(c, x, st.hy))]); } out += `<path d="${curve(pts)}V${f(st.hy + 1)}H0Z" fill="${st.tone(0.4 + i * 0.6)}"/>`; }
    return out + st.ground();
  } });

S({ id: 'sailboat', name: 'Sailboat', family: 'Scenes', font: 'italic', about: 'A small boat under two sails, crossing in front of the sun.',
  draw(c) {
    const { w, h, r, u } = c, st = stage(c, 0.62), x = c.fx, H = Math.min(st.H * 0.6, rise(c, x, st.hy, st.H * 0.3) * 0.9); let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    out += st.ground(c.lin([[st.tone(0.42), 0], [st.near, 0.8]]));
    let e = '';
    for (let i = 0; i < 9; i++) { const y = st.hy + (h - st.hy) * ((i + 0.7) / 9) ** 1.4 * 0.9, x2 = r() * w, l = w * r.range(0.05, 0.16); if (c.clear(x2, y, l, 1) > 0.5) e += `M${f(x2 - l)} ${f(y)}h${f(l * 2)}`; }
    out += `<path d="${e}" stroke="${st.far}" stroke-opacity=".5" stroke-width="${f(u * 0.4)}" stroke-linecap="round" fill="none"/>`;
    if (H < u * 7) return out;
    const y = st.hy + H * 0.05, dark = st.tone(1), sail = mix(st.tone(0), '#ffffff', c.p.dark ? 0.7 : 0.9);
    out += `<g${c.an('drift', { dur: 6, x: 0, y: H * 0.03 })}><path d="${poly([[x - H * 0.42, y - H * 0.1], [x + H * 0.46, y - H * 0.1], [x + H * 0.3, y + H * 0.03], [x - H * 0.3, y + H * 0.03]])}" fill="${dark}"/><path d="M${f(x)} ${f(y - H * 0.1)}V${f(y - H)}" stroke="${dark}" stroke-width="${f(H * 0.02)}"/>`;
    return out + `<path d="${poly([[x + H * 0.04, y - H * 0.96], [x + H * 0.44, y - H * 0.16], [x + H * 0.04, y - H * 0.16]])}" fill="${sail}"/><path d="${poly([[x - H * 0.04, y - H * 0.8], [x - H * 0.34, y - H * 0.16], [x - H * 0.04, y - H * 0.16]])}" fill="${c.hue(0)}"/></g>`;
  } });

S({ id: 'volcano', name: 'Volcano', family: 'Scenes', font: 'poster', prefers: 'dark', about: 'A cone with a glowing crater and a column of smoke.',
  draw(c) {
    const { r, u } = c, st = stage(c, 0.74), x = c.fx, H = Math.min(st.H * 0.66, rise(c, x, st.hy, st.H * 0.5) * 0.85), col = glow(c); let out = st.sky + stars(c, 30, st.hy * 0.7);
    if (H < u * 6) return out + st.ground();
    const top = st.hy - H, cw = H * 0.16;
    for (let i = 0; i < 7; i++) { const t = i / 6, rr = H * (0.1 + t * 0.2), sx = x + Math.sin(t * 3 + r() * 2) * H * 0.12 + t * H * 0.3, sy = top - H * 0.08 - t * Math.min(H * 0.9, top * 0.8); if (c.room(sx, sy) > rr) out += `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(rr)}" fill="${st.tone(0.35)}" fill-opacity="${f(0.75 - t * 0.5, 2)}"${c.an('drift', { dur: 8 + i, delay: i, x: H * 0.05, y: -H * 0.06 })}/>`; }
    out += `<circle cx="${f(x)}" cy="${f(top)}" r="${f(H * 0.5)}" fill="${c.rad([[col, 0, 0.6], [col, 1, 0]])}"${c.an('pulse', { dur: 4, o: 0.5 })}/>`;
    out += `<path d="M${f(x - H * 1.15)} ${f(st.hy + 1)}Q${f(x - H * 0.45)} ${f(st.hy - H * 0.35)} ${f(x - cw)} ${f(top)}L${f(x - cw * 0.3)} ${f(top + H * 0.05)}L${f(x + cw * 0.4)} ${f(top + H * 0.02)}L${f(x + cw)} ${f(top)}Q${f(x + H * 0.45)} ${f(st.hy - H * 0.35)} ${f(x + H * 1.15)} ${f(st.hy + 1)}Z" fill="${st.tone(0.85)}"/>`;
    out += `<path d="M${f(x - cw * 0.3)} ${f(top + H * 0.05)}L${f(x + cw * 0.4)} ${f(top + H * 0.02)}L${f(x + cw * 0.5)} ${f(top + H * 0.3)}L${f(x + cw * 0.1)} ${f(top + H * 0.22)}L${f(x - cw * 0.1)} ${f(top + H * 0.42)}L${f(x - cw * 0.5)} ${f(top + H * 0.2)}Z" fill="${col}"/>`;
    return out + st.ground();
  } });

S({ id: 'bridge', name: 'Bridge', family: 'Scenes', font: 'grotesk', about: 'A suspension bridge strung between two towers over still water.',
  draw(c) {
    const { w, u } = c, st = stage(c, 0.68), x = c.fx, span = Math.min(st.H * 1.5, w * 0.36), col = st.tone(1); let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    const H = Math.min(st.H * 0.7, rise(c, x - span / 2, st.hy, u * 3) * 0.9, rise(c, x + span / 2, st.hy, u * 3) * 0.9), dy = st.hy - H * 0.2, sw = Math.max(1, H * 0.03);
    out += st.ground(c.lin([[st.tone(0.45), 0], [st.near, 0.8]]));
    if (H < u * 7) return out;
    const x1 = x - span / 2, x2 = x + span / 2, top = st.hy - H, cable = (t) => top + (dy - top - H * 0.06) * (1 - (2 * t - 1) ** 2);
    let d = `M${f(x1)} ${f(top)}Q${f(x)} ${f(dy * 2 - top - H * 0.12)} ${f(x2)} ${f(top)}M${f(x1)} ${f(top)}Q${f(x1 - span * 0.25)} ${f(dy - H * 0.2)} ${f(x1 - span * 0.5)} ${f(dy)}M${f(x2)} ${f(top)}Q${f(x2 + span * 0.25)} ${f(dy - H * 0.2)} ${f(x2 + span * 0.5)} ${f(dy)}`, hang = '';
    for (let i = 1; i < 16; i++) { const t = i / 16; hang += `M${f(x1 + span * t)} ${f(cable(t))}V${f(dy)}`; }
    out += `<path d="${hang}" stroke="${col}" stroke-opacity=".6" stroke-width="${f(sw * 0.3)}" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${f(sw * 0.6)}" fill="none"/>`;
    out += `<rect x="0" y="${f(dy)}" width="${w}" height="${f(sw * 1.4)}" fill="${col}"/>`;
    for (const tx of [x1, x2]) out += `<path d="M${f(tx - sw * 1.6)} ${f(st.hy + 1)}V${f(top - sw)}h${f(sw * 3.2)}V${f(st.hy + 1)}h${f(-sw)}V${f(top + H * 0.3)}h${f(-sw * 1.2)}V${f(st.hy + 1)}Z" fill="${col}"/><rect x="${f(tx - sw * 1.6)}" y="${f(top + H * 0.12)}" width="${f(sw * 3.2)}" height="${f(sw)}" fill="${col}"/>`;
    return out;
  } });

S({ id: 'turbines', name: 'Turbines', family: 'Scenes', font: 'sans', about: 'Wind turbines turning on a ridge of green hills.',
  draw(c) {
    const { w, u } = c, st = stage(c, 0.72); let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    const hill = (i, x) => st.hy - Math.min(st.H * (0.22 - i * 0.1) * (0.3 + c.noise((x / w) * 3 + i * 5, i)), rise(c, x, st.hy));
    const mast = mix(st.tone(0), '#ffffff', c.p.dark ? 0.75 : 0.92);
    for (let i = 0; i < 2; i++) {
      const pts = []; for (let s = 0; s <= 22; s++) pts.push([(w * s) / 22, hill(i, (w * s) / 22)]);
      if (i === 1) [[-0.7, 0.55], [0, 1], [0.62, 0.7], [1.2, 0.45]].forEach(([dx, k], j) => {
        const x = c.fx + dx * st.H * 0.8, base = hill(0, x) + u, H = Math.min(st.H * 0.72 * k, rise(c, x, st.hy, st.H * 0.3 * k) * 0.8), y = base - H, L = H * 0.42;
        if (H < u * 6 || x < 0 || x > w) return;
        let blades = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(L)}" fill="none"/>`;
        for (let b = 0; b < 3; b++) blades += `<path d="M${f(x - L * 0.045)} ${f(y)}L${f(x)} ${f(y - L)}L${f(x + L * 0.045)} ${f(y)}Z" fill="${mast}" transform="rotate(${b * 120 + j * 37} ${f(x)} ${f(y)})"/>`;
        out += `<path d="M${f(x - H * 0.022)} ${f(base)}L${f(x - H * 0.01)} ${f(y)}h${f(H * 0.02)}L${f(x + H * 0.022)} ${f(base)}Z" fill="${mast}"/><g${c.an('spin', { dur: 7 + j * 2 })}>${blades}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(L * 0.07)}" fill="${mast}"/>`;
      });
      out += `<path d="${curve(pts)}V${f(st.hy + 1)}H0Z" fill="${st.tone(0.35 + i * 0.65)}"/>`;
    }
    return out + st.ground();
  } });

S({ id: 'road', name: 'Open road', family: 'Scenes', font: 'poster', about: 'A straight road running to the horizon under a wide sky.',
  draw(c) {
    const { w, h, u } = c, st = stage(c, 0.58), x = c.fx; let out = st.sky + sun(c, st.sx, st.sy, st.sr);
    for (let i = 0; i < 2; i++) { const pts = []; for (let s = 0; s <= 20; s++) { const px = (w * s) / 20; pts.push([px, st.hy - Math.min(st.H * (0.2 - i * 0.09) * c.noise(s * 0.3 + i * 4, i + 2), rise(c, px, st.hy))]); } out += `<path d="${curve(pts)}V${f(st.hy + 1)}H0Z" fill="${st.tone(0.25 + i * 0.3)}"/>`; }
    out += st.ground();
    const bx = st.on ? (c.ax === 1 ? w * 0.2 : c.ax === 0 ? w * 0.8 : x) : x, half = Math.min(w * 0.17, (h - st.hy) * 0.9), road = mix(st.near, c.p.dark ? '#000000' : '#ffffff', 0.18);
    out += `<path d="${poly([[x - u * 0.4, st.hy], [x + u * 0.4, st.hy], [bx + half, h], [bx - half, h]])}" fill="${road}"/>`;
    let d = '';
    for (let i = 0; i < 7; i++) { const t0 = ((i + 0.25) / 7) ** 2.2, t1 = ((i + 0.7) / 7) ** 2.2, at = (t, s) => [x + (bx - x) * t + s * (u * 0.06 + half * 0.035 * t), st.hy + (h - st.hy) * t]; d += poly([at(t0, -1), at(t0, 1), at(t1, 1), at(t1, -1)]); }
    if (st.on) c.scrim = Math.max(c.scrim, 0.45);
    return out + `<path d="${d}" fill="${glow(c)}"/>`;
  } });
