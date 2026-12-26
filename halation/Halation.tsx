'use client';

import type { CSSProperties } from 'react';

/**
 * Halation
 * Warm light bleed over whatever sits behind it, from the composited frame
 * rather than from a shadow on one element. MIT, no dependencies.
 */

export interface HalationProps {
  radius?: number;
  gain?: number;
  threshold?: number;
  saturate?: number;
  tint?: string;
  tintStrength?: number;
  intensity?: number;
  blend?: CSSProperties['mixBlendMode'];
  className?: string;
  style?: CSSProperties;
}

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

const css = ({ radius, gain, threshold, saturate, tint, tintStrength, intensity, blend }: Required<Omit<HalationProps, 'className' | 'style'>>) => ({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  mixBlendMode: blend,
  opacity: intensity,
  background: `rgba(${tint}, ${tintStrength})`,
  WebkitBackdropFilter: `blur(${radius}px) brightness(${gain}) contrast(${threshold}) saturate(${saturate})`,
  backdropFilter: `blur(${radius}px) brightness(${gain}) contrast(${threshold}) saturate(${saturate})`
});

export default function Halation(props: HalationProps) {
  const opts = { ...DEFAULTS, ...props };
  const { className, style, ...rest } = opts;
  return <div aria-hidden="true" className={className} style={{ ...css(opts), ...style }} {...rest} />;
}
