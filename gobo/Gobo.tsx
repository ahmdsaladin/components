'use client';

import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

/* Gobo: a pointer-follow light that stays inside its frame.
   MIT. No dependencies. Needs gobo.css. */

export type GoboProps = {
  children?: ReactNode;
  /** Warm-to-cool tint as an RGB triplet, e.g. "255, 214, 170". */
  color?: string;
  /** Diameter of the light in px. */
  size?: number;
  /** Peak alpha at the centre of the light, 0 to 1. */
  intensity?: number;
  className?: string;
  style?: CSSProperties;
} & Omit<HTMLAttributes<HTMLDivElement>, 'color'>;

export default function Gobo({
  children,
  className = '',
  color,
  size,
  intensity,
  style,
  ...rest
}: GoboProps) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const glow = el.querySelector<HTMLElement>('[data-gobo-glow]');
    if (!glow) return;

    let queued = 0;
    let clientX = 0;
    let clientY = 0;
    let seen = false;

    const paint = () => {
      queued = 0;
      // The light is a child of the frame, so the frame's box is the whole
      // coordinate system. No scroll position to account for.
      const box = el.getBoundingClientRect();
      const x = clientX - box.left - el.clientLeft;
      const y = clientY - box.top - el.clientTop;
      glow.style.transform = `translate3d(calc(${x}px - 50%), calc(${y}px - 50%), 0)`;
    };

    const schedule = () => {
      if (!queued) queued = requestAnimationFrame(paint);
    };

    const follow = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!seen) {
        seen = true;
        el.setAttribute('data-gobo-active', '');
      }
      schedule();
    };

    const hide = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      el.removeAttribute('data-gobo-active');
    };

    el.addEventListener('pointermove', follow, { passive: true });
    el.addEventListener('pointerdown', follow, { passive: true });
    el.addEventListener('pointerleave', hide, { passive: true });

    return () => {
      el.removeEventListener('pointermove', follow);
      el.removeEventListener('pointerdown', follow);
      el.removeEventListener('pointerleave', hide);
      if (queued) cancelAnimationFrame(queued);
    };
  }, []);

  const vars: CSSProperties = {};
  if (color) (vars as Record<string, string>)['--gobo-color'] = color;
  if (size) (vars as Record<string, string>)['--gobo-size'] = `${size}px`;
  if (intensity) (vars as Record<string, string>)['--gobo-intensity'] = String(intensity);

  return (
    <div
      ref={frame}
      className={`gobo ${className}`.trim()}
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
