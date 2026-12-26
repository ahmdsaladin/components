# Halation

Warm light bleed that reads the frame behind it, so highlights bloom the way film does, in one CSS layer with no dependencies.

Halation is the red halo film gets around a bright highlight: light passes through the emulsion, reflects off the base, and scatters back. On screen it is the difference between a bright rectangle and a light source.

The rest of the line: [Sift](https://ahmdsaladin.vercel.app/components/sift/), **Halation**, [Gobo](https://ahmdsaladin.vercel.app/components/gobo/), [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), [Dither](https://ahmdsaladin.vercel.app/components/dither/). Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

A `box-shadow` or a `text-shadow` lights the element that asks for it. It cannot light the frame around that element, so a photograph, a video or a lamp behind the content never blooms. The version people build instead is a blurred copy of the element, which works until the thing that should glow is not an element at all.

Halation reads the composited frame behind it, so anything bright blooms, including things that are not elements.

## The measurement

A hard-edged highlight on a dark ground, 1440px wide, the same scene twice, the second one with `radius={34} gain={1.8} threshold={2.0} intensity={0.55}`. The number is the distance over which luminance falls from 90% to 10% across the highlight's edge, in pixels.

| | Edge falloff |
| --- | --- |
| Without | 1 px |
| With Halation | 32 px |

That is the widening of a highlight's edge, and it is what a shadow cannot do: a shadow lights the element that asks for it, while this reads the composited frame, so any bright thing behind the layer blooms, including things that are not elements.

It is worth being exact about how it gets there, because it is the cost of the component. The layer filters the backdrop and composites a blurred, brightened copy of it over the sharp original at `intensity` weight. Nothing is added to the frame; the frame is partly replaced by a softer version of itself. So every edge under the layer widens in proportion to `intensity`, not only the ones you wanted to bloom. Measured on the demo at 1440 wide: a 12px highlight inside the layer peaks at 226 luminance without it and 128 with it at `intensity: 0.45`. That is a 43% loss of peak on a small bright detail, and it is why the intensity range is low by default.

## Use it

```jsx
import Halation from './Halation.jsx';

<section style={{ position: 'relative', isolation: 'isolate' }}>
  <YourContent />
  <Halation radius={20} intensity={0.28} />
</section>
```

Without React:

```html
<link rel="stylesheet" href="halation.css" />
<div class="halation" style="--halation-radius: 20px; --halation-intensity: 0.28"></div>
```

The parent needs `position: relative` and `isolation: isolate`. The layer must also paint **above** the content it bleeds from. A child with its own `z-index` above the layer is not in the backdrop, so nothing bleeds from it. This is the one trap in the component, and it is the mistake I made building the demo.

## Props, and the matching CSS variables

| Prop | CSS variable | Default | What it does |
| --- | --- | --- | --- |
| `radius` | `--halation-radius` | `20` | Blur radius in px. How far the light reaches |
| `gain` | `--halation-gain` | `1.5` | Brightness of the bleed |
| `threshold` | `--halation-threshold` | `3` | Contrast. Higher keeps the bleed tight to the brightest areas |
| `saturate` | `--halation-saturate` | `1.35` | Colour in the bleed |
| `tint` | `--halation-tint` | `255, 110, 40` | RGB triplet. Halation is red because of how light scatters in film |
| `tintStrength` | `--halation-tint-strength` | `0.09` | How much of the tint sits under the blend |
| `intensity` | `--halation-intensity` | `0.3` | Opacity of the whole layer |
| `blend` | `--halation-blend` | `screen` | `screen` is light. `plus-lighter` is stronger where supported |

## What it does not do

- **It softens what it covers.** The layer blends a blurred copy of the frame over the sharp one, so a small bright detail under it loses peak brightness in proportion to `intensity`: 43% at 0.45. Keep it off anything you need crisp, and keep `intensity` at or below 0.35 over type, or the letters grey out.
- **It is a bloom, not a luminance-gated bright pass.** It lifts dark areas a little as well as blurring them.
- **It reads what is behind it**, so it cannot bleed from content painted above it. That is the paint-order trap above, and it is the first thing to check if nothing happens.
- **It costs one compositor layer.** On low-end phones keep `radius` under about 30.
- **It needs `backdrop-filter`.** Supported in current Chrome, Safari and Firefox. In older browsers the layer does nothing rather than breaking the page.

## Demo

Live: https://ahmdsaladin.vercel.app/components/halation/

`demo/halation-demo.html` is the whole demo in one file: open it from disk, no server, no install, no build. It inlines `halation.css`, so the file you open is the file you ship. Three cards, the same photograph: a shadow on the frame, a hand-placed glow behind it, and this.
`demo/dist` is the same file, for hosting.

Download the pack: https://ahmdsaladin.vercel.app/downloads/halation-pack.zip

## Licence

MIT. Use it anywhere, including client work and paid products.

## Files

- `Halation.jsx` — The React component
- `Halation.tsx` — The same component, typed
- `halation.css` — The plain HTML stylesheet, driven by the CSS variables
