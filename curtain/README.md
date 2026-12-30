# Curtain

Reveal on scroll that cannot strand content: it never hides anything a script cannot give back.

The content is in the HTML and visible before the script runs. The script only takes it away, and only when it can guarantee giving it back.

The rest of the line: [Sift](https://ahmdsaladin.vercel.app/components/sift/), [Halation](https://ahmdsaladin.vercel.app/components/halation/), [Lantern](https://ahmdsaladin.vercel.app/components/lantern/), **Curtain**, [Dither](https://ahmdsaladin.vercel.app/components/dither/). Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

There are three ways the usual reveal loses the content, and all three are common.

**A threshold it can never meet.** This is the tutorial line, applied to a section taller than the box it lives in:

```js
new IntersectionObserver(([e]) => {
  if (e.isIntersecting) e.target.classList.add('in');
}, { threshold: 0.5 }).observe(section);
```

The section can be 34% visible at most, and it is asking for 50%. It never fires, so the content never appears. Nobody notices in review, because in review you scroll past it once.

**Hidden in the stylesheet.** `.reveal { opacity: 0 }` in the CSS means the content exists only after the script has run. No script, slow script, blocked script: a blank panel.

**No reduced-motion check.** The visitor asked their system for less motion and got the full 600ms slide anyway.

There is a fourth, quieter one: arming an element that is already on screen, which makes it flicker out and back in on load.

Curtain removes each of those, and each one is a line of code you can point at:

- It never hides anything until a script has armed it, so no script means no hiding.
- It reveals anything already on screen at arm time instead of hiding it.
- It uses `threshold: 0`, so there is no ratio to miss.
- It has two independent paths to reveal: the observer, and a plain rectangle check on scroll. If one is ever missed, the other still fires.
- Under `prefers-reduced-motion: reduce` it does not arm at all. The content is simply there, at 0s.
- Print always shows everything.

## The measurement

Four blocks in a 300px frame, each implementation given the same content and the same chance. The number is how many of the four blocks are visible, counted from computed opacity through every ancestor, so a hidden parent counts as hidden.

| | Scrolled to the end | With scripts off | Reduced motion |
| --- | --- | --- | --- |
| Threshold 0.5 on a tall section | 0 of 4 | 0 of 4 | 0 of 4 |
| Hidden in the stylesheet | 4 of 4 | 0 of 4 | 4 of 4, 600ms transition |
| Curtain | 4 of 4 | 4 of 4 | 4 of 4, 0s |

The section in the first card is 872px inside a 300px frame, so 34% is the most of it that can ever be on screen, against a threshold of 0.5. Scrolling to the very end does not move the number.

With scripts off, the second card is a blank panel: 640 bright pixels in its frame region against 4,547 in the Curtain card, which is the difference between a border and a page of text.

Under emulated `prefers-reduced-motion: reduce`, the second card still carries a 600ms transition and still slides its content in. Curtain never arms, so nothing is hidden and there is nothing to animate: every block is at 0s from the first frame.

## What it costs a page

A reveal that a page uses forty times has to cost the same as one used once. Measured with forty reveals on one page, before and after 0.3.0:

| | 0.2.0 | 0.3.0 |
| --- | --- | --- |
| Intersection observers | 36 | 1 |
| Scroll listeners | 36 | 1 |

(The counts exclude one scroll listener the page itself already had.) Every element used to bring its own observer and its own scroll listener; both now belong to the scrolling root, and every reveal on that root shares them. Elements already on screen when the script runs never create anything at all. The behaviour is unchanged: with forty blocks, all forty end up revealed and none is left at zero opacity, in both versions.

## Use it

```html
<link rel="stylesheet" href="curtain.css" />
<script src="curtain.js"></script>

<article data-curtain>Content goes here.</article>
```

That is the whole API. `curtain.js` picks up every `[data-curtain]` on the page. To run it yourself, `Curtain.init()` or `Curtain.attach(element)`.

With React:

```jsx
import Curtain from './Curtain.jsx';
import './curtain.css';

<Curtain delay={80}>
  <p>Content goes here.</p>
</Curtain>
```

## Props, and the matching CSS variables

| Prop | CSS variable | Default | What it does |
| --- | --- | --- | --- |
| `delay` | `--curtain-delay` | `0` | Stagger in ms before this element reveals |
| `shift` | `--curtain-shift` | `24` | Distance in px it travels as it reveals |
| `duration` | `--curtain-duration` | `600` | Transition length in ms |
| `className`, `style` | | | Passed to the wrapper |

The nearest scrollable ancestor is the observer root, so a reveal inside a scrollable panel works without configuration. No ancestor means the viewport.

## What it does not do

- **It cannot animate if the script does not run.** That is the trade. The content is visible and nothing moves. If you need the animation for a screenshot tool that does not execute scripts, you will not get it, and that is the correct outcome.
- **Content below the fold stays hidden until it is reached.** That is the effect. Anything that reads the page without scrolling, a print, a PDF export, a screenshot of the top of the page, will not see the rest. Print styles are included; a headless screenshot is not a print job.
- **One observer per element.** For a long list, put `data-curtain` on the group, not on every row.
- **No stagger by itself.** Set `--curtain-delay` per element.
- **Reduced motion means no reveal at all**, not a faster one. Some authors prefer a quick fade; this one shows the content and moves nothing.

## Demo

Live: https://ahmdsaladin.vercel.app/components/curtain/

`demo/curtain-demo.html` is the whole demo in one file: open it from disk, no server, no install, no build. It inlines `curtain.css` and `curtain.js`, so the file you open is the file you ship. Scroll any of the three lists and watch each card count its own visible blocks.

Download the pack: https://ahmdsaladin.vercel.app/downloads/curtain-pack.zip

## Licence

MIT. Use it anywhere, including client work and paid products.
