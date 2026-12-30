'use client';

import { useEffect } from 'react';
import './proof.js';

export interface ProofProps {
  headerSelector?: string;
}

export default function Proof({ headerSelector = '[data-proof-header]' }: ProofProps) {
  useEffect(() => {
    const api = typeof window !== 'undefined' ? (window as any).Proof : null;
    if (!api) return;
    api.measure(headerSelector);
    const sub = api.subscribe(() => api.measure(headerSelector));
    return () => sub.unsubscribe();
  }, [headerSelector]);

  return null;
}
