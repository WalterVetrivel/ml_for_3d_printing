/**
 * The lab datasets, made from data/*.csv by scripts/build-data.ts. All values are simulated.
 * Empty cells are null: prints is the raw log that Lab 1 cleans.
 */
import printsJson from './generated/prints.json' with { type: 'json' };
import printJobsJson from './generated/print-jobs.json' with { type: 'json' };
import nozzleLogJson from './generated/nozzle-log.json' with { type: 'json' };

export type PrintRow = {
	print_id: string;
	filament_colour: string | null;
	layer_height_mm: number | null;
	nozzle_temp_c: number | null;
	print_speed_mm_s: number | null;
	infill_pct: number | null;
	strength_mpa: number | null;
	roughness_um: number | null;
	result: 'Pass' | 'Fail' | null;
};

export type PrintJob = {
	job_id: string;
	layer_height_mm: number;
	print_speed_mm_s: number;
	infill_pct: number;
};

export type NozzleReading = { time_min: number; nozzle_temp_c: number; fault: string };

export const prints = printsJson as PrintRow[];
export const printJobs = printJobsJson as PrintJob[];
export const nozzleLog = nozzleLogJson as NozzleReading[];

/** A print record with every value present. */
export type CleanPrint = { [K in keyof PrintRow]: NonNullable<PrintRow[K]> };

function complete(row: PrintRow): row is CleanPrint {
	return Object.values(row).every((v) => v !== null);
}

/** Rows with every value present and no repeats: what Lab 1 ends with. */
export function cleanPrints(rows: PrintRow[] = prints): CleanPrint[] {
	const seen = new Set<string>();
	const out: CleanPrint[] = [];
	for (const row of rows) {
		if (!complete(row)) continue;
		const key = JSON.stringify(row);
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(row);
	}
	return out;
}
