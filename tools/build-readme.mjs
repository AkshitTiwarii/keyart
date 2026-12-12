// Fills the lists in README.md from the live registry. Run it after adding a
// style, a palette or a size: node tools/build-readme.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { styles, palettes, sizes, layouts, fonts } from '../src/index.js';

const file = new URL('../README.md', import.meta.url);
let text = await readFile(file, 'utf8');
const fill = (tag, body) => {
  const a = `<!-- ${tag}:start -->`, b = `<!-- ${tag}:end -->`;
  const i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`README.md has no ${tag} markers.`);
  text = text.slice(0, i + a.length) + '\n' + body + '\n' + text.slice(j);
};
const code = (list) => list.map((x) => '`' + x.id + '`').join(', ');

const families = new Map();
for (const s of styles) families.set(s.family, [...(families.get(s.family) || []), s]);
fill('styles', [...families].map(([name, list]) => `**${name}** (${list.length}): ${code(list)}`).join('\n\n'));
fill('palettes', `Dark: ${code(palettes.filter((p) => p.dark))}\n\nLight: ${code(palettes.filter((p) => !p.dark))}`);
fill('sizes', ['| Id | Pixels | Use |', '| --- | --- | --- |', ...sizes.map((s) => `| \`${s.id}\` | ${s.w} x ${s.h} | ${s.note} |`)].join('\n'));
fill('text', `Title positions: ${code(layouts)}\n\nTypefaces: ${fonts().map((x) => '`' + x.id + '` (' + x.name + ')').join(', ')}`);
await writeFile(file, text);
console.log(`README lists written for ${styles.length} styles`);
