'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

/**
 * Sift / Grain
 * Film grain that is one noise cell per device pixel, at any zoom, on any screen.
 * MIT. No dependencies.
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

function mulberry32(a) {
  let s = a >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Build the grain tile as a PNG data URL.
 * Pure: same options give the same tile, byte for byte.
 * Call it in the browser for the component, or in Node with a canvas
 * polyfill when you are exporting at print size.
 */
export type GrainTone = 'mono' | 'color';

export interface GrainOptions {
  seed?: number;
  size?: number;
  tone?: GrainTone;
  tile?: number;
  spread?: number;
}

export interface GrainProps extends GrainOptions {
  intensity?: number;
  blend?: CSSProperties['mixBlendMode'];
  animate?: boolean;
  fps?: number;
  className?: string;
  style?: CSSProperties;
}

export function renderGrainTile(options: GrainOptions = {}): string | null {
  const { seed, size, tone, tile, spread } = { ...DEFAULTS, ...options };
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = tile;
  canvas.height = tile;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const image = ctx.createImageData(tile, tile);
  const data = image.data;
  const rand = mulberry32(seed * 2654435761);
  const cell = Math.max(1, Math.round(size));
  const mid = 128;
  const amp = 127.5 * spread;

  for (let y = 0; y < tile; y += cell) {
    for (let x = 0; x < tile; x += cell) {
      const base = mid + (rand() - 0.5) * 2 * amp;
      const r = tone === 'color' ? base + (rand() - 0.5) * 24 : base;
      const g = base + (tone === 'color' ? (rand() - 0.5) * 24 : 0);
      const b = tone === 'color' ? base + (rand() - 0.5) * 24 : base;
      const rc = Math.max(0, Math.min(255, Math.round(r)));
      const gc = Math.max(0, Math.min(255, Math.round(g)));
      const bc = Math.max(0, Math.min(255, Math.round(b)));
      const yEnd = Math.min(tile, y + cell);
      const xEnd = Math.min(tile, x + cell);
      for (let py = y; py < yEnd; py++) {
        let i = (py * tile + x) * 4;
        for (let px = x; px < xEnd; px++) {
          data[i] = rc;
          data[i + 1] = gc;
          data[i + 2] = bc;
          data[i + 3] = 255;
          i += 4;
        }
      }
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
}

const KEYFRAMES = 'sift-grain-drift';

function ensureKeyframes() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('sift-grain-style')) return;
  const style = document.createElement('style');
  style.id = 'sift-grain-style';
  style.textContent = `@keyframes ${KEYFRAMES}{to{background-position:calc(-1 * var(--sift-tile)) calc(-1 * var(--sift-tile))}}`;
  document.head.appendChild(style);
}

export default function Grain(props: GrainProps) {
  const opts = { ...DEFAULTS, ...props };
  const { seed, size, tone, intensity, blend, animate, fps, tile, spread, className, style, ...rest } = opts;
  void rest;

  const [url, setUrl] = useState<string | null>(null);
  const [dpr, setDpr] = useState(1);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);
  const host = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureKeyframes();
    const read = () => setDpr(Math.min(window.devicePixelRatio || 1, 4));
    read();
    window.addEventListener('resize', read);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setReduced(mq.matches);
    onMotion();
    mq.addEventListener ? mq.addEventListener('change', onMotion) : mq.addListener(onMotion);
    return () => {
      window.removeEventListener('resize', read);
      mq.removeEventListener ? mq.removeEventListener('change', onMotion) : mq.removeListener(onMotion);
    };
  }, []);

  useEffect(() => {
    if (intensity <= 0) {
      setUrl(null);
      return;
    }
    setUrl(renderGrainTile({ seed, size, tone, tile, spread }));
  }, [seed, size, tone, tile, spread, intensity]);

  useEffect(() => {
    const node = host.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]) => entries.forEach(entry => setInView(entry.isIntersecting)),
      { rootMargin: '120px' }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const tileCss = tile / dpr;
  const running = Boolean(animate && !reduced && inView && url);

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
        backgroundImage: url ? `url(${url})` : 'none',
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
