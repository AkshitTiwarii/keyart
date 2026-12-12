// Small colour toolkit: hex parsing, perceptual mixing, contrast.
export function parse(hex) {
  let h = String(hex).trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const to2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
export const hex = ([r, g, b]) => '#' + to2(r) + to2(g) + to2(b);
export const isHex = (v) => typeof v === 'string' && /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const gam = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

export function toOklab(h) {
  const [r, g, b] = parse(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return hex([gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]);
}
export function toOklch(h) {
  const [L, a, b] = toOklab(h);
  return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180) / Math.PI];
}
export function fromOklch([L, C, H]) {
  const t = (H * Math.PI) / 180;
  // Pull chroma in until the colour fits inside sRGB.
  for (let c = C; c >= 0; c -= 0.01) {
    const lab = [L, c * Math.cos(t), c * Math.sin(t)];
    const l = (lab[0] + 0.3963377774 * lab[1] + 0.2158037573 * lab[2]) ** 3;
    const m = (lab[0] - 0.1055613458 * lab[1] - 0.0638541728 * lab[2]) ** 3;
    const s = (lab[0] - 0.0894841775 * lab[1] - 1.291485548 * lab[2]) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (rgb.every((v) => v >= -0.0005 && v <= 1.0005)) return fromOklab(lab);
  }
  return fromOklab([L, 0, 0]);
}

export function mix(a, b, t = 0.5) {
  const A = toOklab(a), B = toOklab(b);
  return fromOklab([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}
export function shade(h, dl, dc = 0) {
  const [L, C, H] = toOklch(h);
  return fromOklch([Math.max(0, Math.min(1, L + dl)), Math.max(0, C + dc), H]);
}
export function rotate(h, deg) {
  const [L, C, H] = toOklch(h);
  return fromOklch([L, C, H + deg]);
}
export function luminance(h) {
  const [r, g, b] = parse(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
export function rgba(h, a) {
  const [r, g, b] = parse(h);
  return `rgba(${r},${g},${b},${Math.round(a * 1000) / 1000})`;
}
// Picks the candidate that reads best on a surface.
export function readable(surface, candidates) {
  let best = candidates[0], score = 0;
  for (const c of candidates) {
    const s = contrast(surface, c);
    if (s > score) { score = s; best = c; }
  }
  return best;
}
