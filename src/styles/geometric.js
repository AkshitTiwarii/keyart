import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, rgba, shade } from '../color.js';

S({ id: 'bauhaus', name: 'Bauhaus', family: 'Geometric', font: 'grotesk', about: 'Quarter circles, squares and discs on a strict grid.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const rows = c.ar >= 2.6 ? 3 : c.ar >= 1.2 ? 5 : Math.round(5 / c.ar) + 1;
    const s = h / rows, cols = Math.ceil(w / s);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * s, y = j * s, cx = x + s / 2, cy = y + s / 2;
      const d = Math.hypot(cx - c.fx, cy - c.fy) / (c.R * 1.5);
      if (c.clear(cx, cy, s * 0.6, 1) < 0.5 || r() < d * 0.75 - 0.08) { r(); r(); continue; }
      const col = c.col(r.int(0, 3)), k = r.int(0, 6), q = r.int(0, 3);
      const corners = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
      const [ox, oy] = corners[q];
      const [ax, ay] = corners[(q + 1) % 4], [bx, by] = corners[(q + 3) % 4];
      if (k <= 2) out += `<path d="M${f(ox)} ${f(oy)}L${f(ax)} ${f(ay)}A${f(s)} ${f(s)} 0 0 1 ${f(bx)} ${f(by)}Z" fill="${col}"/>`;
      else if (k === 3) out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(s * 0.5)}" fill="${col}"/>`;
      else if (k === 4) out += `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" fill="${col}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(s * 0.22)}" fill="${p.bg}"/>`;
      else if (k === 5) out += `<path d="M${f(ox)} ${f(oy)}L${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}Z" fill="${col}"/>`;
      else out += `<path d="M${f(x)} ${f(cy)}A${f(s / 2)} ${f(s / 2)} 0 0 1 ${f(x + s)} ${f(cy)}Z" fill="${col}" transform="rotate(${q * 90} ${f(cx)} ${f(cy)})"/>`;
    }
    return out;
  } });

S({ id: 'truchet', name: 'Truchet', family: 'Geometric', font: 'sans', about: 'Arcs that link from tile to tile into endless paths.',
  draw(c) {
    const { w, h, r, p, u } = c;
    const s = Math.max(h / (c.ar >= 2.6 ? 4 : 7), w / 16), cols = Math.ceil(w / s), rows = Math.ceil(h / s);
    const d = ['', ''];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * s, y = j * s, flip = r.bool(), which = r.bool(0.22) ? 1 : 0;
      if (c.clear(x + s / 2, y + s / 2, s * 0.4, 1) < 0.5) continue;
      const fade = Math.hypot(x + s / 2 - c.fx, y + s / 2 - c.fy) / (c.R * 2.4);
      if (r() < fade - 0.25) continue;
      const hlf = s / 2;
      d[which] += flip
        ? `M${f(x + hlf)} ${f(y)}A${f(hlf)} ${f(hlf)} 0 0 1 ${f(x)} ${f(y + hlf)}M${f(x + s)} ${f(y + hlf)}A${f(hlf)} ${f(hlf)} 0 0 0 ${f(x + hlf)} ${f(y + s)}`
        : `M${f(x + hlf)} ${f(y)}A${f(hlf)} ${f(hlf)} 0 0 0 ${f(x + s)} ${f(y + hlf)}M${f(x)} ${f(y + hlf)}A${f(hlf)} ${f(hlf)} 0 0 1 ${f(x + hlf)} ${f(y + s)}`;
    }
    const sw = s * 0.2;
    return `<path d="${d[0]}" fill="none" stroke="${mix(c.hue(0), p.bg, 0.1)}" stroke-width="${f(sw)}" stroke-linecap="round"/><path d="${d[1]}" fill="none" stroke="${c.hue(1)}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
  } });

S({ id: 'facets', name: 'Facets', family: 'Geometric', font: 'grotesk', about: 'A field of cut triangles, like light through crystal.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const s = Math.max(h / 5, w / 11), cols = Math.ceil(w / s) + 1, rows = Math.ceil(h / s) + 1;
    const pt = [];
    for (let j = 0; j <= rows; j++) { pt.push([]); for (let i = 0; i <= cols; i++) pt[j].push([i * s + (i && i < cols ? r.range(-0.36, 0.36) * s : 0), j * s + (j && j < rows ? r.range(-0.36, 0.36) * s : 0)]); }
    const a = c.hue(0), b = c.hue(1), d = c.hue(2);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const q = [pt[j][i], pt[j][i + 1], pt[j + 1][i + 1], pt[j + 1][i]];
      const tris = r.bool() ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]];
      for (const t of tris) {
        const mx = (t[0][0] + t[1][0] + t[2][0]) / 3 / w, my = (t[0][1] + t[1][1] + t[2][1]) / 3 / h;
        const base = mix(mix(a, b, Math.min(1, Math.max(0, mx))), d, Math.min(1, Math.max(0, my)) * 0.55);
        out += `<path d="M${f(t[0][0])} ${f(t[0][1])}L${f(t[1][0])} ${f(t[1][1])}L${f(t[2][0])} ${f(t[2][1])}Z" fill="${shade(mix(base, p.bg, 0.22), r.range(-0.07, 0.07))}"/>`;
      }
    }
    c.surface = mix(mix(a, d, 0.4), p.bg, 0.25); c.scrim = 0.66;
    return `<g stroke-linejoin="round">${out}</g>`;
  } });

S({ id: 'mondrian', name: 'Blocks', family: 'Geometric', font: 'sans', about: 'Rectangles split again and again, with a few filled in.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const gap = u * 1.1;
    const X0 = c.ax === 0.5 ? gap * 2 : c.ax === 0 ? Math.max(c.tb.x + c.tb.w + u * 6, w * 0.42) : gap * 2;
    const X1 = c.ax === 1 ? Math.min(c.tb.x - u * 6, w * 0.58) : w - gap * 2;
    const rects = [];
    const split = (x, y, ww, hh, d) => {
      if (d <= 0 || (ww < u * 22 && hh < u * 22) || (d < 3 && r.bool(0.2))) { rects.push([x, y, ww, hh]); return; }
      const vertical = ww > hh * 1.15 ? true : hh > ww * 1.15 ? false : r.bool();
      const t = r.range(0.34, 0.66);
      if (vertical) { split(x, y, ww * t, hh, d - 1); split(x + ww * t, y, ww * (1 - t), hh, d - 1); }
      else { split(x, y, ww, hh * t, d - 1); split(x, y + hh * t, ww, hh * (1 - t), d - 1); }
    };
    split(X0, gap * 2, X1 - X0, h - gap * 4, 4);
    rects.forEach(([x, y, ww, hh], i) => {
      if (c.clear(x + ww / 2, y + hh / 2, 0, 1) < 0.5 && c.ax === 0.5) return;
      const k = r();
      const fill = k < 0.5 ? c.col(r.int(0, 3)) : k < 0.72 ? mix(p.bg, p.ink, 0.08) : 'none';
      out += `<rect x="${f(x + gap / 2)}" y="${f(y + gap / 2)}" width="${f(Math.max(1, ww - gap))}" height="${f(Math.max(1, hh - gap))}" rx="${f(u * 0.9)}" fill="${fill}"${fill === 'none' ? ` stroke="${mix(p.bg, p.ink, 0.25)}" stroke-width="${f(Math.max(1, u * 0.22))}"` : ''}/>`;
    });
    return out;
  } });

S({ id: 'orbit', name: 'Orbit', family: 'Geometric', font: 'sans', about: 'Small bodies circling a centre on tilted paths.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const n = 6, tilt = r.range(-28, 28);
    out += `<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(c.R * 0.9)}" fill="${c.rad([[c.hue(0), 0, 0.3], [c.hue(0), 1, 0]])}"/>`;
    out += `<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(c.R * 0.13)}" fill="${c.hue(0)}"/>`;
    for (let i = 1; i <= n; i++) {
      const rx = c.R * (0.24 + i * 0.2), ry = rx * 0.42;
      const a = r.range(0, Math.PI * 2), pr = u * r.range(0.9, 2.4);
      out += `<g transform="rotate(${f(tilt)} ${f(c.fx)} ${f(c.fy)})"><ellipse cx="${f(c.fx)}" cy="${f(c.fy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${mix(p.ink, p.bg, 0.62)}" stroke-width="${f(Math.max(0.8, u * 0.16))}"/>`;
      out += `<g${c.an('pulse', { dur: r.range(3, 6), delay: i, o: 0.4 })}><circle cx="${f(c.fx + Math.cos(a) * rx)}" cy="${f(c.fy + Math.sin(a) * ry)}" r="${f(pr)}" fill="${c.col(i)}"/></g></g>`;
    }
    c.scrim = 0.5;
    return out;
  } });

S({ id: 'rings', name: 'Rings', family: 'Geometric', font: 'serif', about: 'Fine circles that overlap like ripples meeting.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const centres = [[c.fx - c.R * 0.35, c.fy], [c.fx + c.R * 0.35, c.fy - c.R * 0.12], [c.fx, c.fy + c.R * 0.4]];
    centres.forEach(([x, y], k) => {
      const n = 9;
      for (let i = 1; i <= n; i++) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f((c.R * 1.05 * i) / n)}" fill="none" stroke="${c.hue(k)}" stroke-width="${f(Math.max(0.8, u * 0.2))}" stroke-opacity="${f(0.9 - i * 0.055, 2)}"${c.an('pulse', { dur: 5, delay: i * 0.4 + k, o: 0.3 })}/>`;
    });
    c.scrim = 0.6;
    return out;
  } });

S({ id: 'steps', name: 'Steps', family: 'Geometric', font: 'grotesk', about: 'A staircase of bars climbing toward the corner.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const n = c.ar >= 2.6 ? 9 : 7;
    const right = c.ax !== 1;
    const span = c.ar >= 1.2 ? w * 0.5 : w * 0.86, bw = span / n;
    const top = c.ay === 0;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n;
      const bh = h * (0.14 + 0.72 * Math.pow(t, 1.25)) * r.range(0.93, 1.04);
      const x = right ? w - span + i * bw : span - (i + 1) * bw;
      const col = mix(c.hue(0), c.hue(1), t);
      out += `<rect x="${f(x)}" y="${f(top ? 0 : h - bh)}" width="${f(bw + 0.6)}" height="${f(bh)}" fill="${c.lin(top ? [[col, 0, 1], [mix(col, p.bg, 0.55), 1, 1]] : [[col, 0, 1], [mix(col, p.bg, 0.6), 1, 1]])}"/>`;
    }
    c.scrim = c.ar < 1.2 ? 0.7 : 0.25;
    return out;
  } });

S({ id: 'quilt', name: 'Quilt', family: 'Geometric', font: 'serif', about: 'Half-square triangles pieced together like patchwork.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const rows = c.ar >= 2.6 ? 3 : c.ar >= 1.2 ? 5 : Math.round(5 / c.ar) + 1, s = h / rows, cols = Math.ceil(w / s);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * s, y = j * s, cx = x + s / 2, cy = y + s / 2;
      const d = Math.hypot(cx - c.fx, cy - c.fy) / (c.R * 1.7);
      const q = r.int(0, 3), a = c.col(r.int(0, 3)), b = c.col(r.int(0, 3));
      if (c.clear(cx, cy, s * 0.6, 1) < 0.5 || r() < d * 0.7 - 0.1) continue;
      const P = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
      out += `<rect x="${f(x)}" y="${f(y)}" width="${f(s + 0.5)}" height="${f(s + 0.5)}" fill="${mix(a, p.bg, 0.55)}"/><path d="M${f(P[q][0])} ${f(P[q][1])}L${f(P[(q + 1) % 4][0])} ${f(P[(q + 1) % 4][1])}L${f(P[(q + 2) % 4][0])} ${f(P[(q + 2) % 4][1])}Z" fill="${b}"/>`;
    }
    return out;
  } });

S({ id: 'arcs', name: 'Arcs', family: 'Geometric', font: 'grotesk', about: 'Bold bands sweeping round one corner like a rainbow.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    const cx = c.ax === 1 ? 0 : w, cy = c.ay === 0 ? h : 0;
    const n = 6, R = Math.min(Math.max(w, h) * 0.62, c.R * 2.5), band = R / (n + 1.2);
    for (let i = n; i >= 1; i--) {
      const col = i % 2 ? c.hue(Math.floor(i / 2)) : mix(c.hue(Math.floor(i / 2)), p.bg, 0.5);
      out += `<circle cx="${cx}" cy="${cy}" r="${f(band * (i + 0.6))}" fill="${col}"${c.an('breathe', { dur: 8, delay: i * 0.7, s: 1.03 })}/>`;
    }
    out += `<circle cx="${cx}" cy="${cy}" r="${f(band * 0.6)}" fill="${p.bg}"/>`;
    return out;
  } });

S({ id: 'petals', name: 'Petals', family: 'Geometric', font: 'italic', about: 'A flower built by turning one soft shape round a centre.',
  draw(c) {
    const { r, p } = c; let out = '';
    const n = r.int(8, 14), R = c.R * 1.05;
    for (let k = 0; k < 2; k++) {
      const rr = R * (k ? 0.58 : 1), col = c.hue(k), off = k ? 180 / n : 0;
      let g = '';
      for (let i = 0; i < n; i++) g += `<ellipse cx="${f(c.fx)}" cy="${f(c.fy - rr * 0.5)}" rx="${f(rr * 0.2)}" ry="${f(rr * 0.5)}" transform="rotate(${f((360 / n) * i + off)} ${f(c.fx)} ${f(c.fy)})"/>`;
      out += `<g fill="${col}" fill-opacity="${k ? 0.9 : 0.55}"${c.an('spin', { dur: k ? 90 : 140, reverse: !!k })}>${g}</g>`;
    }
    out += `<circle cx="${f(c.fx)}" cy="${f(c.fy)}" r="${f(R * 0.1)}" fill="${c.hue(2)}"/>`;
    c.scrim = 0.4;
    return out;
  } });

S({ id: 'shards', name: 'Shards', family: 'Geometric', font: 'grotesk', about: 'A few large translucent triangles laid over each other.',
  draw(c) {
    const { w, h, r, p } = c; let out = '';
    for (let i = 0; i < 6; i++) {
      const col = c.hue(i);
      const a0 = r.range(0, Math.PI * 2);
      const P = [0, 1, 2].map((k) => { const a = a0 + k * 2.1 + r.range(-0.5, 0.5), d = c.R * r.range(0.7, 1.9); return [c.fx + Math.cos(a) * d, c.fy + Math.sin(a) * d * 0.9]; });
      out += `<path d="M${P.map((q) => f(q[0]) + ' ' + f(q[1])).join('L')}Z" fill="${c.lin([[col, 0, 0.92], [col, 1, 0.4]], r(), 0, r(), 1)}"${c.an('drift', { dur: r.range(10, 18), delay: i * 1.5, x: r.range(-30, 30), y: r.range(-20, 20) })}/>`;
    }
    c.scrim = 0.66;
    return out;
  } });

S({ id: 'capsules', name: 'Capsules', family: 'Geometric', font: 'sans', about: 'Rounded bars set on a diagonal, as if in motion.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const th = Math.max(u * 5.4, h / 9), gap = th * 0.42, ang = -34;
    const rows = Math.ceil((Math.hypot(w, h) * 1.1) / (th + gap));
    let g = '';
    for (let j = 0; j < rows; j++) {
      let x = -w * 0.6 + r.range(0, th * 3);
      const y = -h * 0.6 + j * (th + gap);
      while (x < w * 1.5) {
        const len = th * r.range(1, 5.5);
        const k = r();
        const col = k < 0.62 ? c.col(r.int(0, 3)) : null;
        const mx = x + len / 2 - c.fx, my = y + th / 2 - c.fy, ca = Math.cos((ang * Math.PI) / 180), sa = Math.sin((ang * Math.PI) / 180);
        const qx = c.fx + mx * ca - my * sa, qy = c.fy + mx * sa + my * ca;
        if (qx < -len || qx > w + len || qy < -len || qy > h + len || c.clear(qx, qy, len * 0.5 + u * 3, 1) < 0.5) { x += len + gap; continue; }
        if (col) g += `<rect x="${f(x)}" y="${f(y)}" width="${f(len)}" height="${f(th)}" rx="${f(th / 2)}" fill="${col}" fill-opacity="${f(r.range(0.72, 1), 2)}"/>`;
        else if (k < 0.8) g += `<rect x="${f(x)}" y="${f(y)}" width="${f(len)}" height="${f(th)}" rx="${f(th / 2)}" fill="none" stroke="${mix(p.ink, p.bg, 0.6)}" stroke-width="${f(Math.max(1, u * 0.2))}"/>`;
        x += len + gap;
      }
    }
    out = `<g transform="rotate(${ang} ${f(c.fx)} ${f(c.fy)})"${c.an('drift', { dur: 16, x: 26, y: 0 })}>${g}</g>`;
    return out;
  } });

S({ id: 'isometric', name: 'Cubes', family: 'Geometric', font: 'sans', about: 'Stacked cubes drawn on an isometric grid.',
  draw(c) {
    const { r, p } = c; let out = '';
    const s = c.R * 0.3, dx = s * 0.866, dy = s * 0.5;
    const cube = (x, y, col) => {
      const top = shade(col, 0.1), left = col, right = shade(col, -0.13);
      return `<path d="M${f(x)} ${f(y - s)}L${f(x + dx)} ${f(y - dy)}L${f(x)} ${f(y)}L${f(x - dx)} ${f(y - dy)}Z" fill="${top}"/><path d="M${f(x - dx)} ${f(y - dy)}L${f(x)} ${f(y)}L${f(x)} ${f(y + s)}L${f(x - dx)} ${f(y + dy)}Z" fill="${left}"/><path d="M${f(x + dx)} ${f(y - dy)}L${f(x)} ${f(y)}L${f(x)} ${f(y + s)}L${f(x + dx)} ${f(y + dy)}Z" fill="${right}"/>`;
    };
    const cells = [];
    for (let gx = -3; gx <= 3; gx++) for (let gy = -3; gy <= 3; gy++) {
      const hgt = Math.max(0, Math.round(3.2 - Math.hypot(gx, gy) * 0.9 + r.range(-1, 1.4)));
      for (let z = 0; z < hgt; z++) cells.push([gx, gy, z]);
    }
    cells.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
    for (const [gx, gy, z] of cells) {
      const x = c.fx + (gx - gy) * dx, y = c.fy + c.R * 0.42 + (gx + gy) * dy - z * s;
      if (c.clear(x, y, s, 1) < 0.5) continue;
      out += cube(x, y, mix(c.hue(z), c.hue(z + 1), ((gx + gy + 6) % 5) / 5));
    }
    c.scrim = 0.3;
    return out;
  } });
