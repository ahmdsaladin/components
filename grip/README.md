# Grip

A scroll lock that holds the page still. Plain HTML or React, one file, no dependencies.

The rest of the line: [Sift](https://ahmdsaladin.vercel.app/components/sift/), [Halation](https://ahmdsaladin.vercel.app/components/halation/), [Curtain](https://ahmdsaladin.vercel.app/components/curtain/), [Dither](https://ahmdsaladin.vercel.app/components/dither/), [Gobo](https://ahmdsaladin.vercel.app/components/gobo/), **Grip**. Each one fixes something a competent developer has already tried and got wrong, and each one carries the measurement that shows it.

## What it fixes

Open a dialog and lock the page the obvious way:

```js
document.documentElement.style.overflow = 'hidden';
```

Two things happen, and both are visible to the person using the page.

1. **The page jumps sideways.** The scrollbar is part of the viewport's width. Take it away and the viewport is about 15px wider, so everything centred in it moves by half of that, and everything full-width grows. Close the dialog and it jumps back. On a page with a fixed header the header moves too, because a fixed element is positioned against the viewport, which is exactly the box that changed.
2. **On iOS Safari it does not lock at all.** `overflow: hidden` on the document stops a mouse wheel. It does nothing to a finger: the page behind the dialog keeps scrolling, and the dialog appears to slide around under it.

Grip pins the body instead of asking the document to stop: the page stops being scrollable rather than being told not to scroll. It measures the scrollbar's width first and gives that width back as padding, so nothing moves. Then it restores the scroll offset on unlock, because a pinned body reports an offset of zero and the page would otherwise reopen at the top.

## The measurement

Both versions run on the same page, one after the other, with a real 10px layout scrollbar. The numbers are pixels of movement while the page is locked, and pixels of scroll offset lost after unlocking.

| What is measured | `overflow: hidden` | Grip |
| --- | --- | --- |
| Fixed header's content moves | 5 px | 0 px |
| Content block's left edge moves | 5 px | 0 px |
| Scroll offset lost after unlocking | 0 px | 0 px |

5px is half of a 10px scrollbar, which is the whole failure: the page re-centres itself in the width the scrollbar used to take. The demo runs this measurement live, in both columns, every time you open it, so the numbers are from your browser and not from this table.

The third row is honest about the desktop case: a plain `overflow: hidden` does keep the offset in Chrome, so Grip is not fixing a jump there. Grip's value in that row is on the engines where the pinned body resets the offset, and in the dialog case below.

## Use it without React

```html
<link rel="stylesheet" href="grip.css" />
<script src="grip.js"></script>

<script>
  Grip.lock();    // stop the page, remember where it was
  Grip.unlock();  // put it back
</script>
```

`Grip.toggle(on)` does both, and `Grip.locked()` returns how many locks are held. Locks nest: two dialogs opening and closing in any order leave the page exactly as it started.

Give any fixed or sticky element `data-grip-fixed` and `grip.css` hands it the scrollbar's width back, so it does not move either. The width is published as `--grip-gutter` on the document while locked, for anything else that needs it.

```html
<header class="bar" data-grip-fixed>...</header>
```

## Use it with React

```jsx
import Grip from './Grip.jsx';

{open && <Grip />}
```

It renders nothing and holds the lock while it is mounted. `active={false}` keeps it mounted without locking.

## What it does not do

- **It does not trap focus, close on Escape, or manage `aria-modal`.** A dialog needs those, and they are not this component's job. The demo shows the four lines that do them for a `<dialog>`-shaped element.
- **It does not stop a nested scroller inside the dialog.** That is what you want, and `overscroll-behavior: contain` on the scroller stops it chaining to the page.
- **It changes the body's inline style while locked**, and restores exactly what was there. If something else also writes `document.body.style` while a lock is held, the last write wins.

## Demo

`demo/index.html` is the whole demo in one file: open it from disk, no server, no install. It runs the comparison above on load and prints the numbers, and it contains a real dialog to lock against.

## Licence

MIT. Use it anywhere, including client work and paid products.
