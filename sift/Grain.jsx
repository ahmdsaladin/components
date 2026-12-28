'use client';

import { useEffect, useRef, useState } from 'react';
import './grain.js';

/**
 * Sift / Grain
 * Film grain that is one noise cell per device pixel, at any zoom, on any screen.
 * MIT. No dependencies.
 *
 * The pixel work lives in grain.js, the same file the plain HTML version uses,
 * so there is one tile generator rather than two that can drift apart. That
 * import is a side effect on purpose and package.json lists grain.js under
 * "sideEffects" so a production bundle keeps it.
 *
 * This element deliberately does NOT carry data-sift: grain.js paints every
 * [data-sift] on the page from CSS variables, and if this div were one of them
 * the two would fight over the same inline styles and the React props would
 * lose.
 */

const DEFAULTS = {
  seed: 7,
  size: 1,
  tone: 'mono',
  intensity: 0.4,
  blend: 'soft-light',
  animate: true,
  fps: 12,
  tile: 256,
  spread: 1
};

const api = () => (typeof window !== 'undefined' ? window.Sift : null);

/**
 * Build the grain tile as a PNG data URL.
 * Pure: the same options give the same tile, byte for byte.
 * Call it in the browser, or in an export pipeline that has a DOM.
 */
export function renderGrainTile(options = {}) {
  const sift = api();
  if (!sift) return null;
  return sift.tile({ ...DEFAULTS, ...options });
}

const KEYFRAMES = 'sift-drift';

function ensureKeyframes() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('sift-grain-style')) return;
  const style = document.createElement('style');
  style.id = 'sift-grain-style';
  style.textContent = `@keyframes ${KEYFRAMES}{to{background-position:calc(-1 * var(--sift-tile)) calc(-1 * var(--sift-tile))}}`;
  document.head.appendChild(style);
}

export default function Grain(props) {
  const opts = { ...DEFAULTS, ...props };
  const { seed, size, tone, intensity, blend, animate, fps, tile, spread, className, style, ...rest } = opts;

  const [paint, setPaint] = useState('none');
  const [dpr, setDpr] = useState(1);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);
  const host = useRef(null);

  useEffect(() => {
    ensureKeyframes();
    const node = host.current;
    const sift = api();
    if (!node || !sift || !sift.subscribe) return;

    setDpr(Math.min(window.devicePixelRatio || 1, 4));
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /* One set of listeners for the whole page, shared with every other grain
       layer and with the plain-HTML build, instead of three listeners and an
       observer per instance. */
    const sub = sift.subscribe({
      density: () => setDpr(Math.min(window.devicePixelRatio || 1, 4)),
      motion: still => setReduced(still),
      visibility: (el, isVisible) => { if (el === node) setInView(isVisible); }
    });
    sub.observe(node);
    return () => sub.unsubscribe();
  }, []);

  useEffect(() => {
    const sift = api();
    if (!sift) {
      if (typeof console !== 'undefined') {
        console.error(
          '[sift] The tile generator is missing: window.Sift is undefined, so no ' +
            'grain can be drawn. A bundler dropped the side-effect import of ' +
            'grain.js. Keep "sideEffects" in sift\'s package.json, or load ' +
            'grain.js yourself before rendering this component.'
        );
      }
      return;
    }
    if (intensity <= 0) {
      setPaint('none');
      return;
    }
    /* The tile itself lives once on the document, as a custom property: a page
       with forty grain layers would otherwise carry forty copies of a 138KB
       data URL in its own DOM. */
    const value = sift.background({ seed, size, tone, tile, spread });
    setPaint(value);
    return () => sift.releaseBackground(value);
  }, [seed, size, tone, tile, spread, intensity]);

  const tileCss = tile / dpr;
  const running = animate && !reduced && inView && paint !== 'none';

  return (
    <div
      ref={host}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
        opacity: intensity,
        mixBlendMode: blend,
        backgroundImage: paint,
        backgroundRepeat: 'repeat',
        backgroundSize: `${tileCss}px ${tileCss}px`,
        '--sift-tile': `${tileCss}px`,
        animation: running ? `${KEYFRAMES} ${Math.round((1000 / Math.max(1, fps)) * 8)}ms steps(8) infinite` : 'none',
        ...style
      }}
      {...rest}
    />
  );
}
