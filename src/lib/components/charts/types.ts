export type Point = { x: number; y: number; label?: string };
/** `slot` fixes the series colour and shape (0–3), so a series keeps them when others hide. */
/** `draw` overrides the chart kind for one series: a long line can skip its point marks. */
export type Series = {
	name: string;
	points: Point[];
	slot?: number;
	draw?: 'line' | 'points' | 'both';
};
export type Bar = { label: string; value: number };

/** Series colours in fixed order. A series keeps its colour when others are hidden. */
export const SERIES_COLOURS = [
	'var(--data-1)',
	'var(--data-2)',
	'var(--data-3)',
	'var(--data-4)'
] as const;
/** Marker shapes in the same order, so series differ by shape as well as colour. */
export const SERIES_SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;

/** Maps data values to SVG units, and the edges of the plot area. Passed to chart overlays. */
export type Scales = {
	x: (v: number) => number;
	y: (v: number) => number;
	left: number;
	right: number;
	top: number;
	bottom: number;
};
