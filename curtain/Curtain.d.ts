import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export interface CurtainProps extends HTMLAttributes<HTMLDivElement> {
  /** Delay before the reveal starts, in ms. Default 0. */
  delay?: number;
  /** Distance the content travels up into place, in px. Default 24. */
  shift?: number;
  /** Duration of the reveal, in ms. Default 600. */
  duration?: number;
  children?: ReactNode;
}

export default function Curtain(props: CurtainProps): JSX.Element;
