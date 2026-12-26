'use client';

import { useEffect, useRef } from 'react';
import './dither.js';

/* Dither: a gradient drawn by a shader, without the steps.
   MIT. No dependencies. Importing dither.js gives this file the renderer, so
   there is one copy of the shader rather than two that can drift apart. */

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
    if (!node || !window.Dither) return;
    const api = window.Dither;
    api.attach(node);

    let last = '';
    let observer = null;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => {
        const rect = node.getBoundingClientRect();
        const key = Math.round(rect.width) + 'x' + Math.round(rect.height);
        if (key === last) return;
        last = key;
        api.draw(node);
      });
      observer.observe(node);
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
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
