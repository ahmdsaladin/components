# Sift

Film grain that stays one pixel on every screen and in every export. One file, no dependencies, and it works in plain HTML as well as in React.

One grain cell is one device pixel. It does not stretch when the screen scales, and it does not stretch when a page is exported at 2x.

The rest of the line: **Sift**, [Halation](https://ahmdsaladin.vercel.app/components/halation/), [Lantern](https://ahmdsaladin.vercel.app/components/lantern/), [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), [Dither](https://ahmdsaladin.vercel.app/components/dither/). Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

This is the version almost everybody ships. A noise tile sized in CSS pixels, laid over a section:

```css
.grain { background-image: url(noise.png); background-size: 200px; opacity: .4; }
```

The tile is 200 CSS pixels wide, so on a 2x display every grain cell is drawn twice as large, and an export rendered at 2x gets the same treatment. The grain does not get finer as the screen gets better. It gets softer, which is the opposite of what film does.

Sift draws the tile at device resolution and re-draws it when the ratio changes, so a cell is one device pixel at 1x, at 2x and in a 2400px export.

## The measurement

A 200x200 box of the same grey, two ways: a noise tile laid out at 200 CSS pixels (the version almost everybody ships) and Sift, both at intensity 1 with no blend mode, so what is measured is the tile itself and nothing else. The number is the mean absolute difference in luminance between horizontally adjacent **device** pixels across that box, read from a lossless screenshot at each device pixel ratio. High numbers mean the grain is still resolving one cell per device pixel; low numbers mean the browser has smeared the cells together.

| Device pixel ratio | Noise tile sized in CSS pixels | Sift |
| --- | --- | --- |
| 1 | 85.33 | 85.06 |
| 2 | 25.31 | 85.17 |
| 3 | 23.51 | 85.10 |

At 1x the two are the same, as they should be. At 2x the CSS tile loses 70% of its detail and at 3x it loses 72%, while Sift holds at 85. The same numbers come out of the React component bundled for production (85.12, 85.23, 85.18), which is the check that matters: the plain build and the React build are one implementation, so they cannot drift.

The rest of what it does:

- Seeded, so a look you approve can be reproduced exactly rather than "something like it".
- Drift is a stepped `background-position`, not a per-frame redraw. Nothing runs in an animation frame.
- Pauses when the layer is off screen, and does not animate at all when the visitor sets `prefers-reduced-motion`.
- Safe to server render. No `window` access during render.
- One tile per distinct set of options, cached: two grain layers with the same look share one data URL.
- Hides itself in forced-colours mode, where a blend mode is not honoured and a translucent noise layer is a wash over the text.

## What it costs a page

A decoration that a page uses a dozen times has to cost the same as one that is used once, and 0.3.0 is the pass that made that true. Forty grain layers on one page, measured before and after:

| | 0.2.0 | 0.3.0 |
| --- | --- | --- |
| Resize listeners | 40 | 1 |
| Intersection observers | 40 | 1 |
| Tiles rasterised | 1 | 1 |
| DOM for the page | 5,547,352 bytes | 161,173 bytes |

Two separate costs, both fixed. Every layer used to add its own window resize listener and its own observer, so a page with forty layers paid for forty of each; there is now one of each for the page, shared by every layer and by the React component. And every layer used to carry the tile itself: a 138KB base64 data URL inside its own `style` attribute, which is five and a half megabytes of DOM for forty layers. The picture is identical for every layer that shares a look, so it lives once on the document as a custom property and each element points at it. Same pixels, 3% of the DOM.

The grain measurement is unchanged by any of it: 85.12, 85.23 and 85.18 at device pixel ratios 1, 2 and 3, from the React component bundled for production.

## Use it without React

This is what the templates in the shop need: no build step, no bundler.

```html
<link rel="stylesheet" href="grain.css" />
<div class="sift" data-sift
     style="--sift-seed: 7; --sift-size: 1; --sift-intensity: .4; --sift-blend: soft-light"></div>
<script src="grain.js"></script>
```

Put the layer inside a positioned parent, after the content, and give the parent `isolation: isolate` so the blend mode has something to blend against. `grain.js` paints every `[data-sift]` on the page and repaints it when the device pixel ratio changes. `Sift.init(scope)`, `Sift.attach(el)` and `Sift.tile(options)` are the API.

Settings are CSS variables, so a media query or a theme can change them: `--sift-seed`, `--sift-size`, `--sift-tone`, `--sift-tile`, `--sift-spread`, `--sift-intensity`, `--sift-blend`, `--sift-fps`, `--sift-animate` (`false` stops the drift).

## Use it with React

```jsx
import Grain from './Grain.jsx';

<section style={{ position: 'relative', isolation: 'isolate' }}>
  <YourContent />
  <Grain intensity={0.4} blend="soft-light" seed={7} />
</section>
```

The component renders an absolutely positioned layer. Give the parent `position: relative`, and `isolation: isolate` so the blend mode has something to blend against.

`renderGrainTile({ seed, size, tone, tile, spread })` is exported on its own and returns a PNG data URL. It is pure, so you can call it in an export pipeline to reproduce exactly the tile the visitor saw.

## Props

| Prop | Default | What it does |
| --- | --- | --- |
| `intensity` | `0.4` | Opacity of the grain layer, 0 to 1 |
| `size` | `1` | Grain cell size in device pixels. 1 is 35mm film, 3 or 4 is 16mm |
| `tone` | `'mono'` | Monochrome grain, or `'color'` for slight per-channel colour |
| `blend` | `'soft-light'` | Any CSS `mix-blend-mode`. `overlay` for heavier grain, `multiply` and `screen` for print effects, `normal` to see the tile raw |
| `seed` | `7` | Same seed, same tile, byte for byte |
| `animate` | `true` | Drift, stepped at `fps` |
| `fps` | `12` | Steps per second while drifting |
| `tile` | `256` | Tile edge in device pixels |
| `spread` | `1` | Noise range. Lower is flatter, higher is harsher |
| `className`, `style` | | Passed to the layer |

Every prop has a matching CSS variable for the plain build: `--sift-seed`, `--sift-size`, `--sift-tone`, `--sift-tile`, `--sift-spread`, `--sift-intensity`, `--sift-blend`, `--sift-fps`, `--sift-animate`.

## What it does not do

- **It is a texture, not a fix for banding.** Grain breaks up a banded gradient as a side effect, but you can see it doing it. If the problem is a gradient with steps in it, the answer is a dither, not grain.
- **It needs a rasteriser that keeps blend modes.** The blend happens in the browser's compositor, on the DOM. That is what lets it survive a page export, and it is also why a library that drops blend modes loses it: html2canvas renders every `mix-blend-mode` as `normal`, so the grain disappears into a flat overlay.
- **It costs one compositor layer per instance.** Use one grain layer over a whole section, not one per card.
- **It is drawn at device resolution**, so anything that downscales the result afterwards, a thumbnail or a 1x encode, averages the grain away.

## Demo

Live: https://ahmdsaladin.vercel.app/components/sift/

`demo/sift-demo.html` is the whole demo in one file: open it from disk, no server, no install. Three cards: a tile sized in CSS pixels, this, and a real capture at device pixel ratio 2 magnified four times with no smoothing, because at 1x the first two are identical by design.
`demo/dist` is the same build as a static folder, for hosting. `demo/src` is the source it was built from.

Download the pack: https://ahmdsaladin.vercel.app/downloads/sift-pack.zip

## Licence

MIT. Use it anywhere, including client work and paid products.
