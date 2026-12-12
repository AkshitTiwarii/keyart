import { registerStyle as S, f } from '../core.js';
import { mix, rgba, shade } from '../color.js';

S({ id: 'vinyl', name: 'Vinyl', family: 'Classic', font: 'grotesk', about: 'A record sliding out of its sleeve.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const R = Math.min(c.R * 0.94, Math.max(c.R * 0.5, c.room(c.fx - c.R * 0.3, c.fy) * 0.8)), cx = c.fx + R * 0.34, cy = c.fy, disc = p.dark ? mix(p.bg, '#000000', 0.55) : mix(p.ink, '#000000', 0.35);
    const s = R * 2.02, sx = c.fx - R * 1.12, sy = c.fy - s / 2;
    let grooves = '';
    for (let i = 0; i < 9; i++) grooves += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * (0.46 + i * 0.058))}" fill="none" stroke="${rgba('#ffffff', i % 3 === 0 ? 0.16 : 0.07)}" stroke-width="${f(Math.max(0.6, u * 0.12))}"/>`;
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${disc}"/>${grooves}`;
    out += `<g${c.animate ? ` class="ka-spin" style="animation-duration:6s;transform-box:view-box;transform-origin:${f(cx)}px ${f(cy)}px"` : ''}><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.36)}" fill="${c.hue(1)}"/><path d="M${f(cx)} ${f(cy)}L${f(cx + R * 0.36)} ${f(cy)}A${f(R * 0.36)} ${f(R * 0.36)} 0 0 1 ${f(cx)} ${f(cy + R * 0.36)}Z" fill="${c.hue(2)}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.05)}" fill="${p.bg}"/></g>`;
    out += `<rect x="${f(sx)}" y="${f(sy)}" width="${f(s * 0.78)}" height="${f(s)}" rx="${f(u * 0.8)}" fill="${c.lin([[c.hue(0), 0], [shade(c.hue(0), -0.1), 1]], 0, 0, 1, 1)}"/>`;
    out += `<circle cx="${f(sx + s * 0.39)}" cy="${f(sy + s * 0.5)}" r="${f(s * 0.24)}" fill="none" stroke="${p.bg}" stroke-opacity=".8" stroke-width="${f(u * 0.5)}"/><circle cx="${f(sx + s * 0.39)}" cy="${f(sy + s * 0.5)}" r="${f(s * 0.14)}" fill="${p.bg}" fill-opacity=".85"/>`;
    c.scrim = 0.5;
    return out;
  } });

S({ id: 'retro', name: 'Retro', family: 'Classic', font: 'grotesk', about: 'Seventies stripes that run across and turn a corner.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '';
    const n = 4, t = Math.max(u * 3.6, h * 0.052), tb = c.tb;
    const tbR = tb.w > 1 ? (c.ax === 1 ? w - tb.x : tb.x + tb.w) : 0, tbT = tb.w > 1 ? (c.ay === 0 ? h - tb.y - tb.h : tb.y) : h;
    let X = c.ar >= 1.2 ? w * 0.72 : w * 0.7, Y = c.ar >= 2.6 ? h * 0.16 : h * 0.14;
    if (c.ax !== 0.5) X = Math.min(w * 0.95, Math.max(X, tbR + n * t + u * 3));
    if (c.ay !== 0.5 && tbR + n * t + u * 3 > w * 0.95) Y = Math.max(h * 0.03, Math.min(Y, tbT - n * t - u * 4));
    if (c.ax === 0.5 || c.ay === 0.5) c.scrim = 0.9;
    for (let i = 0; i < n; i++) {
      const y = Y + i * t, x = X - i * t, rad = Math.max(t * 0.5, t * (n + 1.2) - i * t);
      const len = c.animate ? ` stroke-dasharray="${f(w + h)}" stroke-dashoffset="0"` : '';
      out += `<path d="M${f(-t)} ${f(y)}H${f(x - rad)}A${f(rad)} ${f(rad)} 0 0 1 ${f(x)} ${f(y + rad)}V${f(h + t)}" fill="none" stroke="${i === n - 1 ? p.ink : c.hue(i)}" stroke-width="${f(t * 1.02)}"${len}/>`;
    }
    const sx = c.ax === 1 ? -1 : 1, sy = c.ay === 0 ? -1 : 1;
    return sx === 1 && sy === 1 ? out : `<g transform="translate(${sx === -1 ? w : 0} ${sy === -1 ? h : 0}) scale(${sx} ${sy})">${out}</g>`;
  } });

S({ id: 'plain', name: 'Quiet', family: 'Classic', font: 'sans', about: 'Almost nothing: a colour, a rule and the name.',
  draw(c) {
    const { w, h, r, p, u } = c;
    const m = Math.min(w, h) * 0.085, a = c.hue(0);
    let out = `<rect width="${w}" height="${h}" fill="${c.lin([[shade(p.bg, p.dark ? 0.03 : 0.012), 0], [shade(p.bg, p.dark ? -0.02 : -0.02), 1]], 0, 0, 1, 1)}"/>`;
    const d = u * 3.2, dx = c.ax === 1 ? m + d / 2 : w - m - d / 2, dy = c.ay === 0 ? h - m - d / 2 : m + d / 2;
    out += `<circle cx="${f(dx)}" cy="${f(dy)}" r="${f(d / 2)}" fill="${a}"${c.an('pulse', { dur: 3, o: 0.45 })}/>`;
    out += `<rect x="${f(c.ax === 1 ? m + d * 1.6 : m)}" y="${f(dy - Math.max(1, u * 0.14) / 2)}" width="${f(w - m * 2 - d * 1.6)}" height="${f(Math.max(1, u * 0.14))}" fill="${p.ink}" fill-opacity=".22"/>`;
    return out;
  } });

S({ id: 'duo', name: 'Duo', family: 'Classic', font: 'grotesk', about: 'Two colours split on a diagonal, with a circle that swaps them.',
  draw(c) {
    const { w, h, r, p, u } = c;
    const a = c.hue(0), right = c.ax !== 1, k = r.range(0.16, 0.3), tb = c.tb;
    let xT = right ? w * (0.5 + k) : w * (0.5 - k), xB = right ? w * (0.5 - k * 0.2) : w * (0.5 + k * 0.2);
    if (tb.w > 1 && c.ax !== 0.5) {
      // Keep the split clear of the words: find where the diagonal must sit at the text block's far corner.
      const edge = right ? tb.x + tb.w + u * 4 : tb.x - u * 4, yy = c.ay === 0 ? tb.y + tb.h : tb.y, t = yy / h;
      const at = xT + (xB - xT) * t;
      const shift = right ? Math.max(0, edge - at) : Math.min(0, edge - at);
      xT = Math.max(w * 0.08, Math.min(w * 0.96, xT + shift)); xB = Math.max(w * 0.04, Math.min(w * 0.94, xB + shift));
    }
    const poly = right ? `M${f(xT)} 0H${w}V${h}H${f(xB)}Z` : `M0 0H${f(xT)}L${f(xB)} ${h}H0Z`;
    const cy = c.ar >= 2.6 ? h * 0.5 : c.fy, cx0 = xT + (xB - xT) * (cy / h);
    const id = c.id(), R = Math.min(c.R * 0.62, Math.max(u * 6, c.room(cx0, cy))), cx = cx0;
    c.def(`<clipPath id="${id}"><path d="${poly}"/></clipPath>`);
    let out = `<path d="${poly}" fill="${a}"/>`;
    out += `<g${c.an('breathe', { dur: 8, s: 1.05 })}><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${a}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${p.bg}" clip-path="url(#${id})"/></g>`;
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.3)}" fill="${c.hue(1)}"/>`;
    c.scrim = c.ay === 0.5 && c.ax === 0.5 ? 0.9 : 0;
    return out;
  } });

S({ id: 'frame', name: 'Frame', family: 'Classic', font: 'serif', layout: 'center', about: 'A ruled border with corner marks, like a title page.',
  draw(c) {
    const { w, h, r, p, u } = c;
    const m = Math.min(w, h) * 0.055, g = u * 1.2, a = c.hue(0), sw = Math.max(1, u * 0.22);
    let out = `<rect x="${f(m)}" y="${f(m)}" width="${f(w - m * 2)}" height="${f(h - m * 2)}" fill="none" stroke="${p.ink}" stroke-opacity=".8" stroke-width="${f(sw)}"/><rect x="${f(m + g)}" y="${f(m + g)}" width="${f(w - (m + g) * 2)}" height="${f(h - (m + g) * 2)}" fill="none" stroke="${a}" stroke-width="${f(sw * 0.7)}"/>`;
    const L = u * 6;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const x = sx === 1 ? m + g * 2.4 : w - m - g * 2.4, y = sy === 1 ? m + g * 2.4 : h - m - g * 2.4;
      out += `<path d="M${f(x)} ${f(y + sy * L)}V${f(y)}H${f(x + sx * L)}" fill="none" stroke="${p.ink}" stroke-width="${f(sw * 1.4)}"/><circle cx="${f(x + sx * L * 0.42)}" cy="${f(y + sy * L * 0.42)}" r="${f(u * 0.7)}" fill="${a}"${c.an('pulse', { dur: 3, o: 0.4 })}/>`;
    }
    if (c.tb.w > 1 && c.ay === 0.5) {
      const y1 = c.tb.y - u * 5, y2 = c.tb.y + c.tb.h + u * 5, dm = u * 1.1;
      for (const y of [y1, y2]) if (y > m + g * 4 && y < h - m - g * 4) out += `<path d="M${f(w / 2 - u * 14)} ${f(y)}H${f(w / 2 - dm * 2)}M${f(w / 2 + dm * 2)} ${f(y)}H${f(w / 2 + u * 14)}" stroke="${p.ink}" stroke-opacity=".5" stroke-width="${f(sw)}"/><path d="M${f(w / 2)} ${f(y - dm)}L${f(w / 2 + dm)} ${f(y)}L${f(w / 2)} ${f(y + dm)}L${f(w / 2 - dm)} ${f(y)}Z" fill="${a}"/>`;
    }
    return out;
  } });

S({ id: 'moon', name: 'Moon', family: 'Classic', font: 'serif', prefers: 'dark', about: 'A crescent and a few stars over a quiet sky.',
  draw(c) {
    const { w, h, r, p, u } = c; let out = '', stars = '';
    out += `<rect width="${w}" height="${h}" fill="${c.lin([[p.bg, 0], [mix(p.bg, c.hue(0), 0.2), 1]])}"/>`;
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h * 0.9, rr = u * r.range(0.1, 0.34); stars += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`; }
    out += `<path d="${stars}" fill="${p.ink}" fill-opacity=".7"${c.an('pulse', { dur: 4, o: 0.35 })}/>`;
    const R = c.R * 0.6, cx = c.fx, cy = c.fy - R * 0.1, id = c.id();
    c.def(`<mask id="${id}"><rect x="${f(cx - R * 1.2)}" y="${f(cy - R * 1.2)}" width="${f(R * 2.4)}" height="${f(R * 2.4)}" fill="#fff"/><circle cx="${f(cx + R * 0.46)}" cy="${f(cy - R * 0.3)}" r="${f(R * 0.86)}" fill="#000"/></mask>`);
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 1.9)}" fill="${c.rad([[c.hue(1), 0, 0.2], [c.hue(1), 1, 0]])}"/>`;
    out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${c.lin([[shade(c.hue(1), 0.12), 0], [c.hue(1), 1]], 0, 0, 1, 1)}" mask="url(#${id})"/>`;
    for (let i = 0; i < 4; i++) {
      const x = cx + r.range(-1.6, 1.6) * R, y = cy + r.range(-1.3, 1.3) * R, s = u * r.range(0.9, 1.8);
      if (c.clear(x, y, u * 4, 1) < 0.5 || Math.hypot(x - cx, y - cy) < R * 1.15) continue;
      out += `<path d="M${f(x)} ${f(y - s * 1.7)}Q${f(x)} ${f(y)} ${f(x + s * 1.7)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + s * 1.7)}Q${f(x)} ${f(y)} ${f(x - s * 1.7)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - s * 1.7)}Z" fill="${p.ink}"${c.an('pulse', { dur: 2 + i, delay: i, o: 0.2 })}/>`;
    }
    c.scrim = 0.4;
    return out;
  } });

S({ id: 'stack', name: 'Stack', family: 'Classic', font: 'sans', about: 'A loose pile of cards, the top one catching the light.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const W = Math.min(c.R * 1.5, Math.max(c.R * 0.7, c.room(c.fx, c.fy) * 1.25)), H = W * 0.66, n = 4;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), rot = -16 + t * 26 + r.range(-3, 3), dx = (t - 0.5) * c.R * 0.5, dy = (0.5 - t) * c.R * 0.36;
      const col = c.hue(n - 1 - i), x = c.fx - W / 2 + dx, y = c.fy - H / 2 + dy;
      out += `<g transform="rotate(${f(rot)} ${f(c.fx + dx)} ${f(c.fy + dy)})"><g${c.an('drift', { dur: 6 + i * 1.5, delay: i, x: 0, y: -8 - i * 3 })}><rect x="${f(x + u * 0.6)}" y="${f(y + u * 1.1)}" width="${f(W)}" height="${f(H)}" rx="${f(u * 2)}" fill="#000" fill-opacity=".14"/><rect x="${f(x)}" y="${f(y)}" width="${f(W)}" height="${f(H)}" rx="${f(u * 2)}" fill="${c.lin([[shade(col, 0.05), 0], [shade(col, -0.08), 1]], 0, 0, 1, 1)}"/>`;
      if (i === n - 1) out += `<circle cx="${f(x + u * 5)}" cy="${f(y + u * 5)}" r="${f(u * 1.8)}" fill="${p.bg}" fill-opacity=".9"/><rect x="${f(x + u * 3.2)}" y="${f(y + H - u * 7.4)}" width="${f(W * 0.5)}" height="${f(u * 1.5)}" rx="${f(u * 0.75)}" fill="${p.bg}" fill-opacity=".85"/><rect x="${f(x + u * 3.2)}" y="${f(y + H - u * 4.6)}" width="${f(W * 0.3)}" height="${f(u * 1.5)}" rx="${f(u * 0.75)}" fill="${p.bg}" fill-opacity=".5"/>`;
      out += '</g></g>';
    }
    c.scrim = 0.3;
    return out;
  } });

S({ id: 'swatch', name: 'Swatch', family: 'Classic', font: 'mono', about: 'Colour chips fanned out from one corner pin.',
  draw(c) {
    const { r, p, u } = c; let out = '';
    const k = Math.min(1, Math.max(0.55, c.room(c.fx, c.fy) / (c.R * 0.95)));
    const W = c.R * 0.62 * k, H = c.R * 1.7 * k, n = 5, px = c.fx - c.R * 0.1 * k, py = c.fy + c.R * 0.78 * k;
    const cols = [c.hue(0), c.hue(1), c.hue(2), p.ink, mix(c.hue(0), c.hue(1), 0.5)];
    for (let i = 0; i < n; i++) {
      const rot = -46 + i * 24 + r.range(-2, 2), col = cols[i];
      out += `<g transform="rotate(${f(rot)} ${f(px)} ${f(py)})"><g${c.an('drift', { dur: 5 + i, delay: i * 0.6, x: 0, y: -6 })}><rect x="${f(px - W / 2 + u * 0.5)}" y="${f(py - H + W * 0.3 + u * 0.8)}" width="${f(W)}" height="${f(H)}" rx="${f(u * 1.4)}" fill="#000" fill-opacity=".12"/><rect x="${f(px - W / 2)}" y="${f(py - H + W * 0.3)}" width="${f(W)}" height="${f(H)}" rx="${f(u * 1.4)}" fill="${p.dark ? mix(p.bg, p.ink, 0.92) : '#ffffff'}"/><rect x="${f(px - W / 2 + u * 0.8)}" y="${f(py - H + W * 0.3 + u * 0.8)}" width="${f(W - u * 1.6)}" height="${f(H * 0.66)}" rx="${f(u * 0.8)}" fill="${col}"/>${c.line('mono', col.toUpperCase(), px - W / 2 + u * 1.2, py - H + W * 0.3 + H * 0.66 + u * 4, Math.max(7, u * 1.7), { fill: '#1c1c22' })}</g></g>`;
    }
    out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(u * 1.3)}" fill="${p.dark ? p.bg : p.ink}"/>`;
    c.scrim = 0.5;
    return out;
  } });
