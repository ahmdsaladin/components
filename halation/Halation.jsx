'use client';

/**
 * Halation
 * Warm light bleed over whatever sits behind it, from the composited frame
 * rather than from a shadow on one element. MIT, no dependencies.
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
  return <div aria-hidden="true" className={className} style={{ ...css(opts), ...style }} {...rest} />;
}
