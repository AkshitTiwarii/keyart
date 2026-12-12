import { registerStyle as S, f } from '../core.js';
import { mix } from '../color.js';
import { tiled, unit } from './pattern.js';

const F = 'Pattern';
const P = (pts) => 'M' + pts.map((q) => f(q[0], 2) + ' ' + f(q[1], 2)).join('L') + 'Z';
const circ = (x, y, r, a) => `<circle cx="${f(x, 2)}" cy="${f(y, 2)}" r="${f(r, 2)}" ${a}/>`;

S({ id: 'argyle', name: 'Argyle', family: F, font: 'serif', about: 'Knitted diamonds crossed by fine stitched lines.',
  draw(c) {
    const s = unit(c, 0.8), t = Math.round(s * 1.5), bg = c.p.bg, a = mix(bg, c.hue(0), 0.8), b = mix(bg, c.hue(1), 0.62);
    const dia = (x, col) => `<path d="${P([[x + s / 2, 0], [x + s, t / 2], [x + s / 2, t], [x, t / 2]])}" fill="${col}"/>`;
    return tiled(c, 2 * s, t, `${dia(0, a)}${dia(s, b)}<path d="M0 0L${2 * s} ${2 * t}M${-s} 0L${s} ${2 * t}M${s} 0L${-s} ${2 * t}M${2 * s} 0L0 ${2 * t}M${3 * s} 0L${s} ${2 * t}M${s} 0L${3 * s} ${2 * t}" stroke="${c.p.ink}" stroke-opacity=".55" stroke-width="${f(Math.max(1, s * 0.035), 2)}" stroke-dasharray="${f(s * 0.09, 2)} ${f(s * 0.07, 2)}" fill="none"/>`, { ground: mix(bg, c.hue(0), 0.1) });
  } });

S({ id: 'zigzag', name: 'Zigzag', family: F, font: 'grotesk', about: 'Bands of chevrons stacked from edge to edge.',
  draw(c) {
    const s = unit(c, 0.9), t = Math.round(s * 0.34), a = s * 0.3, bg = c.p.bg, cols = [mix(bg, c.hue(0), 0.85), mix(bg, c.hue(0), 0.2), mix(bg, c.hue(1), 0.75), mix(bg, c.hue(1), 0.12)]; let out = '';
    for (let k = -1; k <= 5; k++) { const y = k * t; out += `<path d="${P([[0, y], [s / 2, y - a], [s, y], [s, y + t + 0.5], [s / 2, y + t - a + 0.5], [0, y + t + 0.5]])}" fill="${cols[((k % 4) + 4) % 4]}"/>`; }
    return tiled(c, s, 4 * t, out, { ground: cols[1] });
  } });

S({ id: 'arches', name: 'Arches', family: F, font: 'grotesk', about: 'Rows of small rainbows, each row shifted half a step.',
  draw(c) {
    const s = unit(c, 1), bg = c.p.bg, ground = mix(bg, c.hue(0), 0.08), cols = [mix(bg, c.hue(0), 0.85), mix(bg, c.hue(1), 0.8), mix(bg, c.hue(2), 0.75)];
    const arch = (x, y) => circ(x, y, s * 0.46, `fill="${cols[0]}"`) + circ(x, y, s * 0.33, `fill="${cols[1]}"`) + circ(x, y, s * 0.2, `fill="${cols[2]}"`) + circ(x, y, s * 0.08, `fill="${ground}"`);
    return tiled(c, s, 2 * s, `${arch(s / 2, s)}<rect y="${s}" width="${s}" height="${s}" fill="${ground}"/>${arch(0, 2 * s)}${arch(s, 2 * s)}`, { ground });
  } });

S({ id: 'halves', name: 'Halves', family: F, font: 'grotesk', about: 'Discs split in two colours and turned at random.',
  draw(c) {
    const s = unit(c, 0.72), r = s * 0.42, bg = c.p.bg, n = 4; let out = '';
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * s, y = (j + 0.5) * s, rot = c.r.int(0, 3) * 90, a = mix(bg, c.hue(c.r.int(0, 2)), 0.85), b = mix(bg, c.p.ink, c.r.bool() ? 0.75 : 0.2);
      out += `<g transform="rotate(${rot} ${f(x, 2)} ${f(y, 2)})"><path d="M${f(x - r, 2)} ${f(y, 2)}A${f(r, 2)} ${f(r, 2)} 0 0 1 ${f(x + r, 2)} ${f(y, 2)}Z" fill="${a}"/><path d="M${f(x - r, 2)} ${f(y, 2)}A${f(r, 2)} ${f(r, 2)} 0 0 0 ${f(x + r, 2)} ${f(y, 2)}Z" fill="${b}"/></g>`;
    }
    return tiled(c, n * s, n * s, out, { dur: 40 });
  } });

S({ id: 'awning', name: 'Awning', family: F, font: 'serif', about: 'Broad slanted stripes with a thin second stripe beside each one.',
  draw(c) {
    const s = unit(c, 1), bg = c.p.bg;
    return tiled(c, s, s, `<rect width="${f(s * 0.46, 2)}" height="${s}" fill="${mix(bg, c.hue(0), 0.85)}"/><rect x="${f(s * 0.6, 2)}" width="${f(s * 0.1, 2)}" height="${s}" fill="${mix(bg, c.hue(1), 0.8)}"/>`, { rot: 45, ground: mix(bg, c.hue(0), 0.06) });
  } });

S({ id: 'checker', name: 'Checker', family: F, font: 'grotesk', about: 'A two-colour checkerboard with a small dot in every square.',
  draw(c) {
    const s = unit(c, 0.62), bg = c.p.bg, a = mix(bg, c.hue(0), 0.8), b = mix(bg, c.hue(0), 0.14), d = `fill="${mix(bg, c.hue(1), 0.9)}"`;
    return tiled(c, 2 * s, 2 * s, `<rect width="${s}" height="${s}" fill="${a}"/><rect x="${s}" y="${s}" width="${s}" height="${s}" fill="${a}"/>${circ(s / 2, s / 2, s * 0.1, `fill="${b}"`)}${circ(s * 1.5, s * 1.5, s * 0.1, `fill="${b}"`)}${circ(s * 1.5, s / 2, s * 0.1, d)}${circ(s / 2, s * 1.5, s * 0.1, d)}`, { ground: b });
  } });

S({ id: 'cubes', name: 'Cubes', family: F, font: 'grotesk', about: 'Stacked cubes drawn with three shades, an old quilt trick.',
  draw(c) {
    const s = unit(c, 0.6), a = s * 0.866, bg = c.p.bg, top = mix(bg, c.hue(0), 0.4), left = mix(bg, c.hue(0), 0.9), right = mix(mix(bg, c.hue(0), 0.9), '#000000', 0.35);
    const cube = (x, y) => `<path d="${P([[x, y - s], [x + a, y - s / 2], [x, y], [x - a, y - s / 2]])}" fill="${top}"/><path d="${P([[x - a, y - s / 2], [x, y], [x, y + s], [x - a, y + s / 2]])}" fill="${left}"/><path d="${P([[x + a, y - s / 2], [x, y], [x, y + s], [x + a, y + s / 2]])}" fill="${right}"/>`;
    return tiled(c, 2 * a, 3 * s, cube(a, s) + cube(0, 2.5 * s) + cube(2 * a, 2.5 * s) + cube(0, -0.5 * s) + cube(2 * a, -0.5 * s) + cube(a, 4 * s), { ground: left });
  } });

S({ id: 'harlequin', name: 'Harlequin', family: F, font: 'italic', about: 'Tall diamonds in two tones with a stud where the points meet.',
  draw(c) {
    const s = unit(c, 0.7), bg = c.p.bg, a = mix(bg, c.hue(0), 0.82), b = mix(bg, c.hue(1), 0.3), d = `fill="${mix(bg, c.p.ink, 0.85)}"`, q = s * 0.07;
    return tiled(c, s, 2 * s, `<path d="${P([[s / 2, 0], [s, s], [s / 2, 2 * s], [0, s]])}" fill="${a}"/>${circ(0, s, q, d)}${circ(s, s, q, d)}${circ(s / 2, 0, q, d)}${circ(s / 2, 2 * s, q, d)}`, { ground: b });
  } });

S({ id: 'pinstripe', name: 'Pinstripe', family: F, font: 'serif', prefers: 'dark', about: 'Fine suit stripes with one coloured thread in every fourth place.',
  draw(c) {
    const s = unit(c, 0.3), bg = c.p.bg, th = f(Math.max(1, s * 0.07), 2);
    return tiled(c, 4 * s, s, `<path d="M${f(s * 0.5, 2)} 0V${s}M${f(s * 1.5, 2)} 0V${s}M${f(s * 2.5, 2)} 0V${s}" stroke="${c.p.ink}" stroke-opacity=".4" stroke-width="${th}" stroke-dasharray="${f(s * 0.2, 2)} ${f(s * 0.05, 2)}" fill="none"/><path d="M${f(s * 3.5, 2)} 0V${s}" stroke="${c.hue(0)}" stroke-width="${f(Math.max(1.2, s * 0.14), 2)}" fill="none"/>`, { ground: mix(bg, c.hue(1), 0.1), dur: 30 });
  } });

S({ id: 'wavy', name: 'Wavy', family: F, font: 'grotesk', about: 'Soft waves in alternating colours, one row under the next.',
  draw(c) {
    const s = unit(c, 1), t = Math.round(s * 0.36), bg = c.p.bg, sw = f(t * 0.42, 2);
    const wave = (y, col) => `<path d="M${-s / 2} ${f(y, 2)}Q${-s / 4} ${f(y - t * 0.7, 2)} 0 ${f(y, 2)}T${s / 2} ${f(y, 2)}T${s} ${f(y, 2)}T${s * 1.5} ${f(y, 2)}" stroke="${col}" stroke-width="${sw}" fill="none"/>`;
    return tiled(c, s, 2 * t, wave(t * 0.5, mix(bg, c.hue(0), 0.85)) + wave(t * 1.5, mix(bg, c.hue(1), 0.7)) + wave(t * 2.5, mix(bg, c.hue(0), 0.85)) + wave(-t * 0.5, mix(bg, c.hue(1), 0.7)), { ground: mix(bg, c.hue(0), 0.08) });
  } });

S({ id: 'serape', name: 'Serape', family: F, font: 'grotesk', about: 'Blanket stripes of many widths, woven in every colour of the palette.',
  draw(c) {
    const s = unit(c, 1), bg = c.p.bg, H = s * 3; let y = 0, i = 0, out = '';
    while (y < H) { const t = Math.min(H - y, s * c.r.pick([0.08, 0.12, 0.2, 0.34, 0.5])), col = i % 3 === 2 ? mix(bg, c.p.ink, c.r.bool() ? 0.8 : 0.1) : mix(bg, c.hue(c.r.int(0, 3)), c.r.range(0.6, 0.95)); out += `<rect x="-1" y="${f(y, 2)}" width="${s + 2}" height="${f(t + 0.5, 2)}" fill="${col}"/>`; y += t; i++; }
    return tiled(c, s, H, out, { dur: 60 });
  } });

S({ id: 'bullseye', name: 'Bullseye', family: F, font: 'grotesk', about: 'Small targets packed in offset rows.',
  draw(c) {
    const s = unit(c, 0.9), bg = c.p.bg, a = mix(bg, c.hue(0), 0.85), b = mix(bg, c.hue(1), 0.8), ground = mix(bg, c.hue(0), 0.1), t = Math.round(s * 0.866);
    const eye = (x, y, col) => circ(x, y, s * 0.44, `fill="${col}"`) + circ(x, y, s * 0.3, `fill="${ground}"`) + circ(x, y, s * 0.17, `fill="${col}"`);
    return tiled(c, s, 2 * t, eye(s / 2, t / 2, a) + eye(0, t * 1.5, b) + eye(s, t * 1.5, b) + eye(s / 2, t * 2.5, a) + eye(s / 2, -t * 1.5, a), { ground });
  } });

S({ id: 'sashiko', name: 'Sashiko', family: F, font: 'serif', prefers: 'dark', about: 'Running stitches in the manner of Japanese mending, crossing into small stars.',
  draw(c) {
    const s = unit(c, 0.8), bg = c.p.bg, sw = f(Math.max(1, s * 0.045), 2), dash = `${f(s * 0.11, 2)} ${f(s * 0.07, 2)}`;
    return tiled(c, s, s, `<path d="M0 ${s / 2}H${s}M${s / 2} 0V${s}M0 0L${s} ${s}M${s} 0L0 ${s}" stroke="${mix(c.p.ink, c.hue(0), 0.25)}" stroke-opacity=".85" stroke-width="${sw}" stroke-dasharray="${dash}" stroke-linecap="round" fill="none"/>`, { ground: mix(bg, c.hue(0), 0.22), dur: 30 });
  } });
