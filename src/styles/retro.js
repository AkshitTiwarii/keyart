import { registerStyle as S, f } from '../core.js';
import { mix } from '../color.js';
import { place } from './tech.js';
import { veil } from './pattern.js';

const F = 'Retro', TAU = Math.PI * 2;
const P = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
const rc = (x, y, w, h, r, a) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${r ? ` rx="${f(r)}"` : ''} ${a}/>`;
const ci = (x, y, r, a) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${a}/>`;
// Box-relative helpers: X and Y map 0..1 across the box.
const box = (c, asp, k) => { const b = place(c, asp, k); return { ...b, X: (t) => b.x + t * b.w, Y: (t) => b.y + t * b.h }; };
// Shared tones: the body colour, a deep shade for wells and a pale tone for labels and metal.
const tones = (c) => { const body = c.hue(0); return { body, deep: mix(body, '#000000', 0.74), shade: mix(body, '#000000', 0.26), pale: mix(body, '#ffffff', 0.86) }; };
// A tape reel that turns about its own centre.
const reel = (c, x, y, r, ring, well, dur) => {
  let teeth = '';
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; teeth += `M${f(x + Math.cos(a) * r * 0.3)} ${f(y + Math.sin(a) * r * 0.3)}L${f(x + Math.cos(a) * r * 0.58)} ${f(y + Math.sin(a) * r * 0.58)}`; }
  return `<g${c.an('spin', { dur })}>${ci(x, y, r, `fill="${ring}"`)}${ci(x, y, r * 0.6, `fill="${well}"`)}<path d="${teeth}" stroke="${ring}" stroke-width="${f(r * 0.17)}" fill="none"/></g>`;
};

S({ id: 'cassette', name: 'Cassette', family: F, font: 'grotesk', about: 'A compact cassette with a striped label and two turning reels.',
  draw(c) {
    const b = box(c, 1.58, 1.3), { X, Y } = b, t = tones(c), h = b.h;
    let out = rc(b.x, b.y, b.w, h, h * 0.06, `fill="${t.body}"`) + rc(X(0.06), Y(0.08), b.w * 0.88, h * 0.6, h * 0.035, `fill="${t.pale}"`);
    out += rc(X(0.06), Y(0.52), b.w * 0.88, h * 0.06, 0, `fill="${c.hue(1)}"`) + rc(X(0.06), Y(0.59), b.w * 0.88, h * 0.045, 0, `fill="${c.hue(2)}"`);
    out += `<path d="M${f(X(0.12))} ${f(Y(0.155))}H${f(X(0.7))}M${f(X(0.12))} ${f(Y(0.215))}H${f(X(0.5))}" stroke="${t.deep}" stroke-opacity=".4" stroke-width="${f(h * 0.018)}" stroke-linecap="round" fill="none"/>`;
    out += rc(X(0.25), Y(0.27), b.w * 0.5, h * 0.21, h * 0.105, `fill="${t.deep}"`) + reel(c, X(0.36), Y(0.375), h * 0.082, t.pale, t.deep, 7) + reel(c, X(0.64), Y(0.375), h * 0.082, t.pale, t.deep, 7);
    out += `<path d="${P([[X(0.2), Y(1)], [X(0.245), Y(0.75)], [X(0.755), Y(0.75)], [X(0.8), Y(1)]])}" fill="${t.shade}"/>` + ci(X(0.34), Y(0.88), h * 0.03, `fill="${t.deep}"`) + ci(X(0.66), Y(0.88), h * 0.03, `fill="${t.deep}"`) + rc(X(0.455), Y(0.85), b.w * 0.09, h * 0.06, h * 0.01, `fill="${t.deep}"`);
    [[0.035, 0.06], [0.965, 0.06], [0.035, 0.94], [0.965, 0.94]].forEach(([x, y]) => { out += ci(X(x), Y(y), h * 0.018, `fill="${t.shade}"`); });
    return out;
  } });

S({ id: 'crt', name: 'Television', family: F, font: 'grotesk', about: 'An old television set with rabbit ears and a glowing screen.',
  draw(c) {
    const b = box(c, 1.22, 1.35), { X, Y } = b, t = tones(c), h = b.h, w = b.w, sx = X(0.085), sy = Y(0.215), sw = w * 0.63, sh = h * 0.6; let lines = '';
    for (let y = sy + sh * 0.04; y < sy + sh; y += sh / 26) lines += `M${f(sx)} ${f(y)}h${f(sw)}`;
    let out = `<path d="M${f(X(0.5))} ${f(Y(0.14))}L${f(X(0.3))} ${f(Y(0.01))}M${f(X(0.5))} ${f(Y(0.14))}L${f(X(0.72))} ${f(Y(0.03))}" stroke="${t.deep}" stroke-width="${f(h * 0.018)}" stroke-linecap="round" fill="none"/>` + ci(X(0.3), Y(0.01), h * 0.02, `fill="${t.deep}"`) + ci(X(0.72), Y(0.03), h * 0.02, `fill="${t.deep}"`);
    out += rc(X(0.16), Y(0.9), w * 0.1, h * 0.08, 0, `fill="${t.deep}"`) + rc(X(0.74), Y(0.9), w * 0.1, h * 0.08, 0, `fill="${t.deep}"`) + rc(b.x, Y(0.12), w, h * 0.8, h * 0.07, `fill="${t.body}"`);
    out += rc(X(0.06), Y(0.185), w * 0.68, h * 0.66, h * 0.09, `fill="${t.deep}"`) + `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}" rx="${f(h * 0.075)}" fill="${c.rad([[mix(c.hue(1), '#ffffff', 0.55), 0], [c.hue(1), 0.55], [mix(c.hue(1), '#000000', 0.5), 1]], 0.4, 0.38, 0.75)}"${c.an('pulse', { dur: 4, o: 0.82 })}/>`;
    out += `<path d="${lines}" stroke="#000000" stroke-opacity=".16" stroke-width="${f(Math.max(0.6, sh / 80))}" fill="none"/>`;
    out += ci(X(0.87), Y(0.3), w * 0.05, `fill="${t.pale}"`) + ci(X(0.87), Y(0.47), w * 0.05, `fill="${t.pale}"`) + `<path d="M${f(X(0.87))} ${f(Y(0.3))}v${f(-w * 0.04)}M${f(X(0.87))} ${f(Y(0.47))}l${f(w * 0.03)} ${f(-w * 0.026)}" stroke="${t.deep}" stroke-width="${f(h * 0.014)}" stroke-linecap="round" fill="none"/>`;
    return out + `<path d="M${f(X(0.81))} ${f(Y(0.62))}h${f(w * 0.12)}M${f(X(0.81))} ${f(Y(0.67))}h${f(w * 0.12)}M${f(X(0.81))} ${f(Y(0.72))}h${f(w * 0.12)}M${f(X(0.81))} ${f(Y(0.77))}h${f(w * 0.12)}" stroke="${t.shade}" stroke-width="${f(h * 0.016)}" stroke-linecap="round" fill="none"/>`;
  } });

S({ id: 'arcade', name: 'Arcade', family: F, font: 'mono', prefers: 'dark', about: 'An arcade cabinet with a lit marquee and a game on its screen.',
  draw(c) {
    const b = box(c, 0.6, 1.6), { X, Y } = b, t = tones(c), h = b.h, w = b.w, g = w * 0.6 / 11; let px = '';
    let out = `<path d="${P([[0.08, 0], [0.92, 0], [0.92, 0.12], [0.86, 0.16], [0.86, 0.56], [1, 0.66], [1, 1], [0, 1], [0, 0.66], [0.14, 0.56], [0.14, 0.16], [0.08, 0.12]].map(([x, y]) => [X(x), Y(y)]))}" fill="${t.body}"/>`;
    out += `<rect x="${f(X(0.13))}" y="${f(Y(0.025))}" width="${f(w * 0.74)}" height="${f(h * 0.075)}" rx="${f(h * 0.01)}" fill="${c.hue(1)}"${c.an('pulse', { dur: 2.4, o: 0.6 })}/>` + rc(X(0.19), Y(0.19), w * 0.62, h * 0.33, h * 0.012, `fill="${t.deep}"`);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) if (c.r.bool(j < 4 ? 0.55 : 0.2)) { const y = Y(0.215) + j * g; px += `M${f(X(0.2) + (i + 0.5) * g)} ${f(y)}h${f(g * 0.86)}v${f(g * 0.86)}h${f(-g * 0.86)}zM${f(X(0.2) + (10.5 - i - 0.86) * g + g * 0.86 - g)} ${f(y)}h${f(g * 0.86)}v${f(g * 0.86)}h${f(-g * 0.86)}z`; }
    out += `<path d="${px}" fill="${c.hue(2)}"${c.an('pulse', { dur: 1.2, o: 0.6 })}/><path d="${P([[X(0.14), Y(0.56)], [X(0.86), Y(0.56)], [X(1), Y(0.66)], [X(0), Y(0.66)]])}" fill="${t.shade}"/>`;
    out += `<path d="M${f(X(0.3))} ${f(Y(0.615))}V${f(Y(0.565))}" stroke="${t.deep}" stroke-width="${f(w * 0.03)}" stroke-linecap="round"/>` + ci(X(0.3), Y(0.56), w * 0.045, `fill="${c.hue(1)}"`) + ci(X(0.6), Y(0.612), w * 0.04, `fill="${c.hue(1)}"`) + ci(X(0.74), Y(0.6), w * 0.04, `fill="${c.hue(2)}"`);
    return out + rc(X(0.36), Y(0.75), w * 0.28, h * 0.15, h * 0.01, `fill="${t.shade}"`) + rc(X(0.42), Y(0.79), w * 0.05, h * 0.05, 0, `fill="${t.pale}"`) + rc(X(0.53), Y(0.79), w * 0.05, h * 0.05, 0, `fill="${t.pale}"`);
  } });

S({ id: 'floppy', name: 'Floppy', family: F, font: 'mono', about: 'A three and a half inch disk with a metal shutter and a ruled label.',
  draw(c) {
    const b = box(c, 1, 1.25), { X, Y } = b, t = tones(c), h = b.h, w = b.w;
    let out = `<path d="${P([[X(0.02), Y(0.02)], [X(0.87), Y(0.02)], [X(0.98), Y(0.13)], [X(0.98), Y(0.98)], [X(0.02), Y(0.98)]])}" fill="${t.body}" stroke="${t.body}" stroke-width="${f(h * 0.04)}" stroke-linejoin="round"/>`;
    out += rc(X(0.25), Y(0), w * 0.52, h * 0.33, h * 0.012, `fill="${t.pale}"`) + rc(X(0.6), Y(0.045), w * 0.1, h * 0.24, h * 0.01, `fill="${t.deep}"`);
    out += rc(X(0.12), Y(0.47), w * 0.76, h * 0.53, h * 0.02, `fill="${mix(t.pale, '#ffffff', 0.4)}"`) + rc(X(0.12), Y(0.47), w * 0.76, h * 0.07, h * 0.02, `fill="${c.hue(1)}"`);
    out += `<path d="M${f(X(0.19))} ${f(Y(0.64))}H${f(X(0.81))}M${f(X(0.19))} ${f(Y(0.73))}H${f(X(0.81))}M${f(X(0.19))} ${f(Y(0.82))}H${f(X(0.62))}" stroke="${t.deep}" stroke-opacity=".35" stroke-width="${f(h * 0.012)}" stroke-linecap="round" fill="none"/>`;
    return out + rc(X(0.045), Y(0.9), w * 0.05, h * 0.05, 0, `fill="${t.deep}"`);
  } });

S({ id: 'testcard', name: 'Test card', family: F, font: 'mono', about: 'Broadcast colour bars made from the palette.',
  draw(c) {
    const { w, h, p } = c, dark = mix(p.bg, p.ink, p.dark ? 0.06 : 0.9), pale = mix(p.bg, p.ink, p.dark ? 0.9 : 0.06);
    const bars = [pale, c.hue(0), c.hue(1), c.hue(2), c.hue(3), mix(c.hue(0), c.hue(2), 0.5), dark], n = bars.length, bw = w / n; let out = '';
    bars.forEach((col, i) => { out += rc(i * bw, 0, bw + 0.6, h * 0.68, 0, `fill="${col}"`) + rc(i * bw, h * 0.68, bw + 0.6, h * 0.08, 0, `fill="${i % 2 ? dark : bars[n - 1 - i]}"`); });
    const low = [c.hue(0), pale, c.hue(2), dark, mix(dark, pale, 0.12), mix(dark, pale, 0.24), dark], lw = w / low.length;
    low.forEach((col, i) => { out += rc(i * lw, h * 0.76, lw + 0.6, h * 0.24, 0, `fill="${col}"`); });
    return out + veil(c, p.bg, 0.96);
  } });

S({ id: 'filmstrip', name: 'Filmstrip', family: F, font: 'serif', about: 'Three frames of film with sprocket holes along both edges.',
  draw(c) {
    const b = box(c, 2.5, 1.05), { X, Y } = b, h = b.h, w = b.w, deep = mix(c.p.dark ? c.p.bg : c.p.ink, '#000000', 0.55); let holes = '', frames = '';
    for (let i = 0; i < 15; i++) { const x = X(0.02 + (i * 0.96) / 15 + 0.012); holes += `M${f(x)} ${f(Y(0.05))}h${f(w * 0.034)}v${f(h * 0.09)}h${f(-w * 0.034)}zM${f(x)} ${f(Y(0.86))}h${f(w * 0.034)}v${f(h * 0.09)}h${f(-w * 0.034)}z`; }
    for (let i = 0; i < 3; i++) {
      const x = X(0.025 + i * 0.32), fw = w * 0.31, fy = Y(0.2), fh = h * 0.6;
      frames += `<rect x="${f(x)}" y="${f(fy)}" width="${f(fw)}" height="${f(fh)}" rx="${f(h * 0.02)}" fill="${c.lin([c.hue(i), mix(c.hue(i + 1), '#000000', 0.25)], 0, 0, 0, 1)}"${c.an('pulse', { dur: 5, delay: i * 1.6, o: 0.7 })}/>` + ci(x + fw * (0.3 + i * 0.2), fy + fh * 0.4, fh * 0.16, `fill="${mix(c.hue(i + 1), '#ffffff', 0.6)}"`) + `<path d="${P([[x, fy + fh], [x + fw * 0.3, fy + fh * 0.62], [x + fw * 0.55, fy + fh * 0.8], [x + fw * 0.75, fy + fh * 0.55], [x + fw, fy + fh * 0.78], [x + fw, fy + fh]])}" fill="${deep}" fill-opacity=".55"/>`;
    }
    return `<g transform="rotate(-5 ${f(b.cx)} ${f(b.cy)})">${rc(b.x - w * 0.03, b.y, w * 1.06, h, h * 0.03, `fill="${deep}"`)}<path d="${holes}" fill="${c.p.dark ? mix(c.p.bg, c.p.ink, 0.3) : c.p.bg}"/>${frames}</g>`;
  } });

S({ id: 'reels', name: 'Reels', family: F, font: 'sans', about: 'A reel to reel recorder with two spools and a pair of level meters.',
  draw(c) {
    const b = box(c, 1.7, 1.3), { X, Y } = b, t = tones(c), h = b.h, w = b.w, card = mix(c.p.bg, c.p.ink, c.p.dark ? 0.1 : 0.06), R = h * 0.3;
    const spool = (x, y, col, dur) => { let holes = ''; for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.4; holes += ci(x + Math.cos(a) * R * 0.56, y + Math.sin(a) * R * 0.56, R * 0.24, `fill="${card}"`); } return `<g${c.an('spin', { dur })}>${ci(x, y, R, `fill="${col}"`)}${holes}${ci(x, y, R * 0.16, `fill="${t.deep}"`)}</g>`; };
    const meter = (x) => rc(X(x), Y(0.76), w * 0.17, h * 0.15, h * 0.015, `fill="${t.pale}"`) + `<path d="M${f(X(x + 0.085))} ${f(Y(0.89))}L${f(X(x + 0.085 + c.r.range(-0.05, 0.05)))} ${f(Y(0.79))}" stroke="${c.hue(1)}" stroke-width="${f(h * 0.012)}" stroke-linecap="round"/>`;
    return rc(b.x, b.y, w, h, h * 0.05, `fill="${card}" stroke="${mix(c.p.bg, c.p.ink, 0.25)}" stroke-width="${f(Math.max(1, h * 0.008))}"`) + `<path d="M${f(X(0.27) - R * 0.7)} ${f(Y(0.4) + R * 0.7)}L${f(X(0.43))} ${f(Y(0.8))}H${f(X(0.57))}L${f(X(0.73) + R * 0.7)} ${f(Y(0.4) + R * 0.7)}" stroke="${t.deep}" stroke-width="${f(h * 0.012)}" fill="none"/>` + spool(X(0.27), Y(0.4), t.body, 9) + spool(X(0.73), Y(0.4), c.hue(1), 9) + rc(X(0.41), Y(0.75), w * 0.18, h * 0.16, h * 0.02, `fill="${t.deep}"`) + ci(X(0.47), Y(0.83), h * 0.025, `fill="${t.pale}"`) + ci(X(0.53), Y(0.83), h * 0.025, `fill="${c.hue(2)}"`) + meter(0.07) + meter(0.76);
  } });

S({ id: 'handheld', name: 'Handheld', family: F, font: 'mono', about: 'A pocket game console in the middle of a falling-blocks game.',
  draw(c) {
    const b = box(c, 0.62, 1.6), { X, Y } = b, t = tones(c), h = b.h, w = b.w, body = mix(t.body, '#ffffff', 0.12), screen = mix(c.hue(1), '#ffffff', 0.45), g = (w * 0.56) / 10; let px = '';
    for (let j = 0; j < 9; j++) for (let i = 0; i < 10; i++) if (c.r.bool(j > 5 ? 0.8 : j > 3 ? 0.18 : 0.04)) px += `M${f(X(0.22) + i * g)} ${f(Y(0.12) + j * g)}h${f(g * 0.88)}v${f(g * 0.88)}h${f(-g * 0.88)}z`;
    let out = rc(b.x, b.y, w, h, w * 0.1, `fill="${body}"`) + rc(X(0.09), Y(0.06), w * 0.82, h * 0.42, w * 0.05, `fill="${t.deep}"`) + rc(X(0.2), Y(0.105), w * 0.6, Math.min(h * 0.33, g * 9.4), 0, `fill="${screen}"`);
    out += `<path d="${px}" fill="${mix(screen, '#000000', 0.62)}"/><circle cx="${f(X(0.14))}" cy="${f(Y(0.2))}" r="${f(w * 0.018)}" fill="${c.hue(2)}"${c.an('pulse', { dur: 1.8, o: 0.3 })}/>`;
    out += rc(X(0.14), Y(0.655), w * 0.24, w * 0.075, w * 0.012, `fill="${t.deep}"`) + rc(X(0.26) - w * 0.0375, Y(0.655) + w * 0.0375 - w * 0.12, w * 0.075, w * 0.24, w * 0.012, `fill="${t.deep}"`);
    out += ci(X(0.67), Y(0.7), w * 0.065, `fill="${c.hue(2)}"`) + ci(X(0.84), Y(0.65), w * 0.065, `fill="${c.hue(2)}"`);
    [0.4, 0.55].forEach((x) => { out += `<rect x="${f(X(x))}" y="${f(Y(0.85))}" width="${f(w * 0.11)}" height="${f(w * 0.032)}" rx="${f(w * 0.016)}" fill="${t.shade}" transform="rotate(-24 ${f(X(x + 0.055))} ${f(Y(0.85))})"/>`; });
    let slits = '';
    for (let i = 0; i < 5; i++) slits += `M${f(X(0.7 + i * 0.045))} ${f(Y(0.955))}l${f(w * 0.06)} ${f(-h * 0.06)}`;
    return out + `<path d="${slits}" stroke="${t.shade}" stroke-width="${f(w * 0.016)}" stroke-linecap="round" fill="none"/>`;
  } });

S({ id: 'boombox', name: 'Boombox', family: F, font: 'grotesk', about: 'A portable stereo with two speakers, a tape door and a tuning dial.',
  draw(c) {
    const b = box(c, 1.75, 1.3), { X, Y } = b, t = tones(c), h = b.h, w = b.w, R = h * 0.25;
    const speaker = (x) => ci(X(x), Y(0.66), R, `fill="${t.deep}"`) + ci(X(x), Y(0.66), R * 0.76, `fill="none" stroke="${t.pale}" stroke-opacity=".45" stroke-width="${f(R * 0.05)}"`) + `<circle cx="${f(X(x))}" cy="${f(Y(0.66))}" r="${f(R * 0.4)}" fill="${t.shade}"${c.an('breathe', { dur: 0.9, s: 1.12 })}/>`;
    let out = rc(X(0.18), Y(0.02), w * 0.64, h * 0.3, h * 0.05, `fill="none" stroke="${t.deep}" stroke-width="${f(h * 0.035)}"`) + rc(b.x, Y(0.17), w, h * 0.83, h * 0.045, `fill="${t.body}"`) + rc(X(0.03), Y(0.21), w * 0.94, h * 0.14, h * 0.02, `fill="${t.shade}"`);
    out += rc(X(0.3), Y(0.245), w * 0.4, h * 0.07, h * 0.01, `fill="${t.pale}"`) + `<path d="M${f(X(0.3 + c.r.range(0.05, 0.35)))} ${f(Y(0.245))}v${f(h * 0.07)}" stroke="${c.hue(1)}" stroke-width="${f(h * 0.014)}"/>`;
    [0.09, 0.17, 0.83, 0.91].forEach((x) => { out += ci(X(x), Y(0.28), h * 0.04, `fill="${t.pale}"`); });
    out += speaker(0.18) + speaker(0.82) + rc(X(0.37), Y(0.44), w * 0.26, h * 0.3, h * 0.02, `fill="${t.deep}"`) + ci(X(0.44), Y(0.59), h * 0.045, `fill="${t.pale}"`) + ci(X(0.56), Y(0.59), h * 0.045, `fill="${t.pale}"`);
    for (let i = 0; i < 5; i++) out += rc(X(0.375 + i * 0.052), Y(0.8), w * 0.042, h * 0.08, h * 0.008, `fill="${i === 2 ? c.hue(1) : t.pale}"`);
    return out;
  } });
