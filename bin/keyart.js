#!/usr/bin/env node
/*! @akshittiwari/keyart v0.1.1 | MIT License | https://akshittiwari.cv */
// The keyart command line tool.
//
//   keyart "My Project" -o cover.svg
//   keyart "My Project" --size banner --palette midnight -o banner.png
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { keyart, describe, styles, palettes, sizes, layouts, fonts } from '../src/index.js';
import { OPTION_KEYS, FLAG_KEYS, checkOptions } from '../src/options.js';

const HELP = `keyart draws a cover image from a name.

Usage
  keyart "My Project" -o cover.svg
  keyart "My Project" --size banner --palette midnight -o banner.png
  keyart "My Project" --all covers/

Output
  -o, --out <file>     Write to a file. A name that ends in .png writes a PNG.
      --png            Write PNG bytes even without a .png file name.
      --all <dir>      Write one cover for every size preset into a folder.
      --describe       Print the choices as JSON instead of drawing.
  Without -o the SVG is printed to standard output.
  PNG output needs the optional package @resvg/resvg-js.

Options
      --variant <id>   Cover style. It is chosen from the name when left out.
      --palette <id>   Palette id, one hex colour, or hex colours separated by commas.
      --size <id>      Size preset, or WIDTHxHEIGHT such as 1200x630.
      --width <n>      Width in pixels.
      --height <n>     Height in pixels.
      --title <text>   Title on the cover. It is the name when left out.
      --subtitle <text>
      --kicker <text>  Small line above the title.
      --layout <id>    Where the title sits.
      --font <id>      Typeface of the title.
      --remix <n>      A number that redraws the art for the same name.
      --radius <n>     Corner radius in pixels.
      --animate        Add a slow looping animation (SVG only).
      --no-grain       Leave out the film grain.
      --no-text        Draw the art without the title.
      --caps           Set the title in capitals. Use --no-caps for the opposite.

Lists
      --list <what>    Print the ids of: styles, palettes, sizes, layouts, fonts.

  -h, --help           Show this help.
  -v, --version        Show the version.
`;

const fail = (message) => { process.stderr.write(`keyart: ${message}\n`); process.exit(1); };

async function main(argv) {
  const o = {};
  const rest = [];
  let out = null, png = false, all = null, list = null, plan = false;
  const SHORT = { o: 'out', h: 'help', v: 'version' };
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    if (a === '--') { rest.push(...argv.slice(i + 1)); break; }
    if (!a.startsWith('-') || a === '-') { rest.push(a); continue; }
    let key, value;
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      key = eq > 0 ? a.slice(2, eq) : a.slice(2);
      if (eq > 0) value = a.slice(eq + 1);
    } else {
      key = SHORT[a.slice(1)];
      if (!key) fail(`Unknown flag ${a}. Run keyart --help to see the flags.`);
    }
    const next = () => (value !== undefined ? value : i + 1 < argv.length ? argv[++i] : fail(`The flag --${key} needs a value.`));
    if (key === 'help') { process.stdout.write(HELP); return; }
    if (key === 'version') {
      const pkg = JSON.parse(await readFile(join(dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8'));
      process.stdout.write(pkg.version + '\n');
      return;
    }
    if (key === 'out') out = next();
    else if (key === 'png') png = true;
    else if (key === 'all') all = next();
    else if (key === 'list') list = next();
    else if (key === 'describe') plan = true;
    else if (key === 'style') o.variant = next();
    else if (FLAG_KEYS.includes(key)) o[key] = value === undefined ? true : !(value === 'false' || value === '0' || value === 'no');
    else if (key.startsWith('no-') && FLAG_KEYS.includes(key.slice(3))) o[key.slice(3)] = false;
    else if (OPTION_KEYS.includes(key)) o[key] = next();
    else fail(`Unknown flag --${key}. Run keyart --help to see the flags.`);
  }

  if (list) {
    const lists = { styles, palettes, sizes, layouts, fonts: fonts() };
    if (!lists[list]) fail(`Unknown list "${list}". Use one of: ${Object.keys(lists).join(', ')}.`);
    const rows = lists[list].map((x) => (list === 'sizes' ? `${x.id}\t${x.w}x${x.h}\t${x.name}` : list === 'styles' ? `${x.id}\t${x.family}\t${x.name}` : `${x.id}\t${x.name ?? ''}`));
    process.stdout.write(rows.join('\n') + '\n');
    return;
  }

  if (!rest.length) { process.stdout.write(HELP); process.exit(argv.length ? 1 : 0); }
  const name = rest.join(' ');
  if (typeof o.palette === 'string' && o.palette.includes(',')) o.palette = o.palette.split(',').map((x) => (x.startsWith('#') ? x : '#' + x));
  const problem = checkOptions(o);
  if (problem) fail(problem);

  if (plan) {
    const { _style, _pal, _layout, _font, ...shown } = describe(name, o);
    process.stdout.write(JSON.stringify(shown, null, 2) + '\n');
    return;
  }

  const render = async (options, asPng) => {
    const svg = keyart(name, options);
    if (!asPng) return svg;
    const { toPng } = await import('../src/server.js');
    try { return await toPng(svg); } catch (error) { fail(error.message); }
  };

  if (all) {
    await mkdir(all, { recursive: true });
    const slug = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'cover';
    for (const s of sizes) {
      const file = join(all, `${slug}-${s.id}.${png ? 'png' : 'svg'}`);
      await writeFile(file, await render({ ...o, size: s.id, width: undefined, height: undefined }, png));
      process.stderr.write(`wrote ${file}\n`);
    }
    return;
  }

  const asPng = png || (out != null && /\.png$/i.test(out));
  const data = await render(o, asPng);
  if (out) {
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, data);
    process.stderr.write(`wrote ${out}\n`);
  } else process.stdout.write(data);
}

main(process.argv.slice(2)).catch((error) => fail(error.message));
