# Sift

Film grain that stays one pixel on every screen and in every export, in a single React file with no dependencies.

One grain cell is one device pixel. It does not stretch when the screen scales, and it does not stretch when a page is exported at 2x.

The rest of the line: **Sift**, [Halation](https://ahmdsaladin.vercel.app/components/halation/), [Gobo](https://ahmdsaladin.vercel.app/components/gobo/), [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), [Dither](https://ahmdsaladin.vercel.app/components/dither/). Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

This is the version almost everybody ships. A noise tile sized in CSS pixels, laid over a section:

```css
.grain { background-image: url(noise.png); background-size: 200px; opacity: .4; }
```

The tile is 200 CSS pixels wide, so on a 2x display every grain cell is drawn twice as large, and an export rendered at 2x gets the same treatment. The grain does not get finer as the screen gets better. It gets softer, which is the opposite of what film does.

Sift draws the tile at device resolution and re-draws it when the ratio changes, so a cell is one device pixel at 1x, at 2x and in a 2400px export.

## The measurement

The same 200x200 region, the same tile, the same seed, the same intensity, rendered at device pixel ratio 1 and 2. The number is high-frequency energy, which is a proxy for how fine the grain actually is.

| Device pixel ratio | A CSS noise tile sized in CSS pixels | Sift |
| --- | --- | --- |
| 1 | 5.20 | 5.20 |
| 2 | 1.38 | 5.22 |

At 1x the two are the same, as they should be. At 2x the CSS tile loses 73% of its detail while Sift holds at 5.22. On a retina screen, and in any export that renders at 2x, the CSS version is a soft blur where the film should be.

The rest of what it does:

- Seeded, so a look you approve can be reproduced exactly rather than "something like it".
- Drift is a stepped `background-position`, not a per-frame redraw. Nothing runs in an animation frame.
- Pauses when the layer is off screen, and does not animate at all when the visitor sets `prefers-reduced-motion`.
- Safe to server render. No `window` access during render.

## Use it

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

## Files

- `Grain.jsx` — The React component
- `Grain.tsx` — The same component, typed
