# Dither

A full-bleed gradient drawn by a shader, without the bands a shader always has.

The obvious version of this component fixes a problem Chrome does not have. I built that one first: a plain CSS gradient banding next to a corrected one. Then I measured it, and the premise was false. Chrome's rasteriser already dithers gradients. A CSS gradient from `#000000` to `#262633` over 300px comes out as `0,1,0,1,1,1,1,2,1,2` rather than as clean steps, and a 2D canvas gradient comes out the same way, read from the canvas's own pixel buffer with `getImageData` rather than from a screenshot. The defect only exists once the colour comes from a shader, which is where this component starts. The numbers below are the ones measured after that correction, not before it.

The rest of the line: [Sift](https://ahmdsaladin.vercel.app/components/sift/), [Halation](https://ahmdsaladin.vercel.app/components/halation/), [Lantern](https://ahmdsaladin.vercel.app/components/lantern/), [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), **Dither**. Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

A fragment shader writes whatever colour it computes, and the framebuffer rounds it to eight bits per channel with no dither of its own. Between `#000000` and `#262633` there are 39 possible values, so a 300px gradient drawn by a shader arrives in 39 flat bands of eight rows each. The same two colours as a CSS gradient are smooth, because the browser did the work for you.

The fix is half a step of noise, added in the shader before the frame is quantised. It is one line, it is invisible, and it turns a hard edge into a ramp.

```glsl
float n = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
gl_FragColor = vec4(c + n, 1.0);
```

## The measurement

Three canvases, same two colours, same 300px height. The number is the **biggest jump in average brightness between one row and the next**, read from each canvas's own framebuffer with `readPixels`. Not from a screenshot, and no threshold to pick: a band is a hard edge, and a hard edge is a jump.

| | Biggest step between rows | Rows per change | Values used |
| --- | --- | --- | --- |
| Shader, no dither | 1.00 levels | 7.7 | 39 |
| Shader, dithered | 0.28 levels | 2.7 | 39 |

Both use the same 39 values. The dither does not add colour, blend, blur or lighten anything; it moves the edge between two of those values across several rows instead of landing it on one.

For reference, the same gradient as a CSS `linear-gradient` on the same page measures 154 value changes over 290 rows in a screenshot, against 36 for the shader without dither and 101 with it. The CSS one is smooth because the browser did this for you.

One caveat about the demo, and it is the honest one: a single level out of 255 does not survive a screenshot. The demo page therefore ends with a strip showing the middle 60 rows of both canvases with the contrast stretched to the full range. That strip is the only place the difference is visible in a still image. At 1:1 on a screen you see the steps, and you do not see the noise.

## Why the renderer import is declared as a side effect

`Dither.jsx` works by importing `dither.js` for its side effect: that file is what puts `window.Dither` on the page. A package whose `sideEffects` field lists only `*.css` is telling the bundler that every other file is pure, so a production build is free to delete that import. The component then renders a canvas that nothing ever draws on, and nothing throws: the page is simply blank where the gradient should be.

That was true of 0.1.1. Measured, not guessed: bundling the published 0.1.1 with esbuild in production mode produced a bundle containing none of the shader source, `window.Dither` undefined, and a 300x150 canvas with every pixel at 0. The same bundle with 0.2.0 keeps the shader, and the canvas measures 59 distinct levels with a biggest row-to-row jump of 0.33.

`package.json` now declares `"sideEffects": ["*.css", "./dither.js"]`. If you ever see the console error `[dither] The renderer is missing`, a bundler has dropped that import anyway and the message names the cause.

## Use it

```html
<script src="dither.js"></script>

<canvas data-dither style="
  --dither-from: #000000;
  --dither-to: #262633;
  --dither-angle: 180deg;
  --dither-amount: 1;
"></canvas>
```

`dither.js` picks up every `[data-dither]` on the page and redraws on resize. `Dither.attach(el)`, `Dither.draw(el)`, `Dither.detach(el)` and `Dither.measure(el)` are the API; `detach` disconnects the resize observer so an unmounted component leaves nothing behind.

With React:

```jsx
import Dither from './Dither.jsx';

<section style={{ position: 'relative', height: 300 }}>
  <Dither from="#000000" to="#262633" />
</section>
```

`Dither.jsx` imports `dither.js` itself, so there is one copy of the shader and not two that can drift apart.

## Props, and the matching CSS variables

| Prop | CSS variable | Default | What it does |
| --- | --- | --- | --- |
| `from` | `--dither-from` | `#000000` | Start colour, any CSS colour |
| `to` | `--dither-to` | `#1e1e28` | End colour |
| `angle` | `--dither-angle` | `180` | CSS gradient angle in degrees |
| `amount` | `--dither-amount` | `1` | `0` draws the raw gradient, `1` is half a step of noise |

`amount: 0` is in the pack on purpose: it is the same shader with the dither turned off, so you can put the two side by side and check the claim yourself.

`Dither.measure(canvas)` returns `{ rows, maxJump, changes, rowsPerChange, values }`, read from the canvas's own buffer. That is how the numbers above were produced.

## What it does not do

- **It is a gradient, not a background system.** Two colours and an angle. For meshes, images or noise fields, you need your own shader and this one line in it.
- **It needs WebGL for the dither.** Without a context it falls back to a 2D canvas, which draws the gradient correctly and is dithered by the browser, so it looks right, but the dither is not yours and `amount` is ignored.
- **One live GL context per canvas.** Browsers cap them at around 8 to 16. Do not put one of these on every card in a long list; one full-bleed background is the case this is for.
- **It distributes the quantisation, it does not remove it.** 39 values is still 39 values.
- **It does not survive a re-quantise.** Encode the result as a JPEG or a low-bitrate video and the encoder can crush the noise, and the bands come back. Dithering has to be the last step before the frame is written.
- **No animation.** Redraw on demand; `Dither.draw(canvas)` re-renders from the current CSS variables.

## Demo

Live: https://ahmdsaladin.vercel.app/components/dither/

`demo/dither-demo.html` is the whole demo in one file: open it from disk, no server, no install, no build. Three cards, each reporting its own measurement, and the stretched strip at the bottom.

Download the pack: https://ahmdsaladin.vercel.app/downloads/dither-pack.zip

## Licence

MIT. Use it anywhere, including client work and paid products.
