// Shared by the React, Vue and Svelte components and the custom element.
// Draws a cover once for a given name and set of options and remembers the
// most recent results, so a re-render with the same values costs nothing.
import { keyart, describe, toDataUri } from './index.js';
import { OPTION_KEYS, pickOptions } from './options.js';

export { OPTION_KEYS, pickOptions };

const LIMIT = 48;
const cache = new Map();

export function cover(name, options = {}) {
  name = String(name ?? '');
  const o = pickOptions(options);
  let key;
  try { key = JSON.stringify([name, OPTION_KEYS.map((k) => (o[k] === undefined ? null : o[k]))]); } catch { key = null; }
  if (key !== null && cache.has(key)) {
    const hit = cache.get(key);
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const plan = describe(name, o);
  const svg = keyart(name, o);
  let src, inner;
  const result = {
    svg,
    width: plan.width,
    height: plan.height,
    label: plan.title || plan.name || 'Cover',
    // The cover as a data URI, for the src of an <img>.
    get src() { return src ?? (src = toDataUri(svg)); },
    // Everything between the outer <svg> tags, for inline rendering.
    get inner() { return inner ?? (inner = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'))); },
  };
  if (key !== null) {
    cache.set(key, result);
    if (cache.size > LIMIT) cache.delete(cache.keys().next().value);
  }
  return result;
}
