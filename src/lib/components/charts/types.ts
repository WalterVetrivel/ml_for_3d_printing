export type Point = { x: number; y: number; label?: string };
export type Series = { name: string; points: Point[] };
export type Bar = { label: string; value: number };

/** Series colours in fixed order. A series keeps its colour when others are hidden. */
export const SERIES_COLOURS = ['var(--data-1)', 'var(--data-2)', 'var(--data-3)'] as const;
/** Marker shapes in the same order, so series differ by shape as well as colour. */
export const SERIES_SHAPES = ['circle', 'square', 'triangle'] as const;
