# Rim

A focus ring that cannot be clipped and cannot disappear. One CSS file and a small script, no dependencies, plain HTML or React.

The rest of the line: [Sift](https://ahmdsaladin.vercel.app/components/sift/), [Halation](https://ahmdsaladin.vercel.app/components/halation/), [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), [Dither](https://ahmdsaladin.vercel.app/components/dither/), [Gobo](https://ahmdsaladin.vercel.app/components/gobo/), [Grip](https://ahmdsaladin.vercel.app/components/grip/), [Proof](https://ahmdsaladin.vercel.app/components/proof/), **Rim**. Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

Two ways a focus ring disappears, both common, both invisible to whoever built it on a normal screen.

1. **A ring drawn with `box-shadow`.** A shadow is a paint effect, not structure: a forced-colours palette (Windows High Contrast, and the same preference on other platforms) drops it, and an author colour is replaced, so keyboard focus becomes invisible for exactly the people who rely on it most. The ring has to be an `outline`, which the system keeps and is allowed to recolour.
2. **A ring cut off by a clipping ancestor.** A ring drawn outside the element needs room. An element flush against a container with `overflow: hidden`, `clip`, `auto` or `scroll` has none, so the ring is cut in half or disappears entirely, and the usual fix is a `padding` somebody has to remember.

Rim draws the ring as an outline, and on focus it checks whether anything above the element clips it. If something does, the ring is drawn *inside* the element instead, where nothing can cut it.

## The measurement

The demo has three buttons: a box-shadow ring, Rim, and Rim flush against a clipping box. Each is focused with a real Tab key, the page is captured, and a 7px line just outside the button's left edge is read pixel by pixel, against the local background sampled on the same screen. The number is how many of those 7 pixels are lit, which is the ring.

| | Normal screen, ring outside | Forced colours, ring outside | Flush against a clip, ring inside |
| --- | --- | --- | --- |
| `box-shadow` ring | 3 px | **0 px** | 0 px |
| Rim | 2 px | **2 px** | 2 px |

The middle column is the point: in a forced-colours palette the box-shadow ring is gone and Rim's outline is still there, 321 levels of colour distance from the white background the palette forces. The third column is the other half: the shadow ring and an outside ring both vanish against a clip, and Rim's ring moves inside the button where it cannot be cut.

## Use it without React

```html
<link rel="stylesheet" href="rim.css" />
<script src="rim.js"></script>

<main data-rim>
  <button>Tab to me</button>
</main>
```

Every focusable thing inside `[data-rim]` gets the ring on `:focus-visible`, so a mouse click does not draw it and a keyboard visit does. `Rim.check(el)` re-checks one element if you move it in the DOM.

## Use it with React

```jsx
import Rim from './Rim.jsx';
import './rim.css';

<Rim />
```

Mount it once, anywhere in the tree. It renders nothing and adds one delegated focus listener.

## Variables

| Variable | Default | What it does |
| --- | --- | --- |
| `--rim-colour` | `#7cc4ff` | Ring colour. Replaced by the system palette in forced colours |
| `--rim-width` | `2px` | Ring thickness |
| `--rim-offset` | `3px` | Distance from the element's edge. The clipping check uses it |

## What it does not do

- **It does not decide what is focusable.** It styles what the browser already focuses, and it does not add `tabindex` to anything.
- **It does not put back a ring you removed with `outline: none`.** If a component kills the outline and draws nothing, there is no ring to save; that is a different bug and it needs the component changed, not a stylesheet.
- **It does not fight a design that needs a ring on a rounded shape.** `outline` follows the border radius in current browsers; in older ones it is a rectangle around the radius, which is why this exists as a stylesheet you can override rather than a hard-coded style.
- **It checks the clip on focus, not continuously.** If an ancestor starts clipping while the element is already focused, call `Rim.check(el)` or move focus.

## Demo

`demo/index.html` is the whole demo in one file: open it from disk, no server, no install. Press Tab and the readout under the cards reports what the focused element actually got.

## Licence

MIT. Use it anywhere, including client work and paid products.
