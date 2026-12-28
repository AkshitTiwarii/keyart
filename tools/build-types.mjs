// Writes the TypeScript declarations in types/ from the live registry, so the
// variant, palette, size, layout and font options list the real ids.
// Run it again after adding a style: npm run types
import { mkdir, writeFile } from 'node:fs/promises';
import { styles, palettes, sizes, layouts, fonts } from '../src/index.js';

const union = (list) => list.map((x) => `'${x.id}'`).join(' | ');
const dir = new URL('../types/', import.meta.url);
await mkdir(dir, { recursive: true });

const index = `// Written by tools/build-types.mjs. Do not edit by hand.
export type StyleId = ${union(styles)};
export type PaletteId = ${union(palettes)};
export type SizeId = ${union(sizes)};
export type LayoutId = ${union(layouts)};
export type FontId = ${union(fonts())};

export interface PaletteColors { bg: string; ink?: string; c?: string[]; }

export interface KeyartOptions {
  /** Cover style. It is chosen from the name when left out. */
  variant?: StyleId | (string & {});
  /** A palette id, one hex brand colour, a list of hex colours that starts with the background, or an object. */
  palette?: PaletteId | (string & {}) | string[] | PaletteColors;
  /** A size preset, "WIDTHxHEIGHT", or [width, height]. */
  size?: SizeId | (string & {}) | [number, number];
  width?: number;
  height?: number;
  /** Title on the cover. It is the name when left out. */
  title?: string;
  subtitle?: string;
  /** Small line above the title. */
  kicker?: string;
  layout?: LayoutId | (string & {});
  font?: FontId | (string & {});
  /** A number that redraws the art for the same name. */
  remix?: number;
  /** Adds a slow looping animation that also plays inside an img tag. */
  animate?: boolean;
  grain?: boolean;
  /** Set to false to draw the art without the title. */
  text?: boolean;
  caps?: boolean;
  /** Corner radius in pixels. */
  radius?: number;
}

export interface Plan {
  name: string; seed: string; remix: number; width: number; height: number;
  variant: StyleId; palette: PaletteId | 'custom'; layout: LayoutId; font: FontId;
  title: string; subtitle: string; kicker: string;
  animate: boolean; grain: boolean; text: boolean; caps: boolean; radius: number;
}

export interface StyleInfo { id: StyleId; name: string; family: string; about: string; }
export interface PaletteInfo { id: PaletteId; name: string; bg: string; ink: string; c: string[]; dark: boolean; }
export interface SizeInfo { id: SizeId; name: string; w: number; h: number; note: string; }
export interface LayoutInfo { id: LayoutId; name: string; ax: number; ay: number; }
export interface FontInfo { id: FontId; name: string; }

/** Draws a cover for a name and returns it as an SVG string. The same input always gives the same output.
 * @see https://akshittiwari.cv
 * @author Akshit Tiwari
 */
export function keyart(name: string, options?: KeyartOptions): string;
export default keyart;
/** Works out every choice for a cover without drawing it. */
export function describe(name: string, options?: KeyartOptions): Plan;
/** Turns an SVG string into a data URI for an img tag or a CSS background. */
export function toDataUri(svg: string): string;
/** Builds the address of a cover on a server that runs @akshittiwari/keyart/server. */
export function coverUrl(base: string, name: string, options?: KeyartOptions, ext?: 'svg' | 'png'): string;
/** Reads cover options from URLSearchParams or a plain object of strings. */
export function parseQuery(params: URLSearchParams | Record<string, string | undefined>): KeyartOptions;
/** Builds a full palette from one brand colour. */
export function paletteFrom(hex: string): PaletteInfo;
/** Adds a style of your own. See docs/writing-a-style.md. */
export function registerStyle(style: { id: string; name: string; family?: string; about?: string; font?: string; layout?: string; prefers?: 'dark' | 'light'; caps?: boolean; draw(c: any): string }): void;
export function registerFont(font: any): void;
export const styles: StyleInfo[];
export const palettes: PaletteInfo[];
export const sizes: SizeInfo[];
export const layouts: LayoutInfo[];
export function fonts(): FontInfo[];
export const color: Record<string, (...args: any[]) => any>;
export function f(value: number, digits?: number): string;
export function blob(points: [number, number][], tension?: number): string;
export function curve(points: [number, number][], tension?: number): string;
`;

const props = `import type { KeyartOptions } from './index.js';
export interface KeyartProps extends KeyartOptions {
  /** The name the cover is drawn from. */
  name: string;
  /** Render an inline svg element instead of an img. */
  inline?: boolean;
  /** Alternative text. It is the title when left out. */
  alt?: string;
}
`;

const files = {
  'index.d.ts': index,
  'react.d.ts': `import type * as React from 'react';\n${props}export const Keyart: React.ForwardRefExoticComponent<KeyartProps & Omit<React.ImgHTMLAttributes<HTMLImageElement>, keyof KeyartProps | 'src'> & React.RefAttributes<HTMLImageElement | SVGSVGElement>>;\nexport default Keyart;\n`,
  'vue.d.ts': `import type { DefineComponent } from 'vue';\n${props}export const Keyart: DefineComponent<KeyartProps>;\nexport default Keyart;\n`,
  'svelte.d.ts': `import type { SvelteComponent } from 'svelte';\n${props}export class Keyart extends SvelteComponent<KeyartProps & Record<string, unknown>> {}\nexport default Keyart;\n`,
  'element.d.ts': `import type { KeyartOptions } from './index.js';\nexport class KeyArtElement extends HTMLElement {\n  /** The options that the attributes describe right now. */\n  readonly options: KeyartOptions;\n  /** The SVG string of the cover. */\n  readonly svg: string;\n  render(): void;\n}\nexport default KeyArtElement;\ndeclare global { interface HTMLElementTagNameMap { 'key-art': KeyArtElement; } }\n`,
  'server.d.ts': `import type { KeyartOptions } from './index.js';\nimport type { IncomingMessage, ServerResponse } from 'node:http';\nexport interface HandlerOptions {\n  /** Cover options used when the address does not set them. */\n  defaults?: KeyartOptions;\n  /** Seconds a cover may be cached. The default is one year. */\n  maxAge?: number;\n  maxNameLength?: number;\n  maxTextLength?: number;\n}\nexport type Handler = (request: Request) => Promise<Response>;\n/** Returns a handler for /<name>.svg and /<name>.png with the options as query parameters. */\nexport function createHandler(options?: HandlerOptions): Handler;\n/** Adapts the handler for http.createServer. */\nexport function toNodeListener(handler: Handler): (req: IncomingMessage, res: ServerResponse) => Promise<void>;\n/** Turns an SVG string into PNG bytes. It needs the optional package @resvg/resvg-js. */\nexport function toPng(svg: string, options?: { width?: number }): Promise<Uint8Array>;\n`,
};
for (const [name, text] of Object.entries(files)) await writeFile(new URL(name, dir), text);
console.log(`wrote ${Object.keys(files).length} files for ${styles.length} styles`);
