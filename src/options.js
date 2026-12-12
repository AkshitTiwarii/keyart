// Shared option helpers for the entry points around the core:
// the list of option names, strict checking for input that arrives as text
// (query strings and command line flags), and text clean-up.
import { styles, palettes, sizes, layouts, fonts } from './index.js';
import { isHex } from './color.js';

export const OPTION_KEYS = ['variant', 'palette', 'size', 'width', 'height', 'title', 'subtitle', 'kicker', 'layout', 'font', 'remix', 'animate', 'grain', 'text', 'caps', 'radius'];
export const FLAG_KEYS = ['animate', 'grain', 'text', 'caps'];
export const NUMBER_KEYS = ['width', 'height', 'remix', 'radius'];

// Copies the cover options out of a larger object, skipping the unset ones.
export function pickOptions(source) {
  const o = {};
  for (const k of OPTION_KEYS) if (source[k] != null) o[k] = source[k];
  return o;
}

// Characters that XML does not allow, plus tabs and line breaks, become spaces.
// The result is trimmed and cut to `max` characters.
export function cleanText(value, max = Infinity) {
  const text = String(value ?? '').replace(/[\u0000-\u001f\u007f-\u009f￾￿]/g, ' ');
  // Spreading walks whole characters, so a surrogate left alone is half of a broken pair.
  const chars = [...text].filter((ch) => !(ch.length === 1 && ch >= '\ud800' && ch <= '\udfff'));
  return (chars.length > max ? chars.slice(0, max) : chars).join('').trim();
}

const show = (v) => { const s = typeof v === 'string' ? v : JSON.stringify(v) ?? String(v); return JSON.stringify(s.length > 48 ? s.slice(0, 48) + '...' : s); };
const number = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);

// Checks a set of options strictly. Returns a sentence that describes the
// first problem, or an empty string when everything is usable. The core is
// forgiving and falls back to automatic choices; this is for places where a
// typing mistake should be reported instead.
export function checkOptions(o = {}) {
  if (o.variant != null && !styles.some((s) => s.id === o.variant)) return `Unknown variant ${show(o.variant)}.`;
  if (o.layout != null && !layouts.some((l) => l.id === o.layout)) return `Unknown layout ${show(o.layout)}. Use one of: ${layouts.map((l) => l.id).join(', ')}.`;
  if (o.font != null && !fonts().some((x) => x.id === o.font)) return `Unknown font ${show(o.font)}. Use one of: ${fonts().map((x) => x.id).join(', ')}.`;
  if (o.size != null) {
    const ok = typeof o.size === 'string'
      ? sizes.some((s) => s.id === o.size) || /^\d{2,5}x\d{2,5}$/i.test(o.size)
      : Array.isArray(o.size) && o.size.length === 2 && o.size.every((n) => Number.isFinite(number(n)) && number(n) > 0);
    if (!ok) return `Unknown size ${show(o.size)}. Use a preset (${sizes.map((s) => s.id).join(', ')}) or WIDTHxHEIGHT, for example 1200x630.`;
  }
  for (const k of ['width', 'height']) {
    if (o[k] == null) continue;
    const n = number(o[k]);
    if (!Number.isFinite(n) || n <= 0) return `The ${k} must be a positive number, not ${show(o[k])}.`;
  }
  for (const k of ['remix', 'radius']) {
    if (o[k] == null) continue;
    const n = number(o[k]);
    if (!Number.isFinite(n) || n < 0) return `The ${k} must be zero or a positive number, not ${show(o[k])}.`;
  }
  if (o.palette != null && o.palette !== 'auto') {
    const p = o.palette;
    let ok = false;
    if (typeof p === 'string') {
      const parts = p.split(/[,\s]+/).filter(Boolean);
      ok = palettes.some((x) => x.id === p) || (parts.length > 0 && parts.every(isHex));
    } else if (Array.isArray(p)) ok = p.length > 0 && p.every(isHex);
    else if (typeof p === 'object') ok = isHex(p.bg) && (p.ink == null || isHex(p.ink)) && [p.c, p.colors].every((list) => list == null || (Array.isArray(list) && list.every(isHex)));
    if (!ok) return `Unknown palette ${show(p)}. Use a palette id, one hex colour, or a list of hex colours that starts with the background.`;
  }
  return '';
}
