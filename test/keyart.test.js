import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import keyart, { describe, toDataUri, styles, palettes, sizes, layouts, fonts, coverUrl, parseQuery, paletteFrom } from '../src/index.js';
import { createHandler } from '../src/server.js';

const bin = fileURLToPath(new URL('../bin/keyart.js', import.meta.url));
const wellFormed = (svg) => {
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]* viewBox="0 0 \d+ \d+"/);
  assert.ok(svg.endsWith('</svg>'));
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
};

test('the same input gives the same bytes', () => {
  for (const name of ['Doodlekit', 'Winter release notes', 'Maya Okafor']) {
    assert.equal(keyart(name, { size: 'og' }), keyart(name, { size: 'og' }));
  }
});

test('different names and remixes give different covers', () => {
  assert.notEqual(keyart('Alpha'), keyart('Beta'));
  assert.notEqual(keyart('Alpha', { variant: 'aurora' }), keyart('Alpha', { variant: 'aurora', remix: 1 }));
});

test('the registry is large and has no duplicate ids', () => {
  assert.ok(styles.length >= 200);
  assert.equal(new Set(styles.map((s) => s.id)).size, styles.length);
  assert.equal(new Set(palettes.map((p) => p.id)).size, palettes.length);
  for (const s of styles) assert.ok(s.id && s.name && s.family && s.about, s.id);
});

test('every style draws at three shapes', () => {
  for (const s of styles) {
    for (const size of ['og', 'banner', 'story']) wellFormed(keyart('Field notes', { variant: s.id, size }));
  }
});

test('every size preset and layout draws', () => {
  for (const s of sizes) {
    const svg = keyart('Size check', { size: s.id });
    wellFormed(svg);
    assert.ok(svg.includes(`viewBox="0 0 ${s.w} ${s.h}"`));
  }
  for (const l of layouts) wellFormed(keyart('Layout check', { layout: l.id }));
  for (const f of fonts()) wellFormed(keyart('Font check', { font: f.id }));
});

test('options are respected', () => {
  wellFormed(keyart('Hex', { palette: '#ff5a36' }));
  wellFormed(keyart('List', { palette: ['#0b1020', '#ff5a36', '#ffd166'] }));
  assert.ok(keyart('Custom', { size: '640x360' }).includes('viewBox="0 0 640 360"'));
  assert.ok(keyart('Wide', { width: 900, height: 300 }).includes('viewBox="0 0 900 300"'));
  assert.ok(keyart('Quiet', { text: false }).length < keyart('Quiet').length);
  assert.ok(keyart('Moving', { animate: true }).includes('<style>'));
  assert.ok(!keyart('Still').includes('<style>'));
  assert.equal(paletteFrom('#ff5a36').c.length > 0, true);
});

test('awkward names are safe', () => {
  wellFormed(keyart(''));
  wellFormed(keyart('   '));
  wellFormed(keyart('A very long project name that keeps going well past what any cover should have to hold in one title'));
  wellFormed(keyart('日本語のタイトル'));
  const svg = keyart('<script>alert(1)</script> & "quotes"');
  wellFormed(svg);
  assert.ok(!svg.includes('<script>'));
});

test('describe reports the choices without drawing', () => {
  const plan = describe('Doodlekit', { size: 'banner', variant: 'aurora' });
  assert.equal(plan.variant, 'aurora');
  assert.equal(plan.width, 1280);
  assert.equal(plan.height, 320);
  assert.equal(plan.title, 'Doodlekit');
  assert.ok(styles.some((s) => s.id === describe('Anything').variant));
});

test('toDataUri makes an image address', () => {
  assert.match(toDataUri(keyart('Data')), /^data:image\/svg\+xml[,;]/);
});

test('coverUrl and parseQuery round trip', () => {
  const o = { variant: 'aurora', palette: 'midnight', size: 'banner', subtitle: 'Notes & news', animate: true, grain: false };
  const url = new URL(coverUrl('https://covers.example.com/', 'My Project', o));
  assert.equal(url.pathname, '/My%20Project.svg');
  assert.deepEqual(parseQuery(url.searchParams), o);
});

test('the image link answers with safe headers', async () => {
  const handler = createHandler();
  const ok = await handler(new Request('http://localhost/My%20Project.svg?size=banner&palette=midnight'));
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('content-type'), /^image\/svg\+xml/);
  assert.equal(ok.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(ok.headers.get('access-control-allow-origin'), '*');
  assert.match(ok.headers.get('cache-control'), /immutable/);
  assert.match(ok.headers.get('content-security-policy'), /default-src 'none'/);
  assert.equal(await ok.text(), keyart('My Project', { size: 'banner', palette: 'midnight' }));
  assert.equal((await handler(new Request('http://localhost/A.svg?variant=nope'))).status, 400);
  assert.equal((await handler(new Request('http://localhost/A.svg?width=9000'))).status, 400);
  assert.equal((await handler(new Request('http://localhost/'))).status, 404);
  assert.equal((await handler(new Request('http://localhost/A.svg', { method: 'POST' }))).status, 405);
});

test('PNG output works when @resvg/resvg-js is installed', async (t) => {
  try { await import('@resvg/resvg-js'); } catch { t.skip('@resvg/resvg-js is not installed'); return; }
  const res = await createHandler()(new Request('http://localhost/Png%20check.png?size=card'));
  assert.equal(res.status, 200);
  const bytes = new Uint8Array(await res.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
});

test('the command line tool prints a cover and reports mistakes', () => {
  const out = execFileSync(process.execPath, [bin, 'My Project', '--size', 'banner', '--palette', 'midnight'], { encoding: 'utf8' });
  assert.equal(out, keyart('My Project', { size: 'banner', palette: 'midnight' }));
  const list = execFileSync(process.execPath, [bin, '--list', 'styles'], { encoding: 'utf8' }).trim().split('\n');
  assert.equal(list.length, styles.length);
  assert.throws(() => execFileSync(process.execPath, [bin, 'X', '--variant', 'nope'], { stdio: 'pipe' }));
});

test('the custom element file can be imported on a server', async () => {
  const mod = await import('../src/element.js');
  assert.equal(typeof mod.KeyArtElement, 'function');
});
