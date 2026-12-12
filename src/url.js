// Helpers for the image link form of a cover.
const KEYS = ['variant', 'palette', 'size', 'width', 'height', 'title', 'subtitle', 'kicker', 'layout', 'font', 'remix', 'animate', 'grain', 'text', 'caps', 'radius'];
const SHORT = { w: 'width', h: 'height', v: 'variant', p: 'palette', s: 'size', t: 'title', sub: 'subtitle', k: 'kicker', style: 'variant' };

export function coverUrl(base, name, o = {}, ext = 'svg') {
  const q = [];
  for (const k of KEYS) {
    const v = o[k];
    if (v == null || v === '' || v === false && k !== 'grain' && k !== 'text') continue;
    q.push(k + '=' + encodeURIComponent(Array.isArray(v) ? v.join(',') : typeof v === 'object' ? [v.bg, ...(v.c || [])].join(',') : String(v)));
  }
  return String(base).replace(/\/+$/, '') + '/' + encodeURIComponent(name) + '.' + ext + (q.length ? '?' + q.join('&') : '');
}

export function parseQuery(params) {
  const get = (k) => (typeof params.get === 'function' ? params.get(k) : params[k]);
  const o = {};
  for (const k of KEYS) { const v = get(k); if (v != null && v !== '') o[k] = v; }
  for (const [s, k] of Object.entries(SHORT)) { const v = get(s); if (v != null && v !== '' && o[k] == null) o[k] = v; }
  for (const k of ['animate', 'grain', 'text', 'caps']) if (o[k] != null) o[k] = !(o[k] === '0' || o[k] === 'false' || o[k] === 'no');
  if (typeof o.palette === 'string' && /^[0-9a-f]{3,6}(,[0-9a-f]{3,6})*$/i.test(o.palette)) o.palette = o.palette.includes(',') ? o.palette.split(',').map((x) => '#' + x) : '#' + o.palette;
  return o;
}
