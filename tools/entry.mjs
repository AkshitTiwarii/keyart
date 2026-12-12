// Dev entry. With KEYART_FILES=a,b it loads only those style files, so one
// unfinished file cannot break the review of another.
import allFonts from '../src/fonts/all.js';
import { registerFont } from '../src/text.js';
for (const font of allFonts) registerFont(font);
const only = process.env.KEYART_FILES;
if (only) for (const name of only.split(',')) await import(`../src/styles/${name}.js`);
else await import('../src/index.js');
export * from '../src/core.js';
