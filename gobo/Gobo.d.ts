import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export interface GoboProps extends HTMLAttributes<HTMLDivElement> {
  /** Light colour as an "r, g, b" string. Default '255, 214, 170'. */
  color?: string;
  /** Diameter of the light, a number of px or any CSS length. Default 360. */
  size?: number | string;
  /** Peak opacity of the light, 0 to 1. Default 0.55. */
  intensity?: number | string;
  children?: ReactNode;
}

export default function Gobo(props: GoboProps): JSX.Element;
