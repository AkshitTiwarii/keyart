/*! @akshittiwari/keyart v0.1.1 | MIT License | https://akshittiwari.cv */
// Keyart: key art for anything with a name.
import allFonts from './fonts/all.js';
import { registerFont } from './text.js';
import './styles/gradient.js';
import './styles/geometric.js';
import './styles/lines.js';
import './styles/grid.js';
import './styles/organic.js';
import './styles/type.js';
import './styles/classic.js';
import './styles/gradient2.js';
import './styles/geometric2.js';
import './styles/lines2.js';
import './styles/scenes.js';
import './styles/tech.js';
import './styles/paper.js';
import './styles/type2.js';
import './styles/organic2.js';
import './styles/pattern.js';
import './styles/gradient3.js';
import './styles/geometric3.js';
import './styles/pattern2.js';
import './styles/lines3.js';
import './styles/retro.js';

for (const font of allFonts) registerFont(font);

export { keyart, keyart as default, describe, toDataUri, styles, palettes, sizes, layouts, fonts, registerStyle, registerFont, color, f, blob, curve } from './core.js';
export { paletteFrom } from './palettes.js';
export { coverUrl, parseQuery } from './url.js';
