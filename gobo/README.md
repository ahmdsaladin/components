# Gobo

A pointer-follow light that lands under the cursor inside any scrolling container, and cannot escape the frame it belongs to.

The light is one element moved with a transform. Nothing repaints while it follows.

The rest of the line: [Sift](https://ahmdsaladin.vercel.app/components/sift/), [Halation](https://ahmdsaladin.vercel.app/components/halation/), **Gobo**, [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), [Dither](https://ahmdsaladin.vercel.app/components/dither/). Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

This is the version almost everybody writes. The light lives inside the scrolling content and is positioned from the box around it:

```html
<div class="card">                      <!-- overflow: hidden -->
  <div class="list">                    <!-- overflow: auto, scrolled -->
    <div class="glow"></div>            <!-- the light -->
    ...
```

```js
const box = card.getBoundingClientRect();
glow.style.transform = `translate(${e.clientX - box.left}px, ${e.clientY - box.top}px)`;
```

It looks right until the list scrolls. Two things go wrong at once, and both are the same mistake:

1. **The light lands `scrollTop` away from the pointer.** The glow is inside the content, so the content's scroll offset applies to it, and the box you measured does not move.
2. **The light widens the list's scroll range.** Its own box sits inside the scroller, so a 340px light in a 320px wide list adds 20px of horizontal scroll. A list that did not scroll sideways now does.

Putting the light in the frame instead of in the content fixes both by construction: there is no scroll offset in its coordinate system, and it is never part of the scrolled area.

## The measurement

Three cards, each a 355 x 320 frame holding a list scrolled to 200px, pointer held still at the same spot in each.

| Where the light lives | Pointer to light | After scrolling the list another 100px |
| --- | --- | --- |
| Inside the list (the usual) | 200 px away | 300 px away |
| In the frame (Gobo) | 0 px | 0 px |

And the second symptom, measured at 390px wide: the usual version adds a horizontal scrollbar to a list whose content fits, because the light's own 340px box overflows the 317px of content width. Gobo's list does not scroll sideways.

The third case in the demo is the other common way to try to fix this: take the light out of the scroll by making it `position: fixed`. Nothing clips it then, so it paints wherever the viewport puts it. Measured on the same page: 160px of light painted outside the frame, over the card's own header and the page around it. A strip 8px above the frame's top edge averaged 47.3 luminance with the fixed light, against 18.0 and 16.0 on the two cards whose light stayed inside. `overflow: hidden` does not clip a fixed child unless an ancestor creates a containing block for it.

## What it costs a page

A light that a page uses forty times is still one pointer. Measured with forty cards on one page, before and after 0.3.0:

| | 0.2.0 | 0.3.0 |
| --- | --- | --- |
| Pointer listeners added by Gobo | 120 | 4 |

(Counts exclude the twelve the React root itself installs.) Every card used to bring a `pointermove`, a `pointerdown` and a `pointerleave` of its own. Now the document has one of each, and the card under the pointer is found from the event target. The behaviour is unchanged: the light lands on the pointer to the pixel, and it disappears when the pointer leaves the card or the window.

## Use it

```html
<link rel="stylesheet" href="gobo.css" />
<script src="gobo.js"></script>

<div class="gobo" data-gobo>
  <div class="gobo__track" data-gobo-track>
    ...content...
  </div>
  <div class="gobo__glow" data-gobo-glow></div>
</div>
```

`gobo.js` picks up every `[data-gobo]` on the page. To run it yourself, `Gobo.init()` or `Gobo.attach(element)`.

With React:

```jsx
import Gobo from './Gobo.jsx';
import './gobo.css';

<Gobo className="panel" size={360} intensity={0.55}>
  ...content...
</Gobo>
```

The glow is a sibling of the track. Keep that order: it is the whole fix.

## Props, and the matching CSS variables

| Prop | CSS variable | Default | What it does |
| --- | --- | --- | --- |
| `size` | `--gobo-size` | `360` | Diameter of the light in px |
| `intensity` | `--gobo-intensity` | `0.55` | Alpha at the centre |
| `color` | `--gobo-color` | `255, 214, 170` | RGB triplet, comma separated |
| `className` | | | Added to the frame |

## What it does not do

- **Mouse and pen only.** A touch has no hover, so a light that follows the pointer would sit in the corner of every card on a phone. Gobo does not render until a pointer exists, which is why there is no blob on the mobile screenshot.
- **It needs a dark surface.** The light is a `screen` blend, so on a light background it washes out instead of glowing.
- **It is anchored to the frame, not to the content.** Scroll the list under a still pointer and the light stays on the pointer. If you want a light glued to a row, this is not that.
- **One compositor layer.** Keep `size` under about 500 on low-end phones.
- If the frame does not scroll, use `overflow: hidden` on the track. With `auto`, a light wider than the content will still add scroll range.

## Demo

Live: https://ahmdsaladin.vercel.app/components/gobo/

`demo/gobo-demo.html` is the whole demo in one file: open it from disk, no server, no install, no build. It inlines `gobo.css` and `gobo.js`, so the file you open is the file you ship.
`demo/dist` is the same file, for hosting.

Download the pack: https://ahmdsaladin.vercel.app/downloads/gobo-pack.zip

## Licence

MIT. Use it anywhere, including client work and paid products.
