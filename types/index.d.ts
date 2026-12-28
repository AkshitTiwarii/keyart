// Written by tools/build-types.mjs. Do not edit by hand.
export type StyleId = 'aurora' | 'mesh' | 'dusk' | 'halo' | 'beam' | 'silk' | 'orb' | 'fold' | 'spotlight' | 'glass' | 'bauhaus' | 'truchet' | 'facets' | 'mondrian' | 'orbit' | 'rings' | 'steps' | 'quilt' | 'arcs' | 'petals' | 'shards' | 'capsules' | 'isometric' | 'ridges' | 'contour' | 'flow' | 'rays' | 'horizon' | 'hatch' | 'circuit' | 'spiro' | 'strings' | 'sound' | 'weave' | 'halftone' | 'pixels' | 'dither' | 'constellation' | 'confetti' | 'keys' | 'crosses' | 'matrix' | 'blobs' | 'waves' | 'terrain' | 'bubbles' | 'inkblot' | 'fronds' | 'strata' | 'monogram' | 'echo' | 'marquee' | 'blueprint' | 'swiss' | 'tiles' | 'stamp' | 'barcode' | 'window' | 'vinyl' | 'retro' | 'plain' | 'duo' | 'frame' | 'moon' | 'stack' | 'swatch' | 'prism' | 'eclipse' | 'embers' | 'bloom' | 'vapor' | 'hexagons' | 'triangles' | 'chevrons' | 'pinwheel' | 'neon' | 'scribble' | 'lattice' | 'meridian' | 'moire' | 'skyline' | 'ocean' | 'desert' | 'forest' | 'peaks' | 'saturn' | 'lighthouse' | 'island' | 'northern' | 'balloons' | 'sailboat' | 'volcano' | 'bridge' | 'turbines' | 'road' | 'brackets' | 'gitgraph' | 'nodes' | 'chip' | 'kanban' | 'chart' | 'cursor' | 'diff' | 'editor' | 'pipeline' | 'collage' | 'torn' | 'tape' | 'notes' | 'outline' | 'vertical' | 'extrude' | 'sliced' | 'coral' | 'cells' | 'branches' | 'smoke' | 'pebbles' | 'ripples' | 'blooms' | 'shell' | 'herringbone' | 'scales' | 'terrazzo' | 'plaid' | 'polka' | 'memphis' | 'quatrefoil' | 'meander' | 'seigaiha' | 'asanoha' | 'shippo' | 'houndstooth' | 'gingham' | 'bricks' | 'basket' | 'stars' | 'floral' | 'zellige' | 'kilim' | 'ogee' | 'sunrise' | 'lens' | 'lava' | 'plasma' | 'ribbon' | 'sweep' | 'pillars' | 'nebula' | 'discs' | 'sheen' | 'corners' | 'iris' | 'limb' | 'spectrum' | 'portal' | 'sectors' | 'tangram' | 'slices' | 'nested' | 'phases' | 'dial' | 'spiral' | 'polygons' | 'gem' | 'opart' | 'bunting' | 'argyle' | 'zigzag' | 'arches' | 'halves' | 'awning' | 'checker' | 'cubes' | 'harlequin' | 'pinstripe' | 'wavy' | 'serape' | 'bullseye' | 'sashiko' | 'orbitals' | 'wiremesh' | 'radar' | 'staff' | 'tunnel' | 'heartbeat' | 'knot' | 'rain' | 'warp' | 'fingerprint' | 'maze' | 'compass' | 'zen' | 'cassette' | 'crt' | 'arcade' | 'floppy' | 'testcard' | 'filmstrip' | 'reels' | 'handheld' | 'boombox';
export type PaletteId = 'midnight' | 'ember' | 'forest' | 'grape' | 'carbon' | 'abyss' | 'velvet' | 'noir' | 'aurora' | 'cocoa' | 'neon' | 'royal' | 'moss' | 'ink' | 'paper' | 'porcelain' | 'peach' | 'mint' | 'lilac' | 'sand' | 'sky' | 'blush' | 'chalk' | 'citrus' | 'clay' | 'newsprint' | 'cobalt' | 'tangerine' | 'emerald' | 'magenta' | 'sunflower' | 'haze';
export type SizeId = 'og' | 'github' | 'banner' | 'youtube' | 'wide' | 'card' | 'square' | 'portrait' | 'story' | 'book' | 'xheader' | 'linkedin' | 'devto' | 'notion';
export type LayoutId = 'bottom-left' | 'top-left' | 'middle-left' | 'center' | 'bottom-center' | 'bottom-right' | 'top-right';
export type FontId = 'sans' | 'grotesk' | 'serif' | 'italic' | 'mono' | 'poster';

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
