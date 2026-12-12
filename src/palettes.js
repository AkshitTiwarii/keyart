import { isHex, toOklch, fromOklch, luminance, contrast, mix } from './color.js';

// Each palette: background, ink, and four working colours.
const P = (id, name, bg, ink, c) => ({ id, name, bg, ink, c, dark: luminance(bg) < 0.2 });

export const palettes = [
  P('midnight', 'Midnight', '#0b1020', '#f4f6ff', ['#5b8cff', '#9b6bff', '#33d6c8', '#ff7ac6']),
  P('ember', 'Ember', '#140c0a', '#fff3ea', ['#ff5a2b', '#ffb347', '#c2185b', '#7a1f1c']),
  P('forest', 'Forest', '#0c1410', '#eef7ee', ['#3ddc84', '#b8e986', '#0f8b6c', '#f2d16b']),
  P('grape', 'Grape', '#130b1f', '#f7f0ff', ['#b388ff', '#ff6ad5', '#6c4cff', '#2ee6d6']),
  P('carbon', 'Carbon', '#0e0e10', '#f5f5f4', ['#f5f5f4', '#8a8a8f', '#3b3b40', '#ff4d2e']),
  P('abyss', 'Abyss', '#04121a', '#e9fbff', ['#19c3e6', '#0b6e99', '#7af0c9', '#f6f16b']),
  P('velvet', 'Velvet', '#1a0a12', '#ffeef4', ['#ff3d77', '#ff9e6d', '#8a1c4a', '#ffd166']),
  P('noir', 'Noir', '#050505', '#ffffff', ['#ffffff', '#bdbdbd', '#6a6a6a', '#2c2c2c']),
  P('aurora', 'Northern lights', '#07101c', '#eafff7', ['#2af598', '#009efd', '#a56cff', '#f9f871']),
  P('cocoa', 'Cocoa', '#17110d', '#f8efe6', ['#d9a066', '#a0522d', '#f2d0a4', '#6b8f71']),
  P('neon', 'Neon', '#0a0a14', '#f2f2ff', ['#00f0ff', '#ff2bd6', '#faff00', '#7b61ff']),
  P('royal', 'Royal', '#0a0f2c', '#f2f5ff', ['#3d5afe', '#ffd54a', '#8c9eff', '#ff6e6e']),
  P('moss', 'Moss', '#101510', '#f1f4e8', ['#9bbf5b', '#5f7f3a', '#e2c275', '#c96f4a']),
  P('ink', 'Ink', '#0c1424', '#eef2f8', ['#eef2f8', '#6f86a8', '#2a3b57', '#f2b84b']),
  P('paper', 'Paper', '#f6f3ec', '#16130f', ['#e4572e', '#16130f', '#f3a712', '#2e86ab']),
  P('porcelain', 'Porcelain', '#f4f6fb', '#0d1b3d', ['#2f5bea', '#7aa2ff', '#0d1b3d', '#ff8a5b']),
  P('peach', 'Peach', '#fff1e6', '#3a1d0e', ['#ff7a59', '#ffb38a', '#f25c8a', '#ffd166']),
  P('mint', 'Mint', '#ecfbf4', '#0b3b2e', ['#1fbf8f', '#7de2c3', '#0b3b2e', '#ffcf56']),
  P('lilac', 'Lilac', '#f4f0ff', '#24124d', ['#7c5cff', '#c4b5ff', '#ff7ad9', '#24124d']),
  P('sand', 'Sand', '#efe6d5', '#2b2118', ['#c2703d', '#2b2118', '#7d8f69', '#e3b04b']),
  P('sky', 'Sky', '#eaf6ff', '#06283d', ['#1e96fc', '#a2d6f9', '#072ac8', '#ffc600']),
  P('blush', 'Blush', '#fff0f3', '#4a0e1f', ['#ff4d6d', '#ff8fa3', '#c9184a', '#590d22']),
  P('chalk', 'Chalk', '#ffffff', '#111111', ['#111111', '#6b6b6b', '#d9d9d9', '#ff3b30']),
  P('citrus', 'Citrus', '#fbffe6', '#1f2a00', ['#9ccc00', '#ffb800', '#ff6b35', '#1f2a00']),
  P('clay', 'Clay', '#f3e9e2', '#3b2a26', ['#b5523b', '#e39b7b', '#5a7d7c', '#3b2a26']),
  P('newsprint', 'Newsprint', '#ecebe6', '#1a1a1a', ['#1a1a1a', '#c1121f', '#457b9d', '#8d99ae']),
  P('cobalt', 'Cobalt', '#1f3fff', '#ffffff', ['#ffffff', '#9fb0ff', '#0a1a8f', '#ffe14d']),
  P('tangerine', 'Tangerine', '#ff5b1f', '#1b0a00', ['#1b0a00', '#ffd9c2', '#ffb000', '#ffffff']),
  P('emerald', 'Emerald', '#0f7a5a', '#f0fff8', ['#7df2c4', '#05402f', '#f6e27f', '#ffffff']),
  P('magenta', 'Magenta', '#d6166f', '#fff0f7', ['#ffd1e6', '#7a0a3d', '#ffe066', '#ffffff']),
  P('sunflower', 'Sunflower', '#ffc93c', '#1d1a05', ['#1d1a05', '#ff6f3c', '#fff3c4', '#155263']),
  P('haze', 'Lavender haze', '#b9a7ff', '#170b3b', ['#170b3b', '#ffffff', '#ff8fd8', '#6447e0']),
];

const byId = new Map(palettes.map((p) => [p.id, p]));

// Builds a full palette from one brand colour.
export function paletteFrom(color, dark = true) {
  const [L, C, H] = toOklch(color);
  const c0 = fromOklch([Math.min(0.8, Math.max(0.55, L)), Math.max(0.08, C), H]);
  const bg = dark ? fromOklch([0.16, Math.min(0.04, C * 0.3), H]) : fromOklch([0.97, Math.min(0.02, C * 0.2), H]);
  const ink = dark ? fromOklch([0.97, 0.01, H]) : fromOklch([0.2, Math.min(0.05, C * 0.4), H]);
  return {
    id: 'custom', name: 'Custom', bg, ink, dark,
    c: [c0, fromOklch([0.72, Math.max(0.08, C * 0.9), H + 40]), fromOklch([0.6, Math.max(0.08, C), H - 50]), fromOklch([0.85, Math.max(0.1, C * 0.8), H + 180])],
  };
}

export function resolvePalette(input, pick) {
  if (!input || input === 'auto') return palettes[pick % palettes.length];
  if (typeof input === 'string') {
    if (byId.has(input)) return byId.get(input);
    if (isHex(input)) return paletteFrom(input.startsWith('#') ? input : '#' + input);
    const parts = input.split(/[,\s]+/).filter(isHex);
    if (parts.length >= 2) return resolvePalette(parts.map((p) => (p.startsWith('#') ? p : '#' + p)));
    return palettes[pick % palettes.length];
  }
  if (Array.isArray(input)) {
    // [background, colour, colour, ...]. Ink is chosen for contrast.
    const bg = input[0];
    const rest = input.slice(1);
    const ink = contrast(bg, '#ffffff') >= contrast(bg, '#0b0b0f') ? '#ffffff' : '#0b0b0f';
    const c = [];
    for (let i = 0; i < 4; i++) c.push(rest[i] || mix(rest[i % rest.length] || ink, bg, 0.35 * (1 + Math.floor(i / Math.max(1, rest.length)))));
    return { id: 'custom', name: 'Custom', bg, ink, c, dark: luminance(bg) < 0.2 };
  }
  if (typeof input === 'object' && input.bg) {
    const ink = input.ink || (contrast(input.bg, '#ffffff') >= contrast(input.bg, '#0b0b0f') ? '#ffffff' : '#0b0b0f');
    const src = input.c || input.colors || [ink];
    const c = [0, 1, 2, 3].map((i) => src[i] || mix(src[i % src.length], input.bg, 0.4));
    return { id: 'custom', name: 'Custom', bg: input.bg, ink, c, dark: luminance(input.bg) < 0.2 };
  }
  return palettes[pick % palettes.length];
}
