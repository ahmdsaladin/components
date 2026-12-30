'use client';

import { useEffect, useRef } from 'react';
import './curtain.js';

/* Curtain: reveal on scroll that cannot strand content.
   MIT. No dependencies. Needs curtain.css.

   The reveal lives in curtain.js, the same file the plain HTML version uses, so
   there is one implementation rather than two that can drift. That import is a
   side effect on purpose and package.json lists curtain.js under "sideEffects"
   so a production bundle keeps it. */

export default function Curtain({
  children,
  className = '',
  delay = 0,
  shift,
  duration,
  style,
  ...rest
}) {
  const el = useRef(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const api = typeof window !== 'undefined' ? window.Curtain : null;
    if (!api) {
      if (typeof console !== 'undefined') {
        console.error(
          '[curtain] The reveal is missing: window.Curtain is undefined. A ' +
            'bundler dropped the side-effect import of curtain.js. Keep ' +
            '"sideEffects" in curtain\'s package.json, or load curtain.js ' +
            'yourself before rendering this component.'
        );
      }
      return;
    }
    api.attach(node);
    return () => api.detach(node);
  }, []);

  const vars = {};
  if (delay) vars['--curtain-delay'] = `${delay}ms`;
  if (shift != null) vars['--curtain-shift'] = `${shift}px`;
  if (duration) vars['--curtain-duration'] = `${duration}ms`;

  return (
    <div
      ref={el}
      data-curtain=""
      className={className}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
