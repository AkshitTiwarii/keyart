# Writing a cover style

A style is one function that draws the artwork behind the title. Keyart sets the
title, picks the colours and hands the style a context object `c`. The style
returns a string of SVG.

```js
import { registerStyle as S, f, blob, curve } from '../core.js';
import { mix, rgba, shade, contrast, rotate } from '../color.js';

S({
  id: 'rings',            // lowercase, unique across the whole library
  name: 'Rings',          // one or two words, shown in the gallery
  family: 'Geometric',    // the gallery groups styles by family
  font: 'sans',           // default title font: sans, grotesk, serif, italic, mono, poster
  layout: 'bottom-left',  // optional default: bottom-left, top-left, middle-left, center, bottom-center, bottom-right, top-right
  prefers: 'dark',        // optional: 'dark' or 'light', narrows the automatic palette choice
  about: 'Three sets of ripples that cross each other.', // one complete sentence
  draw(c) { return '<circle .../>'; },
});
```

## The context

| Field | Meaning |
| --- | --- |
| `c.w`, `c.h` | Width and height of the cover in pixels. |
| `c.u` | One hundredth of the shorter side. Use it for stroke widths and small sizes. |
| `c.ar` | Aspect ratio. Banners are 2.6 and wider, portraits are below 1.2. |
| `c.fx`, `c.fy` | The focal point, on the side of the cover away from the title. Build the art around it. |
| `c.R` | A comfortable radius for art around the focal point. |
| `c.tb` | The text block `{x, y, w, h}`. Its width is 1 or less when the cover has no text. |
| `c.ax`, `c.ay` | Where the title sits: 0 is left or top, 0.5 is centred, 1 is right or bottom. |
| `c.r` | Seeded random numbers: `r()`, `r.range(a, b)`, `r.int(a, b)`, `r.pick(list)`, `r.bool(p)`, `r.sign()`, `r.shuffle(list)`, `r.gauss()`. |
| `c.noise(x, y)` | Smooth noise from 0 to 1. |
| `c.p` | The palette `{bg, ink, c: [four colours], dark}`. |
| `c.hue(i)` | The i-th vivid colour of the palette. Prefer this to `c.col(i)`, which can return the ink colour. |
| `c.name`, `c.title` | The name the cover was made from, and the title shown. |
| `c.animate` | True when the caller asked for motion. |
| `c.lin(stops, x1, y1, x2, y2, user)` | Registers a linear gradient and returns `url(#id)`. A stop is a colour or `[colour, offset, opacity]`. |
| `c.rad(stops, cx, cy, r, user)` | The same for a radial gradient. |
| `c.id()`, `c.def(svg)` | A unique id, and a way to add a mask, clip path, pattern or filter to `<defs>`. |
| `c.an(kind, vars)` | Returns a class and style attribute for motion, or an empty string when motion is off. Kinds: `drift` (x, y), `spin`, `pulse` (o), `dash` (d), `breathe` (s), `slide` (x). All take `dur` and `delay` in seconds. |
| `c.clear(x, y, pad, soft)` | 0 inside the text block, rising to 1 away from it. Use it to thin art out near the words. |
| `c.room(x, y)` | Distance from a point to the text block. Use it to size a solid object so it stops short of the words. |
| `c.line(font, text, x, y, size, opts)` | Draws text as outlines. Options: `anchor`, `fill`, `stroke`, `strokeWidth`, `opacity`, `track`, `attr`. |
| `c.widthOf(font, text, track)` | Width of text in ems. Multiply by the size. |
| `c.surface`, `c.scrim` | Set `c.scrim` from 0 to 1 to lay a soft patch of `c.surface` behind the title. Set `c.surface` to the colour that ends up behind the title, so the ink colour is chosen against it. |

`f(n)` rounds a number for output. `blob(points)` makes a closed smooth path and
`curve(points)` an open one.

## Rules

1. The same name must always give the same cover. Use `c.r` and `c.noise`. Never use `Math.random` or the date.
2. The title must stay readable in every layout. Keep solid shapes away from `c.tb` with `c.room` or `c.clear`. Where art must pass behind the words, set `c.scrim`.
3. A style has to work at every size: wide banner (`c.ar` of 2.6 and more), landscape, square and tall portrait. Size things from `c.R`, `c.u`, `c.w` and `c.h`, never from fixed pixel values.
4. Use the palette. Do not hard-code colours, apart from pure black or white at low opacity for shadows and highlights.
5. Use `fill-opacity` and `stroke-opacity`. Do not put the `opacity` attribute on a shape or group, because one renderer fails on it when the shape reaches past the frame.
6. Do not draw far outside the frame. Clip long lines to the frame yourself.
7. Never emit two `style` attributes on one element. When a shape needs both a blend mode and motion, wrap it in a `<g>`.
8. Every number goes through `f()`. The output must never contain `NaN`.
9. Keep one cover under about 60 KB. Join many small shapes into one `<path>`.
10. Motion is optional and slow. A cover must look finished with motion off.

## Reviewing your work

```sh
KEYART_FILES=myfile node tools/sheet.mjs /tmp/sheet.png --cols 4 \
  --names "Doodlekit|Winter release notes|Akshit Tiwari|How we cut cold starts by half"
KEYART_FILES=myfile node tools/sheet.mjs /tmp/sizes.png --mode sizes --variant myid --name "Winter release notes"
KEYART_FILES=myfile node tools/stress.mjs
```

The first command draws every style in the file. The second draws one style at
every size. The third draws each style a few thousand ways and reports anything
malformed. Add `--palette ember`, `--layout center`, `--subtitle "..."` or
`--kicker "..."` to the first command to see other settings.
