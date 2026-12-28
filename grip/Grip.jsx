'use client';

import { useEffect } from 'react';
import './grip.js';

/* Grip: a scroll lock that holds the page still.
   MIT. No dependencies.

   The lock itself lives in grip.js, the same file the plain HTML version uses.
   That import is a side effect on purpose and package.json lists grip.js under
   "sideEffects" so a production bundle keeps it. */

export default function Grip({ active = true }) {
  useEffect(() => {
    if (!active) return;
    const api = typeof window !== 'undefined' ? window.Grip : null;
    if (!api) {
      if (typeof console !== 'undefined') {
        console.error(
          '[grip] The lock is missing: window.Grip is undefined. A bundler ' +
            'dropped the side-effect import of grip.js. Keep "sideEffects" in ' +
            'grip\'s package.json, or load grip.js yourself.'
        );
      }
      return;
    }
    api.lock();
    return () => api.unlock();
  }, [active]);

  return null;
}
