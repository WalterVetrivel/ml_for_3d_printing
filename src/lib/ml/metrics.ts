import type { Vector } from './types.ts';

/** Mean absolute error: how far off the predictions are, on average, in the label's unit. */
export function mae(yTrue: Vector, yPred: Vector): number {
	return yTrue.reduce((s, v, i) => s + Math.abs(v - yPred[i]), 0) / yTrue.length;
}

/** Mean squared error: like MAE, but big misses count much more. */
export function mse(yTrue: Vector, yPred: Vector): number {
	return yTrue.reduce((s, v, i) => s + (v - yPred[i]) ** 2, 0) / yTrue.length;
}

/** Root mean squared error: MSE back in the label's unit. */
export function rmse(yTrue: Vector, yPred: Vector): number {
	return Math.sqrt(mse(yTrue, yPred));
}

/** R²: the share of the variation in the label that the model explains. 1 is perfect. */
export function r2(yTrue: Vector, yPred: Vector): number {
	const m = yTrue.reduce((s, v) => s + v, 0) / yTrue.length;
	const total = yTrue.reduce((s, v) => s + (v - m) ** 2, 0);
	const residual = yTrue.reduce((s, v, i) => s + (v - yPred[i]) ** 2, 0);
	return total === 0 ? 0 : 1 - residual / total;
}

export type Confusion = { tp: number; fp: number; fn: number; tn: number };

/** Counts right and wrong answers when probabilities at or above the threshold count as 1. */
export function confusion(yTrue: Vector, yProb: Vector, threshold = 0.5): Confusion {
	const c = { tp: 0, fp: 0, fn: 0, tn: 0 };
	yTrue.forEach((t, i) => {
		const p = yProb[i] >= threshold ? 1 : 0;
		if (p === 1 && t === 1) c.tp++;
		else if (p === 1) c.fp++;
		else if (t === 1) c.fn++;
		else c.tn++;
	});
	return c;
}

const ratio = (a: number, b: number) => (b === 0 ? 0 : a / b);

export const accuracy = (c: Confusion) => ratio(c.tp + c.tn, c.tp + c.tn + c.fp + c.fn);
/** Of the cases the model called positive, the share that really were. */
export const precision = (c: Confusion) => ratio(c.tp, c.tp + c.fp);
/** Of the real positive cases, the share the model found. */
export const recall = (c: Confusion) => ratio(c.tp, c.tp + c.fn);
export const f1 = (c: Confusion) => {
	const p = precision(c);
	const r = recall(c);
	return ratio(2 * p * r, p + r);
};
