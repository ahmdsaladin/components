'use client';

import { useEffect } from 'react';
import './rim.js';

/* Rim: a focus ring that cannot be clipped and cannot disappear.
   MIT. No dependencies.

   The stylesheet draws the ring; rim.js answers whether something above the
   focused element clips it. That import is a side effect on purpose and
   package.json lists rim.js under "sideEffects" so a production bundle keeps
   it. Mount it once, anywhere. */

export default function Rim() {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.Rim) {
      if (typeof console !== 'undefined') {
        console.error(
          '[rim] The clipping check is missing: window.Rim is undefined. A ' +
            'bundler dropped the side-effect import of rim.js. Keep ' +
            '"sideEffects" in rim\'s package.json, or load rim.js yourself.'
        );
      }
    }
  }, []);

  return null;
}
