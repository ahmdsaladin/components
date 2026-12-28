# Eight components

Eight small front-end components. Each one fixes something that is easy to get wrong and hard to notice: film grain that stays one device pixel at any pixel ratio, light bleed that reads the frame behind it, a scroll reveal that cannot strand content, a shader gradient without bands, a pointer light that cannot leave its frame, a scroll lock that does not move the page, a dark site that prints, and a focus ring that survives a forced-colours palette.

MIT, no dependencies, no build step. Every component works in plain HTML as well as in React, ships its own types, and carries the measurement that shows the difference rather than claiming it.

All of them running: https://ahmdsaladin.vercel.app/components/

## Sift

Film grain that stays one device pixel on every screen and in every export.

```
npm install @ahmdsaladin/sift
```

Demo: https://ahmdsaladin.vercel.app/components/sift/ · npm: https://www.npmjs.com/package/@ahmdsaladin/sift · folder: [`sift/`](sift/)

## Halation

Warm light bleed that reads the composited frame behind it, so highlights bloom the way film does.

```
npm install @ahmdsaladin/halation
```

Demo: https://ahmdsaladin.vercel.app/components/halation/ · npm: https://www.npmjs.com/package/@ahmdsaladin/halation · folder: [`halation/`](halation/)

## Curtain

Reveal on scroll that cannot strand content: it never hides anything a script cannot give back.

```
npm install @ahmdsaladin/curtain
```

Demo: https://ahmdsaladin.vercel.app/components/curtain/ · npm: https://www.npmjs.com/package/@ahmdsaladin/curtain · folder: [`curtain/`](curtain/)

## Dither

A full-bleed gradient drawn by a shader, without the bands a shader always has.

```
npm install @ahmdsaladin/dither
```

Demo: https://ahmdsaladin.vercel.app/components/dither/ · npm: https://www.npmjs.com/package/@ahmdsaladin/dither · folder: [`dither/`](dither/)

## Gobo

A pointer-follow light that lands under the cursor inside any scrolling container, and cannot escape the frame it belongs to.

```
npm install @ahmdsaladin/gobo
```

Demo: https://ahmdsaladin.vercel.app/components/gobo/ · npm: https://www.npmjs.com/package/@ahmdsaladin/gobo · folder: [`gobo/`](gobo/)

## Grip

A scroll lock that holds the page still: no sideways jump when the scrollbar goes, no leaked scrolling on iOS, and the scroll offset comes back exactly.

```
npm install @ahmdsaladin/grip
```

Demo: https://ahmdsaladin.vercel.app/components/grip/ · npm: https://www.npmjs.com/package/@ahmdsaladin/grip · folder: [`grip/`](grip/)

## Proof

A dark site that prints: white paper, dark ink, no chrome, nothing cut across a page boundary, and in-page links that land below a sticky header instead of under it.

```
npm install @ahmdsaladin/proof
```

npm: https://www.npmjs.com/package/@ahmdsaladin/proof · folder: [`proof/`](proof/) · the demo is `demo/index.html` in the package

## Rim

A focus ring that cannot be clipped and cannot disappear: an outline rather than a box-shadow, drawn inside the element when something above it clips.

```
npm install @ahmdsaladin/rim
```

npm: https://www.npmjs.com/package/@ahmdsaladin/rim · folder: [`rim/`](rim/) · the demo is `demo/index.html` in the package

## What is in each folder

The React component as both `.jsx` and `.tsx`, its types as `.d.ts`, the stylesheet and script where the component has one for plain HTML, and a README that states the failure it fixes, how to use it, and the numbers from the measurement. No build step, no dependencies, nothing to configure. Copy the file you need.

## Licence

MIT. Copyright (c) 2026 Ahmed A. Saladin. Use it at work, in a product, in something you sell. No attribution required.
