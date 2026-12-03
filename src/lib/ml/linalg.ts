import type { Matrix, Vector } from './types.ts';

/**
 * Least squares: finds w that makes A·w as close as possible to b, using Householder QR.
 * QR is more stable than solving the normal equations, which matters for polynomial fits.
 */
export function lstsq(A: Matrix, b: Vector): Vector {
	const m = A.length;
	const n = A[0]?.length ?? 0;
	if (m < n) throw new Error(`lstsq needs at least ${n} rows, got ${m}`);
	const R = A.map((row) => [...row]);
	const y = [...b];
	for (let k = 0; k < n; k++) {
		let norm = 0;
		for (let i = k; i < m; i++) norm += R[i][k] ** 2;
		norm = Math.sqrt(norm);
		if (norm === 0) continue;
		const alpha = R[k][k] > 0 ? -norm : norm;
		const v: number[] = [];
		for (let i = k; i < m; i++) v.push(R[i][k]);
		v[0] -= alpha;
		const vNorm2 = v.reduce((s, x) => s + x * x, 0);
		if (vNorm2 === 0) continue;
		for (let j = k; j < n; j++) {
			let dot = 0;
			for (let i = k; i < m; i++) dot += v[i - k] * R[i][j];
			const f = (2 * dot) / vNorm2;
			for (let i = k; i < m; i++) R[i][j] -= f * v[i - k];
		}
		let dot = 0;
		for (let i = k; i < m; i++) dot += v[i - k] * y[i];
		const f = (2 * dot) / vNorm2;
		for (let i = k; i < m; i++) y[i] -= f * v[i - k];
	}
	// Back substitution on the upper triangle.
	const w = new Array<number>(n).fill(0);
	for (let i = n - 1; i >= 0; i--) {
		let s = y[i];
		for (let j = i + 1; j < n; j++) s -= R[i][j] * w[j];
		if (Math.abs(R[i][i]) < 1e-12) throw new Error('lstsq: the columns are not independent');
		w[i] = s / R[i][i];
	}
	return w;
}

/** Solves a small square system M·x = b by Gaussian elimination with partial pivoting. */
export function solve(M: Matrix, b: Vector): Vector {
	const n = b.length;
	const a = M.map((row, i) => [...row, b[i]]);
	for (let col = 0; col < n; col++) {
		let pivot = col;
		for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
		[a[col], a[pivot]] = [a[pivot], a[col]];
		if (Math.abs(a[col][col]) < 1e-12) throw new Error('solve: the matrix is singular');
		for (let r = 0; r < n; r++) {
			if (r === col) continue;
			const f = a[r][col] / a[col][col];
			for (let c = col; c <= n; c++) a[r][c] -= f * a[col][c];
		}
	}
	return a.map((row, i) => row[n] / row[i]);
}

export function dot(a: Vector, b: Vector): number {
	let s = 0;
	for (let i = 0; i < a.length; i++) s += a[i] * b[i];
	return s;
}

export function mean(values: Vector): number {
	return values.reduce((s, v) => s + v, 0) / values.length;
}
