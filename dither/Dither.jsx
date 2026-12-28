'use client';

import { useEffect, useRef } from 'react';
import './dither.js';

/* Dither: a gradient drawn by a shader, without the steps.
   MIT. No dependencies. Importing dither.js gives this file the renderer, so
   there is one copy of the shader rather than two that can drift apart.

   That import is a side effect on purpose, and package.json lists dither.js
   under "sideEffects" so a production bundle keeps it. Without that entry a
   bundler is free to drop it, and the canvas renders blank with no error. */

const warn = () => {
  if (typeof console !== 'undefined') {
    console.error(
      '[dither] The renderer is missing: window.Dither is undefined, so this ' +
        'canvas cannot draw. A bundler dropped the side-effect import of ' +
        'dither.js. Keep "sideEffects" in dither\'s package.json, or load ' +
        'dither.js yourself before rendering this component.'
    );
  }
};

export default function Dither({
  from = '#000000',
  to = '#1e1e28',
  angle = 180,
  amount = 1,
  className = '',
  style,
  ...rest
}) {
  const canvas = useRef(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const api = typeof window !== 'undefined' ? window.Dither : null;
    if (!api) {
      warn();
      return;
    }
    // attach() draws once and owns the resize observer.
    api.attach(node);
    return () => api.detach(node);
  }, []);

  // A prop change is a new picture, and no resize will fire for it.
  useEffect(() => {
    const node = canvas.current;
    const api = typeof window !== 'undefined' ? window.Dither : null;
    if (!node || !api) return;
    if (!node.hasAttribute('data-dither-ready')) return; // the first effect drew it
    api.draw(node);
  }, [from, to, angle, amount]);

  return (
    <canvas
      ref={canvas}
      data-dither=""
      className={className}
      style={{
        '--dither-from': from,
        '--dither-to': to,
        '--dither-angle': `${angle}deg`,
        '--dither-amount': String(amount),
        display: 'block',
        width: '100%',
        height: '100%',
        ...style,
      }}
      {...rest}
    />
  );
}
