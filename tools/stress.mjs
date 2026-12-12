// Dev tool: draws every style at every size with awkward names and reports anything malformed.
import { Resvg } from '@resvg/resvg-js';
import { keyart, styles, sizes, palettes, layouts } from './entry.mjs';
const names = ['Keyart', 'A', '', 'How we cut cold starts by half and kept the lights on', 'नमस्ते दुनिया', 'Ünïcödé & <tags> "quotes"', 'x'.repeat(60), '東京 Tokyo', '42', 'a-b_c/d.e'];
const part = +process.argv[2] || 0, parts = +process.argv[3] || 1;
let n = 0, bad = 0;
const check = (name, o) => {
  let svg;
  try { svg = keyart(name, o); } catch (e) { bad++; console.log('THROW', JSON.stringify(name), JSON.stringify(o), e.message); return; }
  n++;
  if (/NaN|Infinity|undefined|null/.test(svg.replace(/<title>[^<]*<\/title>/, '').replace(/aria-label="[^"]*"/, ''))) { bad++; console.log('BADNUM', JSON.stringify(name), JSON.stringify(o), svg.match(/.{40}(NaN|Infinity|undefined|null).{40}/)?.[0]); }
  if (/\u2014/.test(svg)) { bad++; console.log('EMDASH', o.variant); }
  try { new Resvg(svg, { fitTo: { mode: 'width', value: 120 } }).render(); } catch (e) { bad++; console.log('PARSE', JSON.stringify(name), JSON.stringify(o), String(e).slice(0, 120)); }
};
styles.forEach((s, si) => {
  if (si % parts !== part) return;
  console.log('>', s.id);
  for (const z of sizes) for (const nm of names.slice(0, 5)) check(nm, { variant: s.id, size: z.id, subtitle: 'A subtitle that says a little more', kicker: 'Kicker' });
  for (const nm of names) check(nm, { variant: s.id });
  for (const l of layouts) check('Layout check', { variant: s.id, layout: l.id, size: 'og' });
  for (const l of layouts) check('Layout check', { variant: s.id, layout: l.id, size: 'story', animate: true });
  for (const p of palettes) check('Palette', { variant: s.id, palette: p.id });
  check('No text', { variant: s.id, text: false }); check('Custom', { variant: s.id, palette: '#3355ff' }); check('Odd', { variant: s.id, width: 64, height: 64 }); check('Wide', { variant: s.id, width: 3000, height: 200 }); check('Tall', { variant: s.id, width: 200, height: 2000, radius: 24, grain: false });
});
console.log('checked', n, 'bad', bad);
