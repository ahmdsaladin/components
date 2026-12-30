export interface ProofProps {
  /** Elements to measure. Default '[data-proof-header]'. */
  headerSelector?: string;
}

export default function Proof(props: ProofProps): null;

export interface ProofApi {
  /** Read the pinned header height and publish it as --proof-header. */
  measure(selector?: string): number;
  /** The published number, in px. */
  headerHeight(): number;
  /** Share the page's resize listener. Returns an unsubscribe. */
  subscribe(fn: () => void): { unsubscribe(): void };
}

declare global {
  interface Window {
    Proof: ProofApi;
  }
}
