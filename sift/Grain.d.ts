import type { HTMLAttributes } from 'react';

export interface GrainOptions {
  /** Same seed, same tile, byte for byte. Default 7. */
  seed?: number;
  /** Grain cell size in device pixels. 1 is 35mm film, 3 or 4 is 16mm. Default 1. */
  size?: number;
  /** 'mono' or 'color'. Default 'mono'. */
  tone?: 'mono' | 'color';
  /** Tile edge in device pixels. Default 256. */
  tile?: number;
  /** Noise range. Lower is flatter, higher is harsher. Default 1. */
  spread?: number;
}

export interface GrainProps extends GrainOptions, HTMLAttributes<HTMLDivElement> {
  /** Opacity of the grain layer, 0 to 1. Default 0.4. */
  intensity?: number;
  /** Any CSS mix-blend-mode. Default 'soft-light'. */
  blend?: string;
  /** Drift, stepped at fps. Default true. */
  animate?: boolean;
  /** Steps per second while drifting. Default 12. */
  fps?: number;
}

/** The grain tile as a PNG data URL, or null where there is no DOM. */
export function renderGrainTile(options?: GrainOptions): string | null;

export default function Grain(props: GrainProps): JSX.Element;
