import type { CanvasHTMLAttributes } from 'react';

export interface DitherProps extends CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Gradient start, any CSS colour. Default '#000000'. */
  from?: string;
  /** Gradient end, any CSS colour. Default '#1e1e28'. */
  to?: string;
  /** Gradient direction in degrees, matching CSS `linear-gradient`. Default 180. */
  angle?: number;
  /** Dither strength, 0 to 1. 0 is the banded shader, 1 is half a level of noise. Default 1. */
  amount?: number;
}

export default function Dither(props: DitherProps): JSX.Element;
