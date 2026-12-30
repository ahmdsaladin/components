# Proof

A dark site that prints, and in-page links that land where they should. One CSS file and one small script, no dependencies, plain HTML or React.

The rest of the line: [Sift](https://ahmdsaladin.vercel.app/components/sift/), [Halation](https://ahmdsaladin.vercel.app/components/halation/), [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), [Dither](https://ahmdsaladin.vercel.app/components/dither/), [Gobo](https://ahmdsaladin.vercel.app/components/gobo/), [Grip](https://ahmdsaladin.vercel.app/components/grip/), **Proof**. Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

Two things that share a cause: the page assuming it is being looked at on a screen.

**Printing a dark site.** A theme is a decision about light, and paper has none. A dark page printed as it looks is a black sheet with the ink lost in it, and browsers do not print background colours by default, so a card that was a raised panel becomes an invisible rectangle. Measured on the demo, printed to a real PDF and read back as pixels: the page as it stands puts **95.9%** of the sheet in the dark range, mean luminance **16** out of 255. With `proof.css` the same page prints **72.4%** paper, mean luminance **196**.

**Landing on an anchor.** An in-page link scrolls its target to the top of the scrollport, which is exactly where a sticky header sits. Every anchor on the site then hides the heading it was supposed to reveal, and the usual fix is a per-target `scroll-margin-top` that somebody has to remember to add, and then update when the header changes height. Measured on the demo with a 64px bar: the heading lands **64px above the bar's bottom edge**, behind the bar, without the fix, and **12px below** it with it. The 12px is a variable you can set.

## What it costs a page

The component measures, so it has to listen for the things that change a measurement. With forty of them mounted, before and after 0.1.1:

| | 0.1.0 | 0.1.1 |
| --- | --- | --- |
| Resize listeners added by Proof | 40 | 1 |
| Resize observers | 1 | 1 |

One listener for the page and one observer for every header on it, shared by every mounted component and by the plain-HTML build. The anchor measurement is unchanged: the heading still lands 12px below a 64px bar.

## Use it without React

```html
<link rel="stylesheet" href="proof.css" />
<script src="proof.js"></script>

<header class="bar" data-proof-header>...</header>
```

That is the whole setup. `proof.js` measures the height of every pinned `[data-proof-header]` and publishes it as `--proof-header`, which `proof.css` uses for `scroll-padding-top`. It re-measures on resize, on orientation change, when a header's own size changes, and when the fonts finish loading, because a header that grows by two lines breaks a number that was measured once.

## Use it with React

```jsx
import Proof from './Proof.jsx';
import './proof.css';

<Proof />
```

Renders nothing, measures on mount and on resize. `headerSelector` changes which elements it measures.

## The attributes

| Attribute | Put it on | What it does |
| --- | --- | --- |
| `data-proof-header` | the sticky or fixed header | Its height becomes the anchor offset, and it stops being sticky on paper |
| `data-proof-hide` | nav bars, sidebars, cookie banners | Not printed |
| `data-proof-keep` | cards, figures, any block | Never cut across a page boundary |
| `data-proof-colour` | charts, colour swatches, anything where colour is the information | Prints its colours instead of being flattened to ink |
| `data-proof-links` | `<html>` or `<body>` | Every link that leaves the page prints its address after the text |

`--proof-gap` (default `12px`) is the space left between the header and the heading you land on.

## What it does not do

- **It does not paginate.** A table longer than a page still runs over, with its column names repeated because `thead` is set to `table-header-group`. Page numbers and running headers are not something CSS does reliably across engines.
- **It does not fix a page that is wrong on paper for other reasons**: a chart that only exists on hover, a map, a carousel showing slide three.
- **It flattens colour aggressively, on purpose.** Anything where colour carries meaning has to opt out with `data-proof-colour`, and if you have a lot of those, this stylesheet is working against you.
- **It assumes the theme is the problem**, not the layout. If your light theme prints badly, the cause is usually a layout with fixed heights, and no stylesheet fixes that.

## Demo

`demo/index.html` is the whole demo in one file: open it from disk, no server, no install. It measures the anchor landing live in both directions, and the page itself is the print demonstration: print it.

## Licence

MIT. Use it anywhere, including client work and paid products.
