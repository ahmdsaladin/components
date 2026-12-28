'use client';

import { useEffect } from 'react';
import './grip.js';

export interface GripProps {
  /** Lock the page while true. Default true. */
  active?: boolean;
}

export default function Grip({ active = true }: GripProps) {
  useEffect(() => {
    if (!active) return;
    const api = typeof window !== 'undefined' ? (window as any).Grip : null;
    if (!api) return;
    api.lock();
    return () => api.unlock();
  }, [active]);

  return null;
}
