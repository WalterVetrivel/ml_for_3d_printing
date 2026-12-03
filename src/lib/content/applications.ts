/** Where ML is used: everyday examples and the deck's 3D printing table (slide 30). */
export type AppType = 'regression' | 'classification' | 'unsupervised' | 'other';

export type Application = {
	id: string;
	group: 'everyday' | 'printing';
	title: string;
	input: string;
	output: string;
	type: AppType;
	/** How the type is shown on the card. */
	typeLabel: string;
};

export const typeNames: Record<AppType, string> = {
	regression: 'Regression',
	classification: 'Classification',
	unsupervised: 'Unsupervised',
	other: 'Other'
};

export const applications: Application[] = [
	{
		id: 'spam',
		group: 'everyday',
		title: 'Spam filters',
		input: 'The words and sender of an email',
		output: 'Spam or not spam',
		type: 'classification',
		typeLabel: 'Classification'
	},
	{
		id: 'face-unlock',
		group: 'everyday',
		title: 'Face unlock',
		input: 'A camera image of a face',
		output: 'Owner or not owner',
		type: 'classification',
		typeLabel: 'Classification (deep learning)'
	},
	{
		id: 'recommendations',
		group: 'everyday',
		title: 'Recommendations',
		input: 'What you and similar people watched or bought',
		output: 'Items you may like',
		type: 'unsupervised',
		typeLabel: 'Unsupervised (finding similar people)'
	},
	{
		id: 'fraud',
		group: 'everyday',
		title: 'Fraud alerts',
		input: 'Card payments: amount, place and time',
		output: 'An alert for an unusual payment',
		type: 'unsupervised',
		typeLabel: 'Anomaly detection'
	},
	{
		id: 'screening',
		group: 'everyday',
		title: 'Medical screening',
		input: 'Test results or a scan',
		output: 'Disease likely or not likely',
		type: 'classification',
		typeLabel: 'Classification'
	},
	{
		id: 'travel-time',
		group: 'everyday',
		title: 'Travel time in map apps',
		input: 'Route, time of day and live traffic',
		output: 'Minutes to arrive',
		type: 'regression',
		typeLabel: 'Regression'
	},
	{
		id: 'parameters',
		group: 'printing',
		title: 'Parameter optimisation',
		input: 'Layer height, temperature, speed, infill',
		output: 'Recommended settings',
		type: 'regression',
		typeLabel: 'Regression and search'
	},
	{
		id: 'properties',
		group: 'printing',
		title: 'Property prediction',
		input: 'Print settings and material',
		output: 'Strength, roughness',
		type: 'regression',
		typeLabel: 'Regression'
	},
	{
		id: 'defects',
		group: 'printing',
		title: 'Defect detection',
		input: 'Camera images of each layer',
		output: 'Good, stringing, warping',
		type: 'classification',
		typeLabel: 'Classification (CNN)'
	},
	{
		id: 'sensor-anomalies',
		group: 'printing',
		title: 'Sensor anomaly detection',
		input: 'Temperature and vibration logs',
		output: 'Alerts: clog, thermal runaway',
		type: 'unsupervised',
		typeLabel: 'Unsupervised'
	},
	{
		id: 'time-cost',
		group: 'printing',
		title: 'Print time and cost',
		input: 'G-code and part geometry',
		output: 'Minutes, grams, cost',
		type: 'regression',
		typeLabel: 'Regression'
	},
	{
		id: 'generative',
		group: 'printing',
		title: 'Generative and topology design',
		input: 'Loads and constraints',
		output: 'Candidate shapes',
		type: 'other',
		typeLabel: 'Generative models'
	}
];
