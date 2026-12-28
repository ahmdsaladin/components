export interface GripProps {
  /** Lock the page while true. Default true. */
  active?: boolean;
}

export default function Grip(props: GripProps): null;

export interface GripApi {
  /** Stop the page scrolling without moving it. Nests. */
  lock(): number;
  /** Undo one lock, and restore the scroll position when the last one goes. */
  unlock(): number;
  toggle(on: boolean): number;
  /** How many locks are held right now. */
  locked(): number;
}

declare global {
  interface Window {
    Grip: GripApi;
  }
}
