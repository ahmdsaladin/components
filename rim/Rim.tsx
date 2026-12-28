'use client';

import { useEffect } from 'react';
import './rim.js';

export default function Rim() {
  useEffect(() => {
    if (typeof window === 'undefined' || !(window as any).Rim) return;
  }, []);
  return null;
}
