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
}

declare global {
  interface Window {
    Proof: ProofApi;
  }
}
