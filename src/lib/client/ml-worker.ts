import {
	parseResponse,
	type PredictRequest,
	type Request,
	type Result
} from '#lib/ml/playground.ts';

type Body<R> = R extends Request ? Omit<R, 'id'> : never;
type Channel = Request['kind'];

/**
 * Talks to the playground worker. Each call returns a promise for its result. When a newer
 * request on the same channel (such as "regression") is sent before an older one finishes, the
 * older promise resolves to null, so the page only ever shows the latest result.
 */
export function createModelWorker() {
	const worker = new Worker(new URL('../ml/worker.ts', import.meta.url), { type: 'module' });
	let nextId = 1;
	const latest = new Map<string, number>();
	const waiting = new Map<
		number,
		{ channel: string; resolve: (r: Result | null) => void; reject: (e: Error) => void }
	>();

	worker.addEventListener('message', (event: MessageEvent<unknown>) => {
		const response = parseResponse(event.data);
		if (!response) return;
		const entry = waiting.get(response.id);
		if (!entry) return;
		waiting.delete(response.id);
		if (latest.get(entry.channel) !== response.id) return entry.resolve(null);
		if (response.ok) entry.resolve(response.result);
		else entry.reject(new Error(response.error));
	});
	worker.addEventListener('error', () => {
		for (const entry of waiting.values())
			entry.reject(new Error('The model could not run in this browser.'));
		waiting.clear();
	});

	function channelOf(body: Body<Request>): string {
		const kind: Channel = body.kind;
		return kind === 'predict' ? `predict-${(body as Body<PredictRequest>).of}` : kind;
	}

	return {
		run<R extends Result>(body: Body<Request>): Promise<R | null> {
			const id = nextId++;
			const channel = channelOf(body);
			latest.set(channel, id);
			return new Promise((resolve, reject) => {
				waiting.set(id, { channel, resolve: resolve as (r: Result | null) => void, reject });
				worker.postMessage({ ...body, id });
			});
		},
		terminate() {
			worker.terminate();
			waiting.clear();
		}
	};
}

export type ModelWorker = ReturnType<typeof createModelWorker>;
