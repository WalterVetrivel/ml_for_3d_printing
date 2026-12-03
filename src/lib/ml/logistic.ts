import { solve } from './linalg.ts';
import type { Matrix, Vector } from './types.ts';

export type LogisticModel = { weights: Vector; bias: number };

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

/**
 * Logistic regression for two classes (y is 0 or 1), fitted with Newton's method. It minimises
 * C × (sum of log loss) + ½‖w‖², the same objective as scikit-learn's default (L2, C = 1), so the
 * weights match closely. The bias is not penalised. Scale the features first.
 */
export function fitLogistic(
	X: Matrix,
	y: Vector,
	{ C = 1, maxIter = 100, tol = 1e-10 }: { C?: number; maxIter?: number; tol?: number } = {}
): LogisticModel {
	const d = X[0]?.length ?? 0;
	let w = new Array<number>(d + 1).fill(0); // w[0] is the bias
	for (let iter = 0; iter < maxIter; iter++) {
		const grad = new Array<number>(d + 1).fill(0);
		const H = Array.from({ length: d + 1 }, () => new Array<number>(d + 1).fill(0));
		X.forEach((row, i) => {
			const x = [1, ...row];
			const p = sigmoid(x.reduce((s, v, j) => s + v * w[j], 0));
			const r = p * (1 - p);
			for (let j = 0; j <= d; j++) {
				grad[j] += C * (p - y[i]) * x[j];
				for (let k = 0; k <= d; k++) H[j][k] += C * r * x[j] * x[k];
			}
		});
		for (let j = 1; j <= d; j++) {
			grad[j] += w[j];
			H[j][j] += 1;
		}
		const step = solve(H, grad);
		w = w.map((v, j) => v - step[j]);
		if (step.reduce((s, v) => s + v * v, 0) < tol) break;
	}
	return { bias: w[0], weights: w.slice(1) };
}

/** The probability of class 1 for each row. */
export function predictProba(model: LogisticModel, X: Matrix): Vector {
	return X.map((row) => sigmoid(row.reduce((s, v, j) => s + v * model.weights[j], model.bias)));
}
