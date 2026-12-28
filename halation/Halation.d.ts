import type { CSSProperties, HTMLAttributes } from 'react';

export interface HalationProps extends HTMLAttributes<HTMLDivElement> {
  /** Blur radius in px. How far the light reaches. Default 20. */
  radius?: number;
  /** Brightness of the bleed. Default 1.5. */
  gain?: number;
  /** Contrast applied to the backdrop before it is composited. Default 3. */
  threshold?: number;
  /** Saturation of the bleed. Default 1.35. */
  saturate?: number;
  /** Tint as an "r, g, b" string. Default '255, 110, 40'. */
  tint?: string;
  /** Weight of the tint in the layer. Default 0.09. */
  tintStrength?: number;
  /** Opacity of the whole layer, 0 to 1. Default 0.3. */
  intensity?: number;
  /** Any CSS mix-blend-mode. Default 'screen'. */
  blend?: CSSProperties['mixBlendMode'];
}

export default function Halation(props: HalationProps): JSX.Element | null;
