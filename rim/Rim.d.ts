export default function Rim(): null;

export interface RimApi {
  /** Re-check whether this element's ring will be clipped. */
  check(el: Element): void;
}

declare global {
  interface Window {
    Rim: RimApi;
  }
}
