'use client';

import { useEffect, useRef, type CSSProperties, type CanvasHTMLAttributes } from 'react';
import './dither.js';

/* Dither: a gradient drawn by a shader, without the steps.
   MIT. No dependencies. Importing dither.js gives this file the renderer, so
   there is one copy of the shader rather than two that can drift apart. */

export type DitherProps = {
  /** Start colour, any CSS colour. */
  from?: string;
  /** End colour, any CSS colour. */
  to?: string;
  /** CSS gradient angle in degrees. 180 runs top to bottom. */
  angle?: number;
  /** 0 draws the raw gradient, 1 adds the half step of noise. */
  amount?: number;
  className?: string;
  style?: CSSProperties;
} & CanvasHTMLAttributes<HTMLCanvasElement>;

declare global {
  interface Window {
    Dither?: {
      attach: (canvas: HTMLCanvasElement) => HTMLCanvasElement;
      draw: (canvas: HTMLCanvasElement) => HTMLCanvasElement;
    };
  }
}

export default function Dither({
  from = '#000000',
  to = '#1e1e28',
  angle = 180,
  amount = 1,
  className = '',
  style,
  ...rest
}: DitherProps) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const node = canvas.current;
    if (!node || !window.Dither) return;
    const api = window.Dither;
    api.attach(node);

    let last = '';
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => {
        const rect = node.getBoundingClientRect();
        const key = Math.round(rect.width) + 'x' + Math.round(rect.height);
        if (key === last) return;
        last = key;
        api.draw(node);
      });
      observer.observe(node);
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      className={className}
      style={
        {
          '--dither-from': from,
          '--dither-to': to,
          '--dither-angle': `${angle}deg`,
          '--dither-amount': String(amount),
          display: 'block',
          width: '100%',
          height: '100%',
          ...style,
        } as CSSProperties
      }
      {...rest}
    />
  );
}
