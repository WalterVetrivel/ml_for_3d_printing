import { lstsq } from './linalg.ts';
import type { Matrix, Vector } from './types.ts';

export type LinearModel = { weights: Vector; bias: number };

/** Ordinary least squares: the straight line (or plane) with the smallest squared error. */
export function fitLinear(X: Matrix, y: Vector): LinearModel {
	const A = X.map((row) => [1, ...row]);
	const [bias, ...weights] = lstsq(A, y);
	return { weights, bias };
}

export function predictLinear(model: LinearModel, X: Matrix): Vector {
	return X.map((row) => row.reduce((s, v, j) => s + v * model.weights[j], model.bias));
}

/**
 * Fits a polynomial of the given degree to one input. x is rescaled to −1…1 inside, which keeps
 * high degrees stable; predictPoly applies the same rescaling.
 */
export type PolyModel = { coefs: Vector; centre: number; halfRange: number };

export function fitPoly(x: Vector, y: Vector, degree: number): PolyModel {
	const lo = Math.min(...x);
	const hi = Math.max(...x);
	const centre = (lo + hi) / 2;
	const halfRange = (hi - lo) / 2 || 1;
	const A = x.map((v) => {
		const t = (v - centre) / halfRange;
		return Array.from({ length: degree + 1 }, (_, p) => t ** p);
	});
	return { coefs: lstsq(A, y), centre, halfRange };
}

export function predictPoly(model: PolyModel, x: Vector): Vector {
	return x.map((v) => {
		const t = (v - model.centre) / model.halfRange;
		// Horner's rule.
		let s = 0;
		for (let p = model.coefs.length - 1; p >= 0; p--) s = s * t + model.coefs[p];
		return s;
	});
}
