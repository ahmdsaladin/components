'use client';

import { useEffect, useLayoutEffect, useState } from 'react';

/**
 * Halation
 * Warm light bleed over whatever sits behind it, from the composited frame
 * rather than from a shadow on one element. MIT, no dependencies.
 *
 * The layer only means anything where a backdrop filter exists. Without one it
 * is a flat tint over the whole frame, and in a forced-colours palette it is a
 * wash over the text, so in both cases it draws nothing at all.
 */

const DEFAULTS = {
  radius: 20,
  gain: 1.5,
  threshold: 3,
  saturate: 1.35,
  tint: '255, 110, 40',
  tintStrength: 0.09,
  intensity: 0.3,
  blend: 'screen'
};

const useSafeLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function canBleed() {
  if (typeof window === 'undefined' || typeof CSS === 'undefined' || !CSS.supports) return true;
  return CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
}

const css = ({ radius, gain, threshold, saturate, tint, tintStrength, intensity, blend }) => ({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  mixBlendMode: blend,
  opacity: intensity,
  background: `rgba(${tint}, ${tintStrength})`,
  WebkitBackdropFilter: `blur(${radius}px) brightness(${gain}) contrast(${threshold}) saturate(${saturate})`,
  backdropFilter: `blur(${radius}px) brightness(${gain}) contrast(${threshold}) saturate(${saturate})`
});

export default function Halation(props) {
  const opts = { ...DEFAULTS, ...props };
  const { className, style, ...rest } = opts;
  const [draw, setDraw] = useState(true);

  useSafeLayoutEffect(() => {
    if (!canBleed()) {
      setDraw(false);
      return;
    }
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(forced-colors: active)');
    const sync = () => setDraw(!mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
    else mq.addListener(sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', sync);
      else mq.removeListener(sync);
    };
  }, []);

  if (!draw) return null;
  return <div aria-hidden="true" className={className} style={{ ...css(opts), ...style }} {...rest} />;
}
