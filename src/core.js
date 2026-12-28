import { hash, rng, noise2 } from './rng.js';
import * as color from './color.js';
import { resolvePalette, palettes } from './palettes.js';
import { resolveSize, sizes } from './sizes.js';
import { registerFont, getFont, fit, line, widthOf, fontList } from './text.js';

export { palettes, sizes, registerFont, color };

const styleMap = new Map();
export const styles = [];
export function registerStyle(s) {
  if (!styleMap.has(s.id)) styles.push({ id: s.id, name: s.name, family: s.family, about: s.about });
  styleMap.set(s.id, s);
}
export const fonts = () => fontList();

export const layouts = [
  { id: 'bottom-left', name: 'Bottom left', ax: 0, ay: 1 },
  { id: 'top-left', name: 'Top left', ax: 0, ay: 0 },
  { id: 'middle-left', name: 'Middle left', ax: 0, ay: 0.5 },
  { id: 'center', name: 'Center', ax: 0.5, ay: 0.5 },
  { id: 'bottom-center', name: 'Bottom center', ax: 0.5, ay: 1 },
  { id: 'bottom-right', name: 'Bottom right', ax: 1, ay: 1 },
  { id: 'top-right', name: 'Top right', ax: 1, ay: 0 },
];
const layoutMap = new Map(layouts.map((l) => [l.id, l]));

export const f = (v, d = 1) => { const k = 10 ** d; const n = Math.round(v * k) / k; return String(Object.is(n, -0) ? 0 : n); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// A closed, smooth curve through a ring of points.
export function blob(pts, tension = 1) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const k = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
// An open, smooth curve through points.
export function curve(pts, tension = 1) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const k = tension / 6;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

const CSS = `@keyframes ka-drift{to{transform:translate(var(--x,20px),var(--y,-12px))}}@keyframes ka-spin{to{transform:rotate(360deg)}}@keyframes ka-pulse{50%{opacity:var(--o,.35)}}@keyframes ka-dash{to{stroke-dashoffset:var(--d,-200)}}@keyframes ka-breathe{50%{transform:scale(var(--s,1.06))}}@keyframes ka-slide{to{transform:translateX(var(--x,-100px))}}.ka-drift{animation:ka-drift 14s ease-in-out infinite alternate}.ka-spin{animation:ka-spin 80s linear infinite;transform-box:fill-box;transform-origin:center}.ka-pulse{animation:ka-pulse 4s ease-in-out infinite}.ka-dash{animation:ka-dash 20s linear infinite}.ka-breathe{animation:ka-breathe 9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.ka-slide{animation:ka-slide 18s linear infinite}@media (prefers-reduced-motion:reduce){.ka-drift,.ka-spin,.ka-pulse,.ka-dash,.ka-breathe,.ka-slide{animation:none}}`;

const bool = (v, d) => (v == null ? d : v === true || v === 'true' || v === '1' || v === 1 || v === '');

// Works out every choice for a cover without drawing it.
export function describe(name, o = {}) {
  name = String(name ?? '');
  const remix = Math.max(0, Math.floor(+o.remix || 0));
  const seed = name.trim().toLowerCase() + (remix ? '#' + remix : '');
  const { w, h } = resolveSize(o);
  let style = styleMap.get(o.variant);
  if (!style) {
    const pool = [...styleMap.values()].filter((s) => !s.manual);
    style = pool[hash('style:' + seed) % pool.length];
  }
  let pool = palettes;
  if (!o.palette || o.palette === 'auto') {
    if (style.prefers === 'dark') pool = palettes.filter((p) => p.dark);
    else if (style.prefers === 'light') pool = palettes.filter((p) => !p.dark);
  }
  const pal = o.palette && o.palette !== 'auto' ? resolvePalette(o.palette, 0) : pool[hash('palette:' + seed) % pool.length];
  const layout = layoutMap.get(o.layout) || layoutMap.get(style.layout) || layouts[0];
  const font = getFont(fontList().some((x) => x.id === o.font) ? o.font : style.font || 'sans');
  return {
    name, seed, remix, width: w, height: h,
    variant: style.id, palette: pal.id, layout: layout.id, font: font.id,
    title: o.title != null ? String(o.title) : name,
    subtitle: o.subtitle ? String(o.subtitle) : '',
    kicker: o.kicker ? String(o.kicker) : '',
    animate: bool(o.animate, false), grain: bool(o.grain, true), text: bool(o.text, true),
    caps: o.caps != null ? bool(o.caps, false) : !!style.caps || font.id === 'poster',
    radius: Math.max(0, +o.radius || 0),
    _style: style, _pal: pal, _layout: layout, _font: font,
  };
}

function typeset(plan, w, h) {
  const { _layout: lay, _font: font } = plan;
  const md = Math.min(w, h), ar = w / h;
  const m = ar >= 2.6 ? h * 0.17 : Math.max(md * 0.085, 14);
  const title = plan.caps ? plan.title.toUpperCase() : plan.title;
  const scale = font.id === 'poster' ? 1.34 : font.id === 'mono' ? 0.8 : font.id === 'serif' || font.id === 'italic' ? 1.14 : 1;
  const max = (ar >= 2.6 ? h * 0.3 : ar >= 1.2 ? Math.min(h * 0.19, w * 0.098) : w * 0.128) * scale;
  const boxW = lay.ax === 0.5 ? w - m * 2.6 : ar >= 1.2 ? w * 0.6 : w - m * 2;
  const boxH = ar >= 2.6 ? h * 0.56 : ar >= 1.2 ? h * 0.5 : h * 0.34;
  const t = plan.text && title.trim() ? fit(font, title, { w: boxW, h: boxH }, { max, min: md * 0.03, lines: ar >= 2.6 ? 2 : 3, lead: font.id === 'poster' ? 1.08 : 1.02 }) : { size: 0, lines: [], width: 0, height: 0, lead: 1 };
  const subFont = getFont(font.kind === 'mono' ? 'mono' : 'sans');
  const subSize = Math.max(md * 0.036, Math.min(md * 0.052, t.size * 0.3 || md * 0.045)) * (ar >= 2.6 ? 1.25 : 1);
  const sub = plan.text && plan.subtitle ? fit(subFont, plan.subtitle, { w: Math.min(boxW, w * 0.56 + m), h: subSize * 2.7 }, { max: subSize, min: subSize * 0.7, lines: 2, lead: 1.32, track: -0.01 }) : null;
  const kickFont = getFont('mono');
  const kickSize = Math.max(10, md * 0.033 * (ar >= 2.6 ? 1.45 : 1));
  const kick = plan.text && plan.kicker ? plan.kicker.toUpperCase() : '';
  const cap = font.cap / 1000;
  const kickH = kick ? kickSize + t.size * 0.26 + kickSize * 0.4 : 0;
  const titleH = t.lines.length ? cap * t.size + (t.lines.length - 1) * t.size * t.lead : 0;
  const subGap = sub ? Math.max(t.size * 0.3, subSize * 0.9) : 0;
  const subH = sub ? sub.lines.length * sub.size * sub.lead - sub.size * 0.32 : 0;
  const bh = kickH + titleH + subGap + subH;
  const kickW = kick ? widthOf(kickFont, kick, 0.14) * kickSize + kickSize * 2.2 : 0;
  const bw = Math.max(t.width, sub ? sub.width : 0, kickW, 1);
  const top = lay.ay === 0 ? m : lay.ay === 1 ? h - m - bh : (h - bh) / 2;
  const x = lay.ax === 0 ? m : lay.ax === 1 ? w - m : w / 2;
  const anchor = lay.ax === 0 ? 'start' : lay.ax === 1 ? 'end' : 'middle';
  const left = lay.ax === 0 ? m : lay.ax === 1 ? w - m - bw : (w - bw) / 2;
  return { font, subFont, kickFont, t, sub, kick, kickSize, kickH, titleH, subGap, cap, x, top, anchor, m, tb: { x: left, y: top, w: bw, h: bh } };
}

function drawText(ts, ctx) {
  if (!ts.t.lines.length && !ts.sub && !ts.kick) return '';
  const { font, t, x, anchor } = ts;
  const surface = ctx.surface;
  const pal = ctx.p;
  const ink = ctx.ink || (color.contrast(surface, pal.ink) >= 4.5 ? pal.ink : color.readable(surface, [pal.ink, pal.bg, '#ffffff', '#0b0b0f']));
  const soft = color.mix(ink, surface, 0.28);
  let accent = ctx.accent || pal.c.find((c) => color.contrast(surface, c) >= 3 && c !== ink) || ink;
  let y = ts.top, out = '';
  if (ts.kick) {
    const ks = ts.kickSize, bar = ks * 1.5;
    const kw = widthOf(ts.kickFont, ts.kick, 0.14) * ks;
    const total = bar + ks * 0.7 + kw;
    const kx = anchor === 'start' ? x : anchor === 'end' ? x - total : x - total / 2;
    out += `<rect x="${f(kx)}" y="${f(y + ks * 0.32)}" width="${f(bar)}" height="${f(Math.max(1.5, ks * 0.14))}" fill="${accent}"/>`;
    out += line(ts.kickFont, ts.kick, kx + bar + ks * 0.7, y + ks * 0.74, ks, { track: 0.14, fill: soft, defs: ctx.glyphs });
    y += ts.kickH;
  }
  if (t.lines.length) {
    let by = y + ts.cap * t.size;
    for (const ln of t.lines) {
      out += line(font, ln, x, by, t.size, { anchor, fill: ink, defs: ctx.glyphs, track: t.track });
      by += t.size * t.lead;
    }
    y += ts.titleH + ts.subGap;
  }
  if (ts.sub) {
    let by = y + ts.sub.size * 0.74;
    for (const ln of ts.sub.lines) {
      out += line(ts.subFont, ln, x, by, ts.sub.size, { anchor, fill: soft, defs: ctx.glyphs, track: -0.01 });
      by += ts.sub.size * ts.sub.lead;
    }
  }
  return `<g>${out}</g>`;
}

// Draws a cover and returns it as an SVG string.
/** Generate a repeatable SVG cover from a title.
 * @see https://akshittiwari.cv
 * @author Akshit Tiwari
 */
export function keyart(name, o = {}) {
  const plan = describe(name, o);
  const { width: w, height: h, _style: style, _pal: p } = plan;
  const uid = 'k' + hash([plan.seed, w, h, plan.variant, plan.palette === 'custom' ? JSON.stringify(p) : plan.palette, plan.layout, plan.font, plan.title, plan.subtitle, plan.kicker, plan.animate, plan.grain, plan.text, plan.caps].join('|')).toString(36);
  const ts = typeset(plan, w, h);
  const lay = plan._layout, ar = w / h;
  let fx = lay.ax === 0 ? 0.75 : lay.ax === 1 ? 0.25 : 0.5;
  let fy = lay.ay === 1 ? 0.36 : lay.ay === 0 ? 0.64 : 0.5;
  if (ar < 1.2 && lay.ax !== 0.5) { fx = lay.ax === 0 ? 0.62 : 0.38; fy = lay.ay === 1 ? 0.3 : lay.ay === 0 ? 0.7 : 0.5; }
  if (ar < 1.2 && lay.ax === 0.5 && lay.ay !== 0.5) fy = lay.ay === 1 ? 0.32 : 0.68;
  if (ar >= 2.6) { fy = 0.5; fx = lay.ax === 0 ? 0.8 : lay.ax === 1 ? 0.2 : 0.5; }
  if (!plan.text) { fx = 0.5; fy = 0.5; }
  const r = rng('art:' + plan.seed + ':' + plan.variant);
  const defs = [];
  const glyphs = new Map();
  let n = 0, noise;
  const tb = plan.text ? ts.tb : { x: -9999, y: -9999, w: 0, h: 0 };
  const u = Math.min(w, h) / 100;
  // The colourful members of the palette, for styles that blend colours together.
  let vivid = p.c.filter((x) => color.toOklch(x)[1] > 0.07 && color.contrast(x, p.bg) > 1.2);
  if (vivid.length < 2) vivid = p.c.filter((x) => color.contrast(x, p.bg) > 1.35);
  if (vivid.length < 2) vivid = p.c;
  const ctx = {
    w, h, u, r, p, ar, uid, glyphs, tb, ax: lay.ax, ay: lay.ay,
    fx: fx * w, fy: fy * h, R: ar >= 1.2 ? Math.min(h * 0.44, w * 0.3) : Math.min(w * 0.46, h * 0.3),
    title: plan.title, name: plan.name, animate: plan.animate, font: plan._font,
    surface: p.bg, scrim: 0, ink: null, accent: null,
    col: (i) => p.c[((i % 4) + 4) % 4],
    hue: (i) => vivid[((i % vivid.length) + vivid.length) % vivid.length],
    id: () => uid + (n++).toString(36),
    def: (s) => { defs.push(s); },
    get noise() { return noise || (noise = noise2(rng('noise:' + plan.seed))); },
    lin(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user = false) {
      const id = this.id();
      defs.push(`<linearGradient id="${id}" x1="${f(x1, 3)}" y1="${f(y1, 3)}" x2="${f(x2, 3)}" y2="${f(y2, 3)}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stopList(stops)}</linearGradient>`);
      return `url(#${id})`;
    },
    rad(stops, cx = 0.5, cy = 0.5, rr = 0.5, user = false) {
      const id = this.id();
      defs.push(`<radialGradient id="${id}" cx="${f(cx, 3)}" cy="${f(cy, 3)}" r="${f(rr, 3)}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stopList(stops)}</radialGradient>`);
      return `url(#${id})`;
    },
    an(kind, v = {}) {
      if (!plan.animate) return '';
      let s = '';
      if (v.dur) s += `animation-duration:${f(v.dur)}s;`;
      if (v.delay != null) s += `animation-delay:${f(-Math.abs(v.delay))}s;`;
      if (v.reverse) s += 'animation-direction:reverse;';
      for (const k of ['x', 'y', 'o', 'd', 's']) if (v[k] != null) s += `--${k}:${typeof v[k] === 'number' && (k === 'x' || k === 'y') ? f(v[k]) + 'px' : v[k]};`;
      return ` class="ka-${kind}"${s ? ` style="${s}"` : ''}`;
    },
    // 0 inside the text block, rising to 1 a little way out. Keeps art off the words.
    clear(x, y, pad = u * 3, soft = u * 12) {
      const dx = Math.max(tb.x - pad - x, 0, x - (tb.x + tb.w + pad));
      const dy = Math.max(tb.y - pad - y, 0, y - (tb.y + tb.h + pad));
      return smooth(0, soft, Math.hypot(dx, dy));
    },
    // Distance from a point to the text block, so solid art can stop short of the words.
    room(x, y, pad = u * 3) {
      if (tb.w <= 1) return Infinity;
      const dx = Math.max(tb.x - x, 0, x - (tb.x + tb.w)), dy = Math.max(tb.y - y, 0, y - (tb.y + tb.h));
      return Math.max(0, Math.hypot(dx, dy) - pad);
    },
    line(fontId, str, x, y, size, opts = {}) { return line(typeof fontId === 'string' ? getFont(fontId) : fontId, str, x, y, size, { ...opts, defs: glyphs }); },
    widthOf(fontId, str, track) { return widthOf(typeof fontId === 'string' ? getFont(fontId) : fontId, str, track); },
  };
  const art = style.draw(ctx) || '';
  let scrim = '';
  if (ctx.scrim > 0 && plan.text && tb.w > 1) {
    const cx = tb.x + tb.w / 2, cy = tb.y + tb.h / 2;
    const rx = tb.w * 0.5 + u * 34, ry = tb.h * 0.5 + u * 26;
    const id = ctx.id();
    defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${ctx.surface}" stop-opacity="${f(ctx.scrim, 2)}"/><stop offset=".55" stop-color="${ctx.surface}" stop-opacity="${f(ctx.scrim * 0.82, 2)}"/><stop offset="1" stop-color="${ctx.surface}" stop-opacity="0"/></radialGradient>`);
    scrim = `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id})"/>`;
  }
  const text = plan.text ? drawText(ts, ctx) : '';
  let grain = '';
  if (plan.grain && !style.noGrain) {
    const id = ctx.id();
    defs.push(`<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f(0.9 / Math.max(0.6, u / 6.3), 2)}" numOctaves="2" seed="${hash(plan.seed) % 97}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0"/></filter>`);
    grain = `<rect width="${w}" height="${h}" filter="url(#${id})" opacity="${p.dark ? 0.2 : 0.16}" style="mix-blend-mode:soft-light"/>`;
  }
  let clipOpen = '', clipClose = '';
  if (plan.radius) {
    const id = ctx.id();
    defs.push(`<clipPath id="${id}"><rect width="${w}" height="${h}" rx="${f(plan.radius)}"/></clipPath>`);
    clipOpen = `<g clip-path="url(#${id})">`; clipClose = '</g>';
  }
  const label = esc(plan.title || plan.name || 'Cover');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><title>${label}</title><defs>${[...glyphs.values()].join('')}${defs.join('')}</defs>${plan.animate ? `<style>${CSS}</style>` : ''}${clipOpen}<rect width="${w}" height="${h}" fill="${p.bg}"/>${art}${scrim}${text}${grain}${clipClose}</svg>`;
}

function stopList(stops) {
  const n = stops.length;
  return stops.map((s, i) => {
    const [c, off, op] = Array.isArray(s) ? s : [s];
    return `<stop offset="${f(off != null ? off : n === 1 ? 0 : i / (n - 1), 3)}" stop-color="${c}"${op != null && op < 1 ? ` stop-opacity="${f(op, 2)}"` : ''}/>`;
  }).join('');
}

export function toDataUri(svg) {
  return 'data:image/svg+xml,' + svg.replace(/%/g, '%25').replace(/#/g, '%23').replace(/"/g, '%22').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ');
}
