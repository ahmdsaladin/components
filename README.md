# Five components

Five small front-end components. Each one fixes something that is easy to get wrong and hard to notice: film grain that stays one device pixel at any pixel ratio, light bleed that reads the frame behind it, a scroll reveal that cannot strand content, a shader gradient without bands, and a pointer light that cannot leave the frame it belongs to. Each is one file with no dependencies, MIT licensed, and each folder's README carries the measurement that shows the difference rather than claiming it.

All five running: https://ahmdsaladin.vercel.app/components/

## Sift

Film grain that stays one device pixel on every screen and in every export.

```
npm install @ahmdsaladin/sift
```

Demo: https://ahmdsaladin.vercel.app/components/sift/ · npm: https://www.npmjs.com/package/@ahmdsaladin/sift

## Halation

Warm light bleed that reads the composited frame behind it, so highlights bloom the way film does.

```
npm install @ahmdsaladin/halation
```

Demo: https://ahmdsaladin.vercel.app/components/halation/ · npm: https://www.npmjs.com/package/@ahmdsaladin/halation

## Curtain

Reveal on scroll that cannot strand content: it never hides anything a script cannot give back.

```
npm install @ahmdsaladin/curtain
```

Demo: https://ahmdsaladin.vercel.app/components/curtain/ · npm: https://www.npmjs.com/package/@ahmdsaladin/curtain

## Dither

A full-bleed gradient drawn by a shader, without the bands a shader always has.

```
npm install @ahmdsaladin/dither
```

Demo: https://ahmdsaladin.vercel.app/components/dither/ · npm: https://www.npmjs.com/package/@ahmdsaladin/dither

## Gobo

A pointer-follow light that lands under the cursor inside any scrolling container, and cannot escape the frame it belongs to.

```
npm install @ahmdsaladin/gobo
```

Demo: https://ahmdsaladin.vercel.app/components/gobo/ · npm: https://www.npmjs.com/package/@ahmdsaladin/gobo

## What is in each folder

The React component as both `.jsx` and `.tsx`, the stylesheet and script where the component has one for plain HTML, and a README that states the failure it fixes, how to use it, and the numbers from the measurement. No build step, no dependencies, nothing to configure. Copy the file you need.

## Licence

MIT. Copyright (c) 2026 Ahmed A. Saladin. Use it at work, in a product, in something you sell. No attribution required.
