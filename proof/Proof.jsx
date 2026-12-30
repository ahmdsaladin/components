'use client';

import { useEffect } from 'react';
import './proof.js';

/* Proof: a page that prints, and that lands where it should when you jump to it.
   MIT. No dependencies.

   The measuring lives in proof.js, the same file the plain HTML version uses.
   That import is a side effect on purpose and package.json lists proof.js under
   "sideEffects" so a production bundle keeps it. */

export default function Proof({ headerSelector = '[data-proof-header]' }) {
  useEffect(() => {
    const api = typeof window !== 'undefined' ? window.Proof : null;
    if (!api) {
      if (typeof console !== 'undefined') {
        console.error(
          '[proof] The measurement is missing: window.Proof is undefined. A ' +
            'bundler dropped the side-effect import of proof.js. Keep ' +
            '"sideEffects" in proof\'s package.json, or load proof.js yourself.'
        );
      }
      return;
    }
    api.measure(headerSelector);
    /* One resize listener for the page, shared with every other mounted
       component and with the plain-HTML build. */
    const sub = api.subscribe(() => api.measure(headerSelector));
    return () => sub.unsubscribe();
  }, [headerSelector]);

  return null;
}
