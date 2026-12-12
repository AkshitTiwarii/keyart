import { registerStyle as S, f } from '../core.js';
import { mix, rgba, shade, contrast } from '../color.js';
import { hash } from '../rng.js';

const initials = (name, max = 2) => {
  const ws = String(name || '').trim().split(/[\s\-_/.]+/).filter(Boolean);
  const out = ws.slice(0, max).map((x) => Array.from(x)[0]).join('');
  return (out || 'K').toUpperCase();
};
const word = (name, max = 12) => { const t = String(name || 'Keyart').trim().toUpperCase(); return Array.from(t).slice(0, max).join('').trim() || 'KEYART'; };

S({ id: 'monogram', name: 'Monogram', family: 'Type', font: 'sans', about: 'The first letters, set so large they become the picture.',
  draw(c) {
    const { w, h, r, p } = c;
    const ini = initials(c.name), fid = r.pick(['poster', 'serif', 'grotesk']);
    const size = (c.ar >= 2.6 ? h * 1.45 : Math.min(h * 1.15, w * 0.62)) / (ini.length > 1 ? 1.12 : 1);
    const cap = fid === 'poster' ? 0.73 : 0.7;
    const y = c.fy + (size * cap) / 2 + (c.ar >= 1.2 ? h * 0.06 : 0);
    const a = c.hue(0), b = c.hue(1);
    let out = c.line(fid, ini, c.fx + size * 0.03, y + size * 0.03, size, { anchor: 'middle', fill: mix(p.bg, p.ink, 0.12) });
    out += c.line(fid, ini, c.fx, y, size, { anchor: 'middle', fill: c.lin([[a, 0], [mix(a, b, 0.6), 1]], 0, 0, 1, 1), attr: c.an('breathe', { dur: 10, s: 1.025 }) });
    c.scrim = 0.55;
    return out;
  } });

S({ id: 'echo', name: 'Echo', family: 'Type', font: 'poster', about: 'The name repeated in outline until it fills the frame.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const t = word(c.name, 14), em = c.widthOf('poster', t, 0.01);
    const size = Math.min(h * 0.42, (w * 1.04) / Math.max(em, 1.4)), rows = Math.ceil(h / (size * 0.84)) + 1;
    const free = [];
    for (let j = 0; j < rows; j++) { const y = j * size * 0.84 + size * 0.62; if (y - size * 0.75 > c.tb.y + c.tb.h + u * 2 || y < c.tb.y - u * 2) free.push(j); }
    const lit = free.length ? r.pick(free) : -1;
    for (let j = 0; j < rows; j++) {
      const y = j * size * 0.84 + size * 0.62, k = j === lit;
      const row = c.line('poster', t, w / 2, y, size, k ? { anchor: 'middle', fill: mix(p.bg, c.hue(0), 0.55), track: 0.01 } : { anchor: 'middle', stroke: mix(p.bg, p.ink, 0.2), strokeWidth: Math.max(1, u * 0.2), track: 0.01 });
      out += c.animate ? `<g class="ka-drift" style="animation-duration:${7 + j}s;--x:${j % 2 ? 22 : -22}px;--y:0px">${row}</g>` : row;
    }
    c.scrim = 0.93;
    return out;
  } });

S({ id: 'marquee', name: 'Marquee', family: 'Type', font: 'grotesk', about: 'Two bands of tape that carry the name across the page.',
  draw(c) {
    const { w, h, r, p, u, tb } = c; let out = '';
    const gap = u * 5;
    let y0 = 0, y1 = h;
    if (tb.w > 1) { if (c.ay === 1) y1 = tb.y - gap; else if (c.ay === 0) y0 = tb.y + tb.h + gap; else { y1 = tb.y - gap; } }
    const free = Math.max(h * 0.2, y1 - y0), yc = y0 + (y1 - y0) / 2;
    const th = Math.max(u * 6, Math.min(free * 0.3, h * 0.17));
    const label = word(c.name, 22) + '  ✦  ', text = label.replace('✦', '/');
    const size = th * 0.52, em = c.widthOf('mono', text, 0.06) * size, reps = Math.ceil((w * 1.5) / em) + 2;
    [[-3.6, -th * 0.42, c.hue(0)], [4.2, th * 0.5, p.ink]].forEach(([ang, dy, col], i) => {
      let row = '';
      for (let k = 0; k < reps; k++) row += c.line('mono', text, -w * 0.25 + k * em, yc + dy + size * 0.36, size, { fill: p.bg, track: 0.06 });
      out += `<g transform="rotate(${ang} ${f(w / 2)} ${f(yc)})"><rect x="${f(-w * 0.25)}" y="${f(yc + dy - th / 2)}" width="${f(w * 1.5)}" height="${f(th)}" fill="${col}"/><g${c.an('slide', { dur: 16 + i * 6, x: (i ? 1 : -1) * em, reverse: false })}>${row}</g></g>`;
    });
    return out;
  } });

S({ id: 'blueprint', name: 'Blueprint', family: 'Type', font: 'mono', about: 'A drafting sheet with the first letter measured and marked up.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const s = Math.max(u * 3, h / 28), ink = c.hue(0);
    let fine = '', bold = '';
    for (let x = 0, i = 0; x <= w; x += s, i++) (i % 5 ? (fine += `M${f(x)} 0V${h}`) : (bold += `M${f(x)} 0V${h}`));
    for (let y = 0, j = 0; y <= h; y += s, j++) (j % 5 ? (fine += `M0 ${f(y)}H${w}`) : (bold += `M0 ${f(y)}H${w}`));
    out += `<path d="${fine}" stroke="${ink}" stroke-opacity=".13" stroke-width="1" fill="none"/><path d="${bold}" stroke="${ink}" stroke-opacity=".26" stroke-width="1" fill="none"/>`;
    const ini = initials(c.name, 1), fid = 'sans', size = c.R * 1.9, cap = 0.71;
    const em = c.widthOf(fid, ini) * size, x0 = c.fx - em / 2, yb = c.fy + (size * cap) / 2, yt = yb - size * cap;
    const sw = Math.max(1, u * 0.22);
    out += `<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(c.R * 0.98)}" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width="${f(sw)}" stroke-dasharray="${f(u * 1.2)} ${f(u * 1.2)}"${c.an('spin', { dur: 90 })}/>`;
    out += c.line(fid, ini, c.fx, yb, size, { anchor: 'middle', fill: rgba(ink, 0.12), stroke: ink, strokeWidth: sw * 1.4 });
    const tick = u * 1.2;
    const dim = `M${f(x0)} ${f(yb + u * 5)}H${f(x0 + em)}M${f(x0)} ${f(yb + u * 5 - tick)}v${f(tick * 2)}M${f(x0 + em)} ${f(yb + u * 5 - tick)}v${f(tick * 2)}M${f(x0 + em + u * 5)} ${f(yt)}V${f(yb)}M${f(x0 + em + u * 5 - tick)} ${f(yt)}h${f(tick * 2)}M${f(x0 + em + u * 5 - tick)} ${f(yb)}h${f(tick * 2)}M${f(x0 - u * 4)} ${f(yb)}H${f(x0 + em + u * 9)}M${f(x0 - u * 4)} ${f(yt)}H${f(x0 + em + u * 9)}`;
    out += `<path d="${dim}" stroke="${p.ink}" stroke-opacity=".7" stroke-width="${f(sw)}" fill="none"/>`;
    const ls = Math.max(9, u * 2);
    out += c.line('mono', String(Math.round(em)), c.fx, yb + u * 5 + ls * 1.5, ls, { anchor: 'middle', fill: p.ink, opacity: 0.75 });
    out += c.line('mono', String(Math.round(size * cap)), x0 + em + u * 6.4, c.fy + ls * 0.36, ls, { fill: p.ink, opacity: 0.75 });
    c.scrim = 0.9;
    return out;
  } });

S({ id: 'swiss', name: 'Swiss', family: 'Type', font: 'sans', about: 'A poster grid in the international style, with one bold circle.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const m = Math.min(w, h) * 0.085, a = c.hue(0), b = c.hue(1);
    const R = Math.min(c.R * r.range(0.86, 1.05), Math.max(c.R * 0.45, c.room(c.fx, c.fy)));
    out += `<circle cx="${f(c.fx + R * 0.1)}" cy="${f(c.fy - R * 0.02)}" r="${f(R)}" fill="${a}"${c.an('breathe', { dur: 9, s: 1.04 })}/>`;
    const bw = R * 2.3, bh = Math.max(u * 3.4, R * 0.22), ang = r.pick([-45, -30, 30, 45]);
    out += `<rect x="${f(c.fx - bw / 2)}" y="${f(c.fy - bh / 2)}" width="${f(bw)}" height="${f(bh)}" fill="${p.dark ? p.bg : p.ink}" transform="rotate(${ang} ${f(c.fx)} ${f(c.fy)})"/>`;
    out += `<circle cx="${f(c.fx - R * 0.72)}" cy="${f(c.fy + R * 0.66)}" r="${f(R * 0.2)}" fill="${b}"/>`;
    if (c.ay !== 0) {
      out += `<rect x="${f(m)}" y="${f(m)}" width="${f(w - m * 2)}" height="${f(Math.max(2, u * 0.5))}" fill="${p.ink}"/>`;
      const ls = Math.max(10, u * 2.5) * (c.ar >= 2.6 ? 1.3 : 1), no = String((hash('no:' + c.name) % 90) + 10);
      out += c.line('mono', 'NO. ' + no, m, m + u * 1.4 + ls * 1.5, ls, { fill: p.ink, track: 0.1, opacity: 0.8 });
      if (c.ax !== 1) out += c.line('mono', initials(c.name, 3), w - m, m + u * 1.4 + ls * 1.5, ls, { anchor: 'end', fill: p.ink, track: 0.1, opacity: 0.8 });
    }
    c.scrim = 0.6;
    return out;
  } });

S({ id: 'tiles', name: 'Tiles', family: 'Type', font: 'grotesk', about: 'The name spelled out on letter tiles, one colour each.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const chars = Array.from(String(c.name || 'Keyart').toUpperCase().replace(/\s+/g, '')).slice(0, 12);
    const n = chars.length, cols = c.ar >= 2.6 ? Math.min(n, 6) : n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols);
    const RR = Math.min(c.R, Math.max(c.R * 0.5, c.room(c.fx, c.fy) * 1.05));
    const s = Math.min((RR * 2.05) / cols, (RR * 2.05) / rows, h * 0.3, (2 * (Math.min(c.fy, h - c.fy) - u * 4)) / rows, (2 * (Math.min(c.fx, w - c.fx) - u * 4)) / cols), gap = s * 0.1;
    const x0 = c.fx - (cols * s) / 2, y0 = c.fy - (rows * s) / 2;
    chars.forEach((ch, i) => {
      const cx = x0 + (i % cols) * s + s / 2, cy = y0 + Math.floor(i / cols) * s + s / 2;
      const k = i % 4, face = k === 3 ? p.ink : c.hue(k), rot = r.range(-7, 7);
      const fg = k === 3 ? p.bg : (p.dark ? p.bg : p.bg);
      out += `<g transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})"><g${c.an('breathe', { dur: 5 + (i % 4), delay: i * 0.5, s: 1.05 })}><rect x="${f(cx - s / 2 + gap / 2)}" y="${f(cy - s / 2 + gap / 2 + s * 0.05)}" width="${f(s - gap)}" height="${f(s - gap)}" rx="${f(s * 0.14)}" fill="${shade(face, -0.16)}"/><rect x="${f(cx - s / 2 + gap / 2)}" y="${f(cy - s / 2 + gap / 2)}" width="${f(s - gap)}" height="${f(s - gap)}" rx="${f(s * 0.14)}" fill="${face}"/>${c.line('poster', ch, cx, cy + s * 0.2, s * 0.56, { anchor: 'middle', fill: fg })}</g></g>`;
    });
    c.scrim = 0.4;
    return out;
  } });

S({ id: 'stamp', name: 'Stamp', family: 'Type', font: 'serif', about: 'A round seal with the name running around its rim.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const R = Math.min(c.R * 0.98, Math.max(c.R * 0.5, c.room(c.fx, c.fy))), a = c.hue(0), cx = c.fx, cy = c.fy, tilt = r.range(-14, 14);
    let scallop = '';
    const teeth = 44;
    for (let i = 0; i < teeth; i++) { const t0 = (i / teeth) * Math.PI * 2, t1 = ((i + 1) / teeth) * Math.PI * 2; scallop += `${i ? 'L' : 'M'}${f(cx + Math.cos(t0) * R)} ${f(cy + Math.sin(t0) * R)}A${f(R * 0.075)} ${f(R * 0.075)} 0 0 1 ${f(cx + Math.cos(t1) * R)} ${f(cy + Math.sin(t1) * R)}`; }
    out += `<path d="${scallop}Z" fill="${a}"/>`;
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.9)}" fill="none" stroke="${p.bg}" stroke-width="${f(Math.max(1, u * 0.3))}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.56)}" fill="none" stroke="${p.bg}" stroke-width="${f(Math.max(1, u * 0.3))}"/>`;
    const label = Array.from(word(c.name, 22) + ' · '), size = R * 0.2, rad = R * 0.66;
    const adv = label.map((ch) => (c.widthOf('mono', ch) + 0.08) * size), one = adv.reduce((s, v) => s + v, 0);
    const reps = Math.max(1, Math.floor((Math.PI * 2 * rad) / one)), total = one * reps, scale = (Math.PI * 2 * rad) / total;
    let ring = '', pos = 0;
    for (let k = 0; k < reps; k++) label.forEach((ch, i) => {
      const deg = ((pos + adv[i] / 2) * scale / rad) * (180 / Math.PI);
      if (ch.trim()) ring += `<g transform="rotate(${f(deg)} ${f(cx)} ${f(cy)})">${c.line('mono', ch, cx, cy - rad, size, { anchor: 'middle', fill: p.bg })}</g>`;
      pos += adv[i];
    });
    out += `<g${c.animate ? ` class="ka-spin" style="animation-duration:60s;transform-box:view-box;transform-origin:${f(cx)}px ${f(cy)}px"` : ''}>${ring}</g>`;
    const ini = initials(c.name), isz = R * (ini.length > 1 ? 0.6 : 0.78);
    out += c.line('serif', ini, cx, cy + isz * 0.34, isz, { anchor: 'middle', fill: p.bg });
    c.scrim = 0.3;
    return `<g transform="rotate(${f(tilt)} ${f(cx)} ${f(cy)})">${out}</g>`;
  } });

S({ id: 'barcode', name: 'Barcode', family: 'Type', font: 'mono', about: 'The name printed as a product code, bars and all.',
  draw(c) {
    const { w, h, r, p, u } = c; let d = '', hi = '';
    const codes = Array.from(c.name || 'keyart').map((ch) => ch.codePointAt(0));
    const W = c.R * 2.2, H = c.ar >= 2.6 ? h * 0.62 : c.R * 1.25, x0 = c.fx - W / 2, y0 = c.fy - H / 2 - u * 2;
    const unit = W / 95; let x = x0, i = 0;
    while (x < x0 + W - unit) {
      const code = codes[i % codes.length], bw = unit * (1 + ((code >> (i % 3)) & 3) * 0.75), sp = unit * (1 + ((code >> ((i + 1) % 4)) & 1) * 1.2);
      const guard = i < 2 || x > x0 + W - unit * 7 || Math.abs(x - c.fx) < unit * 2.2;
      const bar = `M${f(x)} ${f(y0)}h${f(Math.min(bw, x0 + W - x))}v${f(H + (guard ? u * 3 : 0))}h${f(-Math.min(bw, x0 + W - x))}z`;
      const clearOk = c.clear(x, y0 + H * 0.2, u * 2, 1) * c.clear(x, y0 + H * 0.6, u * 2, 1) * c.clear(x, y0 + H, u * 2, 1) > 0.5;
      if (!clearOk) { x += bw + sp; i++; continue; }
      if (i % 11 === 5) hi += bar; else d += bar;
      x += bw + sp; i++;
    }
    const ls = Math.max(10, u * 3) * (c.ar >= 2.6 ? 1.2 : 1), label = word(c.name, 14);
    let out = `<path d="${d}" fill="${p.ink}"/><path d="${hi}" fill="${c.hue(0)}"${c.an('pulse', { dur: 3, o: 0.4 })}/>`;
    out += c.line('mono', label, c.fx, y0 + H + u * 3 + ls * 1.5, ls, { anchor: 'middle', fill: p.ink, track: 0.34, opacity: 0.85 });
    c.scrim = 0.4;
    return out;
  } });

S({ id: 'window', name: 'Window', family: 'Type', font: 'mono', about: 'A terminal window that has just been asked for a cover.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const W = c.ar >= 1.2 ? Math.min(w * 0.56, c.R * 2.6) : w * 0.86, H = c.ar >= 2.6 ? h * 0.92 : W * 0.66;
    const x = c.ar >= 1.2 ? (c.ax === 1 ? -W * 0.14 : w - W * 0.86) : (w - W) / 2, y = c.ar >= 2.6 ? h * 0.2 : Math.max(u * 6, c.fy - H * 0.5);
    const face = p.dark ? mix(p.bg, p.ink, 0.08) : mix(p.ink, p.bg, 0.04), fg = p.dark ? p.ink : p.bg, rr = u * 1.8, bar = u * 5;
    out += `<rect x="${f(x + u)}" y="${f(y + u * 1.6)}" width="${f(W)}" height="${f(H)}" rx="${f(rr)}" fill="${p.dark ? '#000' : p.ink}" fill-opacity=".22"/>`;
    out += `<rect x="${f(x)}" y="${f(y)}" width="${f(W)}" height="${f(H)}" rx="${f(rr)}" fill="${face}" stroke="${rgba(fg, 0.16)}" stroke-width="${f(Math.max(1, u * 0.16))}"/>`;
    [0, 1, 2].forEach((i) => { out += `<circle cx="${f(x + u * 3 + i * u * 2.6)}" cy="${f(y + bar / 2)}" r="${f(u * 0.8)}" fill="${c.hue(i)}"/>`; });
    out += `<rect x="${f(x)}" y="${f(y + bar)}" width="${f(W)}" height="${f(Math.max(1, u * 0.14))}" fill="${rgba(fg, 0.14)}"/>`;
    const ls = Math.max(10, W * 0.04), lx = x + u * 3.4; let ly = y + bar + ls * 2;
    const short = Array.from(String(c.name || 'Keyart')).slice(0, 16).join('');
    const pr = [c.hue(0), c.hue(1), c.hue(2)].sort((m, n) => contrast(n, face) - contrast(m, face))[0];
    out += c.line('mono', '$', lx, ly, ls, { fill: pr }) + c.line('mono', `keyart "${short}"`, lx + ls * 1.25, ly, ls, { fill: fg });
    const rowsN = c.ar >= 2.6 ? 3 : 6;
    for (let i = 0; i < rowsN; i++) {
      ly += ls * 1.85;
      const bw = W * r.range(0.18, 0.5);
      out += `<rect x="${f(lx)}" y="${f(ly - ls * 0.62)}" width="${f(ls * 0.7)}" height="${f(ls * 0.7)}" rx="${f(ls * 0.16)}" fill="${c.hue(i)}"/><rect x="${f(lx + ls * 1.25)}" y="${f(ly - ls * 0.5)}" width="${f(bw)}" height="${f(ls * 0.46)}" rx="${f(ls * 0.23)}" fill="${rgba(fg, 0.3 - i * 0.03)}"/>`;
    }
    ly += ls * 1.85;
    out += c.line('mono', '$', lx, ly, ls, { fill: pr }) + `<rect x="${f(lx + ls * 1.25)}" y="${f(ly - ls * 0.82)}" width="${f(ls * 0.56)}" height="${f(ls)}" fill="${fg}"${c.an('pulse', { dur: 1.1, o: 0 })}/>`;
    c.scrim = 0;
    return out;
  } });
