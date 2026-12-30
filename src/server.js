/*! @akshittiwari/keyart v0.1.1 | MIT License | https://akshittiwari.cv */
// The image link. A cover becomes an address such as
//
//   https://covers.example.com/My%20Project.svg?size=banner&palette=midnight
//
// `createHandler()` returns a function that takes a web Request and returns a
// Response, so it runs on Node 18 or newer, Vercel, Cloudflare Workers, Deno
// and Bun. `toNodeListener()` adapts it for `http.createServer`.
import { keyart, describe, parseQuery } from './index.js';
import { checkOptions, cleanText } from './options.js';

const MAX_SIDE = 4096;
const SVG_HEADERS = {
  'content-type': 'image/svg+xml; charset=utf-8',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
};

const json = (status, message, headers) => new Response(JSON.stringify({ error: message }), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
});

// Turns an SVG string into PNG bytes. It needs the optional package
// @resvg/resvg-js, which is loaded only when a PNG is asked for.
export async function toPng(svg, { width } = {}) {
  let resvg;
  try {
    resvg = await import('@resvg/resvg-js');
  } catch {
    const error = new Error('PNG output needs the optional package @resvg/resvg-js. Install it with: npm install @resvg/resvg-js');
    error.code = 'KEYART_NO_PNG';
    throw error;
  }
  const Resvg = resvg.Resvg ?? resvg.default?.Resvg;
  const fit = width ? { fitTo: { mode: 'width', value: Math.max(16, Math.min(MAX_SIDE, Math.round(width))) } } : {};
  return new Resvg(svg, { ...fit, font: { loadSystemFonts: true } }).render().asPng();
}

// options.defaults: cover options used when the address does not set them.
// options.maxAge: seconds a cover may be cached. Covers never change for the
// same address, so the default is one year.
// options.maxNameLength and options.maxTextLength cap what the address may ask for.
export function createHandler(options = {}) {
  const { defaults = {}, maxAge = 31536000, maxNameLength = 160, maxTextLength = 240 } = options;
  const shared = {
    'access-control-allow-origin': '*',
    'x-content-type-options': 'nosniff',
  };
  const cache = { 'cache-control': `public, max-age=${maxAge}, immutable` };

  return async function handler(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return json(405, 'Only GET and HEAD are supported.', { ...shared, allow: 'GET, HEAD' });
    let url, name;
    try {
      url = new URL(request.url, 'http://localhost');
      name = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    } catch {
      return json(400, 'The address could not be read.', shared);
    }
    if (name === '' || name === 'favicon.ico') return json(404, 'Put a name in the path, for example /My%20Project.svg', shared);
    let ext = 'svg';
    const m = name.match(/\.(svg|png)$/i);
    if (m) { ext = m[1].toLowerCase(); name = name.slice(0, -m[0].length); }
    name = cleanText(name, maxNameLength);

    const o = { ...defaults, ...parseQuery(url.searchParams) };
    for (const k of ['title', 'subtitle', 'kicker']) if (o[k] != null) o[k] = cleanText(o[k], maxTextLength);
    const problem = checkOptions(o);
    if (problem) return json(400, problem, shared);

    const plan = describe(name, o);
    if (plan.width > MAX_SIDE || plan.height > MAX_SIDE) return json(400, `The largest side allowed is ${MAX_SIDE} pixels.`, shared);

    const svg = keyart(name, o);
    if (ext === 'svg') return new Response(request.method === 'HEAD' ? null : svg, { headers: { ...shared, ...cache, ...SVG_HEADERS } });
    try {
      const png = await toPng(svg);
      return new Response(request.method === 'HEAD' ? null : png, { headers: { ...shared, ...cache, 'content-type': 'image/png' } });
    } catch (error) {
      if (error.code === 'KEYART_NO_PNG') return json(501, error.message, shared);
      return json(500, 'The cover could not be turned into a PNG.', shared);
    }
  };
}

// Adapts the handler for Node: http.createServer(toNodeListener(createHandler())).
export function toNodeListener(handler) {
  return async function listener(req, res) {
    try {
      const host = req.headers.host || 'localhost';
      const response = await handler(new Request(`http://${host}${req.url}`, { method: req.method, headers: { accept: req.headers.accept || '*/*' } }));
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.statusCode = 500;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.end('{"error":"The cover could not be drawn."}');
    }
  };
}
