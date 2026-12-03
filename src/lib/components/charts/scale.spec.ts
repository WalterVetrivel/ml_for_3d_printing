import { describe, expect, it } from 'vitest';
import { formatNumber, linear, niceDomain, ticks } from './scale.ts';

describe('chart scales', () => {
	it('maps values linearly', () => {
		const x = linear([0, 10], [0, 100]);
		expect(x(5)).toBe(50);
		expect(linear([0, 10], [100, 0])(10)).toBe(0);
	});

	it('rounds the domain to tidy steps', () => {
		expect(niceDomain([3, 47])).toEqual([0, 50]);
		expect(niceDomain([190, 230], 4)).toEqual([190, 230]);
		expect(niceDomain([5, 5])).toEqual([4, 6]);
		expect(niceDomain([20, 40], 5, true)).toEqual([0, 40]);
	});

	it('makes evenly spaced ticks', () => {
		expect(ticks([0, 50], 5)).toEqual([0, 10, 20, 30, 40, 50]);
		expect(ticks([0, 1], 4)).toEqual([0, 0.25, 0.5, 0.75, 1]);
	});

	it('formats numbers without trailing zeros', () => {
		expect(formatNumber(2.5)).toBe('2.5');
		expect(formatNumber(1234.567, 1)).toBe('1,234.6');
	});
});
