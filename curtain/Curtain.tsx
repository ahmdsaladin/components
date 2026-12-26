'use client';

import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

/* Curtain: reveal on scroll that cannot strand content.
   MIT. No dependencies. Needs curtain.css. */

export type CurtainProps = {
  children?: ReactNode;
  /** Stagger, in ms, before this element reveals. */
  delay?: number;
  /** Distance in px the element travels as it reveals. Default 24. */
  shift?: number;
  /** Transition length in ms. Default 600. */
  duration?: number;
  className?: string;
  style?: CSSProperties;
} & HTMLAttributes<HTMLDivElement>;

export default function Curtain({
  children,
  className = '',
  delay = 0,
  shift,
  duration,
  style,
  ...rest
}: CurtainProps) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node) return;

    const reduced =
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver !== 'function') return;

    let scroller: HTMLElement | null = node.parentElement;
    while (scroller && scroller !== document.body && scroller !== document.documentElement) {
      const oy = getComputedStyle(scroller).overflowY;
      if (oy === 'auto' || oy === 'scroll') break;
      scroller = scroller.parentElement;
    }
    if (scroller === document.body || scroller === document.documentElement) scroller = null;

    const edge = () =>
      scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;

    // Already on screen: reveal it and never hide it.
    if (node.getBoundingClientRect().top < edge()) {
      node.setAttribute('data-curtain-revealed', '');
      return;
    }

    let ticking = 0;
    let observer: IntersectionObserver | null = null;
    const host: HTMLElement | Window = scroller || window;

    const stop = () => {
      if (observer) { observer.disconnect(); observer = null; }
      host.removeEventListener('scroll', onScroll);
    };

    const show = () => {
      if (node.hasAttribute('data-curtain-revealed')) return;
      node.setAttribute('data-curtain-revealed', '');
      stop();
    };

    // Second path to the same outcome, in case the observer is ever missed.
    const check = () => {
      ticking = 0;
      if (node.getBoundingClientRect().top < edge()) show();
    };

    const onScroll = () => {
      if (!ticking) ticking = requestAnimationFrame(check);
    };

    node.setAttribute('data-curtain-armed', '');

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) { show(); break; }
        }
      },
      { root: scroller, rootMargin: '0px 0px -8% 0px', threshold: 0 }
    );
    observer.observe(node);
    host.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      stop();
      if (ticking) cancelAnimationFrame(ticking);
    };
  }, []);

  const vars = {} as Record<string, string>;
  if (delay) vars['--curtain-delay'] = `${delay}ms`;
  if (shift != null) vars['--curtain-shift'] = `${shift}px`;
  if (duration) vars['--curtain-duration'] = `${duration}ms`;

  return (
    <div
      ref={el}
      data-curtain=""
      className={className}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
