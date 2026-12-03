import { createRng, shuffle } from './rng.ts';
import type { Matrix, Vector } from './types.ts';

/**
 * Splits rows into a training set and a test set at random. The same seed gives the same split.
 * The test set gets round(rows × testShare) rows, at least one when there are two or more rows.
 */
export function trainTestSplit<T>(
	rows: readonly T[],
	testShare: number,
	seed: number
): { train: T[]; test: T[] } {
	if (!(testShare > 0 && testShare < 1)) throw new Error('testShare must be between 0 and 1');
	const shuffled = shuffle(rows, createRng(seed));
	const nTest = Math.min(rows.length - 1, Math.max(1, Math.round(rows.length * testShare)));
	return { test: shuffled.slice(0, nTest), train: shuffled.slice(nTest) };
}

export type Scaler = { mean: Vector; sd: Vector };

/**
 * Learns each column's mean and standard deviation (like scikit-learn's StandardScaler, which
 * divides by n). A column with no spread keeps sd 1, so it is left as it is.
 */
export function fitScaler(X: Matrix): Scaler {
	const n = X.length;
	const d = X[0]?.length ?? 0;
	const mean = Array.from({ length: d }, (_, j) => X.reduce((s, r) => s + r[j], 0) / n);
	const sd = mean.map((m, j) => {
		const v = X.reduce((s, r) => s + (r[j] - m) ** 2, 0) / n;
		return v > 0 ? Math.sqrt(v) : 1;
	});
	return { mean, sd };
}

/** Rescales columns so each has mean 0 and standard deviation 1, using a fitted scaler. */
export function transform(X: Matrix, scaler: Scaler): Matrix {
	return X.map((r) => r.map((v, j) => (v - scaler.mean[j]) / scaler.sd[j]));
}

/** Fits a scaler and applies it in one step. */
export function standardise(X: Matrix): { X: Matrix } & Scaler {
	const scaler = fitScaler(X);
	return { X: transform(X, scaler), ...scaler };
}
