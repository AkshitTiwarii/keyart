[![npm](https://img.shields.io/npm/v/@akshittiwari/keyart?style=flat-square)](https://www.npmjs.com/package/@akshittiwari/keyart) [![Weekly downloads](https://img.shields.io/npm/dw/@akshittiwari/keyart?style=flat-square)](https://www.npmjs.com/package/@akshittiwari/keyart) [![Bundle size](https://img.shields.io/bundlephobia/minzip/@akshittiwari/keyart?style=flat-square)](https://bundlephobia.com/package/@akshittiwari/keyart) [![Direct dependencies](https://img.shields.io/badge/dependencies-0-238636?style=flat-square)](https://www.npmjs.com/package/@akshittiwari/keyart?activeTab=dependencies) [![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](https://github.com/AkshitTiwarii/keyart/blob/main/LICENSE) [![GitHub stars](https://img.shields.io/github/stars/AkshitTiwarii/keyart?style=flat-square)](https://github.com/AkshitTiwarii/keyart/stargazers)

# Keyart

Generate a repeatable SVG cover from a title.

**[Try the live playground](https://keyart.akshittiwari.cv)** · [Akshit Tiwari](https://akshittiwari.cv)

```sh
npm install @akshittiwari/keyart
```

```js
import keyart from '@akshittiwari/keyart';
const svg = keyart('Winter release notes', { size: 'og' });
console.log(svg);
```

<p align="center">
  <img src="https://raw.githubusercontent.com/AkshitTiwarii/keyart/main/.github/assets/banner.svg" alt="Keyart. Covers from a name." width="100%">
</p>

<p align="center">
  <a href="https://github.com/AkshitTiwarii/keyart/issues"><b>Issues</b></a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;
  <a href="https://github.com/sponsors/AkshitTiwarii"><b>Sponsor</b></a>
</p>

Keyart draws a finished cover from a name. Give it the name of a project, a post or a person and it returns a banner or thumbnail as an SVG string, and the same name always gives the same cover.

```sh
npm install @akshittiwari/keyart
```

```js
import keyart from '@akshittiwari/keyart';

const svg = keyart('Winter release notes', {
  size: 'og',
  subtitle: 'What changed in December',
});
```

The result is a plain string. Write it to a file, put it in a page, or turn it into a data URI with `toDataUri(svg)`.

## Why it exists

Most projects, posts and profiles need an image before anyone has time to design one. Pattern generators give you a background and leave the title to you. Template tools need a browser, an account or a design step. Keyart does the whole cover in one call: it picks a style and a palette from the name, sets the title so it stays readable, and gives you the same picture on every machine.

- It has no dependencies and no build step, and it runs in Node 18 or newer and in the browser.
- It ships a large set of styles in twelve families, 32 palettes, 14 size presets, seven title positions and six typefaces.
- The title is drawn as outlines, so a cover looks identical in a browser, in an image viewer and inside a README.
- An optional looping animation is written in CSS inside the SVG, so it also plays inside an `<img>` tag.

## Options

| Option | What it does |
| --- | --- |
| `variant` | The cover style. It is chosen from the name when you leave it out. |
| `palette` | A palette id, one hex brand colour, or a list of hex colours that starts with the background. |
| `size` | A size preset such as `og` or `banner`, or a string such as `1200x630`. |
| `width`, `height` | The size in pixels, when you do not use a preset. |
| `title` | The title on the cover. It is the name when you leave it out. |
| `subtitle` | A second line under the title. |
| `kicker` | A small line above the title. |
| `layout` | Where the title sits. |
| `font` | The typeface of the title. |
| `remix` | A number that redraws the art for the same name. |
| `animate` | Set it to `true` for a slow looping animation. |
| `grain` | Set it to `false` to leave out the film grain. |
| `text` | Set it to `false` to draw the art without the title. |
| `caps` | Sets the title in capitals, or stops a style from doing so. |
| `radius` | Corner radius in pixels. |

`describe(name, options)` returns the choices Keyart would make without drawing anything, which is useful when you want to show the style or palette name next to the cover.

## React, Vue and Svelte

The same options are props. Each component renders an `<img>` by default and an inline `<svg>` when you add the `inline` prop.

```jsx
import { Keyart } from '@akshittiwari/keyart/react';

export function PostCard({ post }) {
  return <Keyart name={post.title} size="card" />;
}
```

```vue
<script setup>
import { Keyart } from '@akshittiwari/keyart/vue';
</script>

<template>
  <Keyart name="My Project" size="banner" />
</template>
```

```svelte
<script>
  import { Keyart } from '@akshittiwari/keyart/svelte';
</script>

<Keyart name="My Project" size="banner" />
```

## Plain HTML

```html
<script type="module">
  import '@akshittiwari/keyart/element';
</script>

<key-art name="My Project" size="banner" palette="midnight"></key-art>
```

The `<key-art>` element takes every option as an attribute, redraws when an attribute changes, and scales to the width of its container.

## An image link for READMEs and link previews

A README or an Open Graph tag needs an address, and an address needs a server. Keyart includes that server, and you host it yourself.

```js
import { createServer } from 'node:http';
import { createHandler, toNodeListener } from '@akshittiwari/keyart/server';

createServer(toNodeListener(createHandler())).listen(3000);
// http://localhost:3000/My%20Project.svg?size=banner&palette=midnight
```

`createHandler()` returns a function that takes a web `Request` and returns a `Response`, so the same code runs on Vercel, Cloudflare Workers, Deno and Bun. The GitHub repository contains `api/index.js` and `vercel.json`, so a copy of it can be deployed to Vercel as it is. Those two files are not part of the npm package. Once your server is live, use its address:

```md
![My Project](https://your-keyart-server.example/My%20Project.svg?size=banner)
```

```html
<meta property="og:image" content="https://your-keyart-server.example/My%20Project.png?size=og">
```

`coverUrl(base, name, options)` builds these addresses for you. Covers are cached for a year because the same address always gives the same image. Most sites that show link previews do not accept SVG, so use the `.png` form for Open Graph tags. PNG output needs the optional package `@resvg/resvg-js`.

## Command line

```sh
npx @akshittiwari/keyart "My Project" --size banner --palette midnight -o banner.svg
npx @akshittiwari/keyart "My Project" -o cover.png
npx @akshittiwari/keyart "My Project" --all covers/
npx @akshittiwari/keyart --list styles
```

A file name that ends in `.png` writes a PNG, which needs `@resvg/resvg-js`. `--all` writes one cover for every size preset. Run `npx @akshittiwari/keyart --help` for every flag.

## Styles

The number of styles is `styles.length`, and every entry has an `id`, a `name`, a `family` and a one-sentence `about`.

<!-- styles:start -->
**Gradient** (30): `aurora`, `mesh`, `dusk`, `halo`, `beam`, `silk`, `orb`, `fold`, `spotlight`, `glass`, `prism`, `eclipse`, `embers`, `bloom`, `vapor`, `sunrise`, `lens`, `lava`, `plasma`, `ribbon`, `sweep`, `pillars`, `nebula`, `discs`, `sheen`, `corners`, `iris`, `limb`, `spectrum`, `portal`

**Geometric** (28): `bauhaus`, `truchet`, `facets`, `mondrian`, `orbit`, `rings`, `steps`, `quilt`, `arcs`, `petals`, `shards`, `capsules`, `isometric`, `hexagons`, `triangles`, `chevrons`, `pinwheel`, `sectors`, `tangram`, `slices`, `nested`, `phases`, `dial`, `spiral`, `polygons`, `gem`, `opart`, `bunting`

**Lines** (29): `ridges`, `contour`, `flow`, `rays`, `horizon`, `hatch`, `circuit`, `spiro`, `strings`, `sound`, `weave`, `neon`, `scribble`, `lattice`, `meridian`, `moire`, `orbitals`, `wiremesh`, `radar`, `staff`, `tunnel`, `heartbeat`, `knot`, `rain`, `warp`, `fingerprint`, `maze`, `compass`, `zen`

**Grid** (8): `halftone`, `pixels`, `dither`, `constellation`, `confetti`, `keys`, `crosses`, `matrix`

**Organic** (15): `blobs`, `waves`, `terrain`, `bubbles`, `inkblot`, `fronds`, `strata`, `coral`, `cells`, `branches`, `smoke`, `pebbles`, `ripples`, `blooms`, `shell`

**Type** (13): `monogram`, `echo`, `marquee`, `blueprint`, `swiss`, `tiles`, `stamp`, `barcode`, `window`, `outline`, `vertical`, `extrude`, `sliced`

**Classic** (8): `vinyl`, `retro`, `plain`, `duo`, `frame`, `moon`, `stack`, `swatch`

**Scenes** (15): `skyline`, `ocean`, `desert`, `forest`, `peaks`, `saturn`, `lighthouse`, `island`, `northern`, `balloons`, `sailboat`, `volcano`, `bridge`, `turbines`, `road`

**Tech** (10): `brackets`, `gitgraph`, `nodes`, `chip`, `kanban`, `chart`, `cursor`, `diff`, `editor`, `pipeline`

**Paper** (4): `collage`, `torn`, `tape`, `notes`

**Pattern** (33): `herringbone`, `scales`, `terrazzo`, `plaid`, `polka`, `memphis`, `quatrefoil`, `meander`, `seigaiha`, `asanoha`, `shippo`, `houndstooth`, `gingham`, `bricks`, `basket`, `stars`, `floral`, `zellige`, `kilim`, `ogee`, `argyle`, `zigzag`, `arches`, `halves`, `awning`, `checker`, `cubes`, `harlequin`, `pinstripe`, `wavy`, `serape`, `bullseye`, `sashiko`

**Retro** (9): `cassette`, `crt`, `arcade`, `floppy`, `testcard`, `filmstrip`, `reels`, `handheld`, `boombox`
<!-- styles:end -->

## Palettes

<!-- palettes:start -->
Dark: `midnight`, `ember`, `forest`, `grape`, `carbon`, `abyss`, `velvet`, `noir`, `aurora`, `cocoa`, `neon`, `royal`, `moss`, `ink`, `cobalt`, `emerald`, `magenta`

Light: `paper`, `porcelain`, `peach`, `mint`, `lilac`, `sand`, `sky`, `blush`, `chalk`, `citrus`, `clay`, `newsprint`, `tangerine`, `sunflower`, `haze`
<!-- palettes:end -->

A single hex colour such as `palette: '#ff5a36'` builds a full palette around your brand colour.

## Sizes

<!-- sizes:start -->
| Id | Pixels | Use |
| --- | --- | --- |
| `og` | 1200 x 630 | Open Graph and most link cards |
| `github` | 1280 x 640 | Repository social preview |
| `banner` | 1280 x 320 | Header image for a README |
| `youtube` | 1280 x 720 | Video thumbnail, 16:9 |
| `wide` | 1920 x 1080 | Slides, hero images and wallpapers |
| `card` | 800 x 450 | Blog cards and placeholders |
| `square` | 1080 x 1080 | Posts, podcasts and album art |
| `portrait` | 1080 x 1350 | Feed posts, 4:5 |
| `story` | 1080 x 1920 | Stories, Shorts and Reels |
| `book` | 1200 x 1800 | E-book and document covers, 2:3 |
| `xheader` | 1500 x 500 | Profile header on X |
| `linkedin` | 1584 x 396 | Profile background |
| `devto` | 1000 x 420 | Article cover on DEV |
| `notion` | 1500 x 600 | Page cover |
<!-- sizes:end -->

## Title positions and typefaces

<!-- text:start -->
Title positions: `bottom-left`, `top-left`, `middle-left`, `center`, `bottom-center`, `bottom-right`, `top-right`

Typefaces: `sans` (Geist SemiBold), `grotesk` (Bricolage Grotesque ExtraBold), `serif` (Instrument Serif), `italic` (Instrument Serif Italic), `mono` (JetBrains Mono Medium), `poster` (Anton)
<!-- text:end -->

## Add a style

A style is one function that returns SVG. [docs/writing-a-style.md](docs/writing-a-style.md) explains the context object and the rules that keep a style readable at every size. Register your own at runtime with `registerStyle`.

## Limits worth knowing

- The six bundled typefaces cover Latin text. Other scripts fall back to a system font, so those titles can look different from one device to the next.
- An animated cover plays in browsers. A PNG is always a still image.
- GitHub shows SVG images in a README but removes scripts, which is fine because Keyart uses none.
- The image link works only after you deploy the server. There is no shared public host.

## Support

If Keyart saves you from designing one more cover, you can support the work by [sponsoring me on GitHub](https://github.com/sponsors/AkshitTiwarii). A star on this repository also helps other people find it, and bug reports and ideas are welcome in the [issues](https://github.com/AkshitTiwarii/keyart/issues).

## Licence

Keyart is released under the MIT licence. The bundled typefaces are licensed under the SIL Open Font License, and [FONTS.md](FONTS.md) lists their authors.

## More Open-Source Libraries by Akshit Tiwari

[Pocket Worlds](https://pocketworld.akshittiwari.cv) · [Presence](https://presence.akshittiwari.cv) · [Blinkkin](https://blinkkin.akshittiwari.cv) · [Doodlekit](https://doodlekit.akshittiwari.cv)  
[Chartcoal](https://chartcoal.akshittiwari.cv) · [Decoupage](https://decoupage.akshittiwari.cv) · [Holofoil](https://holofoil.akshittiwari.cv) · [Lunetta](https://lunetta.akshittiwari.cv)  
[Partenza](https://partenza.akshittiwari.cv) · [Penned](https://penned.akshittiwari.cv) · [Toran](https://toran.akshittiwari.cv)

[Explore the collection](https://akshittiwari.cv) · If this saved you time, drop a [⭐ on GitHub](https://github.com/AkshitTiwarii/keyart) or follow [@akshittiwarii](https://x.com/akshittiwarii).

[Canonical documentation](https://akshittiwari.cv/libraries/keyart) · [Community showcase](https://akshittiwari.cv/showcase)

## Attribution (Optional)

Visible credit is off by default. No backlink is required. Keep the MIT notice when redistributing code.

Import the helper only if needed. Give the host `position: relative` and enough room in the lower right.

```js
import { createCredit } from '@akshittiwari/keyart/credit'
const credit = createCredit({ showCredit: true })
if (credit) host.append(credit)
// On unmount
credit?.remove()
```

## Colophon / Credit Snippet

```md
Built with [Keyart](https://akshittiwari.cv/libraries/keyart)
```

```html
Built with <a href="https://akshittiwari.cv/libraries/keyart">Keyart</a>
```
