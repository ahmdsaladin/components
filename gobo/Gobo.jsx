'use client';

import { useEffect, useRef } from 'react';
import './gobo.js';

/* Gobo: a pointer-follow light that stays inside its frame.
   MIT. No dependencies. Needs gobo.css.

   The pointer handling lives in gobo.js, the same file the plain HTML version
   uses, so there is one implementation and one set of listeners for the page
   rather than three listeners per light. That import is a side effect on
   purpose and package.json lists gobo.js under "sideEffects" so a production
   bundle keeps it. */

export default function Gobo({
  children,
  className = '',
  color,
  size,
  intensity,
  style,
  ...rest
}) {
  const frame = useRef(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const api = typeof window !== 'undefined' ? window.Gobo : null;
    if (!api) {
      if (typeof console !== 'undefined') {
        console.error(
          '[gobo] The pointer handling is missing: window.Gobo is undefined. A ' +
            'bundler dropped the side-effect import of gobo.js. Keep ' +
            '"sideEffects" in gobo\'s package.json, or load gobo.js yourself.'
        );
      }
      return;
    }
    api.attach(el);
    return () => api.detach(el);
  }, []);

  const vars = {};
  if (color) vars['--gobo-color'] = color;
  if (size) vars['--gobo-size'] = typeof size === 'number' ? `${size}px` : size;
  if (intensity) vars['--gobo-intensity'] = intensity;

  return (
    <div
      ref={frame}
      className={`gobo ${className}`.trim()}
      data-gobo=""
      style={{ ...vars, ...style }}
      {...rest}
    >
      <div className="gobo__track" data-gobo-track>
        {children}
      </div>
      <div className="gobo__glow" data-gobo-glow />
    </div>
  );
}
