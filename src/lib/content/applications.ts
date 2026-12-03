/** Where ML is used: everyday examples and the deck's 3D printing table (slide 30). */
export type AppType = 'classification' | 'regression' | 'clustering' | 'anomaly' | 'generative';

export type Application = {
	id: string;
	group: 'everyday' | 'printing';
	title: string;
	/** One or two sentences: what goes in, and what the model gives back. */
	description: string;
	type: AppType;
};

export const typeNames: Record<AppType, string> = {
	classification: 'Classification',
	regression: 'Regression',
	clustering: 'Clustering',
	anomaly: 'Anomaly detection',
	generative: 'Generative'
};

export const applications: Application[] = [
	{
		id: 'spam',
		group: 'everyday',
		title: 'Spam filters',
		description:
			"Classifies an email as spam or not spam, based on features like the words in the email, the sender's domain and its links.",
		type: 'classification'
	},
	{
		id: 'face-unlock',
		group: 'everyday',
		title: 'Face unlock',
		description:
			"Decides from a camera image whether the face is the phone owner's. It uses deep learning.",
		type: 'classification'
	},
	{
		id: 'recommendations',
		group: 'everyday',
		title: 'Recommendations',
		description:
			'Groups people who watch or buy similar things, then suggests what others in your group liked.',
		type: 'clustering'
	},
	{
		id: 'fraud',
		group: 'everyday',
		title: 'Fraud alerts',
		description:
			'Learns your usual card payments by amount, place and time, and raises an alert for one that does not fit.',
		type: 'anomaly'
	},
	{
		id: 'screening',
		group: 'everyday',
		title: 'Medical screening',
		description: 'Uses test results or a scan to say whether a disease is likely or not likely.',
		type: 'classification'
	},
	{
		id: 'travel-time',
		group: 'everyday',
		title: 'Travel time in map apps',
		description:
			'Predicts the minutes to arrive from the route, the time of day and live traffic.',
		type: 'regression'
	},
	{
		id: 'parameters',
		group: 'printing',
		title: 'Parameter optimisation',
		description:
			'Predicts how layer height, temperature, speed and infill affect a part, then searches for the best settings.',
		type: 'regression'
	},
	{
		id: 'properties',
		group: 'printing',
		title: 'Property prediction',
		description:
			'Predicts the strength or surface roughness of a part from its print settings and material.',
		type: 'regression'
	},
	{
		id: 'defects',
		group: 'printing',
		title: 'Defect detection',
		description:
			'Looks at a camera image of each layer and labels it good, stringing or warping.',
		type: 'classification'
	},
	{
		id: 'sensor-anomalies',
		group: 'printing',
		title: 'Sensor alerts',
		description:
			'Learns normal temperature and vibration readings and flags unusual ones, such as a clog or thermal runaway.',
		type: 'anomaly'
	},
	{
		id: 'time-cost',
		group: 'printing',
		title: 'Print time and cost',
		description: 'Predicts the minutes, grams of material and cost of a print from its G-code.',
		type: 'regression'
	},
	{
		id: 'job-groups',
		group: 'printing',
		title: 'Grouping print jobs',
		description:
			'Groups past print jobs with similar settings, such as fast drafts and slow fine prints, without any labels.',
		type: 'clustering'
	},
	{
		id: 'generative',
		group: 'printing',
		title: 'Generative design',
		description: 'Suggests new part shapes that carry the given loads with less material.',
		type: 'generative'
	}
];
