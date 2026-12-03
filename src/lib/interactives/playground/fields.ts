/** The three datasets in the playground's data panel. */
export type DatasetId = 'prints' | 'jobs' | 'nozzle';

/** Names, units and slider ranges for the playground's columns. */
export type Field = {
	label: string;
	/** Short name for chart axes and table headers. */
	short: string;
	unit: string;
	min: number;
	max: number;
	step: number;
	decimals: number;
};

export const FIELDS: Record<string, Field> = {
	layer_height_mm: {
		label: 'Layer height',
		short: 'Layer height (mm)',
		unit: 'mm',
		min: 0.1,
		max: 0.3,
		step: 0.01,
		decimals: 2
	},
	nozzle_temp_c: {
		label: 'Nozzle temperature',
		short: 'Nozzle temp. (°C)',
		unit: '°C',
		min: 190,
		max: 240,
		step: 1,
		decimals: 0
	},
	print_speed_mm_s: {
		label: 'Print speed',
		short: 'Speed (mm/s)',
		unit: 'mm/s',
		min: 30,
		max: 110,
		step: 1,
		decimals: 0
	},
	infill_pct: {
		label: 'Infill',
		short: 'Infill (%)',
		unit: '%',
		min: 10,
		max: 90,
		step: 1,
		decimals: 0
	},
	strength_mpa: {
		label: 'Strength',
		short: 'Strength (MPa)',
		unit: 'MPa',
		min: 5,
		max: 55,
		step: 0.1,
		decimals: 1
	},
	roughness_um: {
		label: 'Surface roughness',
		short: 'Roughness (µm)',
		unit: 'µm',
		min: 5,
		max: 16,
		step: 0.1,
		decimals: 1
	}
};

/** Print jobs have a wider range of settings than the print log. */
export const JOB_FIELDS: Record<string, Field> = {
	...FIELDS,
	layer_height_mm: { ...FIELDS.layer_height_mm, min: 0.06, max: 0.34 },
	print_speed_mm_s: { ...FIELDS.print_speed_mm_s, min: 27, max: 130 },
	infill_pct: { ...FIELDS.infill_pct, min: 5, max: 45 }
};

export const field = (key: string): Field => FIELDS[key];

/** A value with its unit, such as "0.20 mm" or "45 %". */
export function withUnit(key: string, value: number): string {
	const f = FIELDS[key];
	return `${value.toFixed(f.decimals)} ${f.unit}`;
}

/** The middle of a field's range, rounded to its step: a starting value for "what if" sliders. */
export function middle(key: string): number {
	const f = FIELDS[key];
	const mid = (f.min + f.max) / 2;
	return Number((Math.round(mid / f.step) * f.step).toFixed(f.decimals));
}

export const SEED = 42;

/** Checks a seed typed by the visitor. Returns the number, or an error message. */
export function readSeed(text: string): number | string {
	const t = text.trim();
	if (!/^\d{1,6}$/.test(t)) return 'Enter a whole number from 0 to 999999.';
	return Number(t);
}
