/** The eight steps of the ML workflow, from deck slide 12, with the house and printing examples. */
export type WorkflowStep = {
	id: string;
	title: string;
	what: string;
	house: string;
	printing: string;
	lab: string;
	/** Longer notes for the "More" pop-up. One paragraph per item. */
	more: string[];
};

export const workflow: WorkflowStep[] = [
	{
		id: 'define',
		title: 'Define the problem',
		what: 'Decide what you want to predict and how you will use the answer.',
		house: 'Predict the sale price of a house.',
		printing: 'Predict the tensile strength of a part before you test it.',
		lab: 'Done for you in all labs.',
		more: [
			'A clear problem says what the model predicts, what it can use as input, and what a good answer looks like.',
			'For example: "Predict strength in MPa from the print settings, with an average error under 3 MPa."',
			'If the answer is a number, the task is regression. If it is a category, the task is classification.'
		]
	},
	{
		id: 'collect',
		title: 'Collect data',
		what: 'Gather past examples that include the inputs and, if possible, the answers.',
		house: 'Past sales with size, location and price.',
		printing:
			'A print log with layer height, temperature, speed, infill and the measured strength.',
		lab: 'The labs give you the data. It is simulated.',
		more: [
			'More examples usually help, but only if they are like the cases the model will see later.',
			'Write down how each value was measured, with its unit. Mixed units cause errors later.'
		]
	},
	{
		id: 'clean',
		title: 'Clean data',
		what: 'Fix typing errors, remove repeated rows and deal with empty cells.',
		house: 'Remove a sale entered twice; fix a price typed in rupees instead of lakh.',
		printing: 'Remove prints with no strength value and repeated rows.',
		lab: 'Lab 1',
		more: [
			'Cleaning often takes more time than training.',
			'Common fixes: remove empty rows, remove repeated rows, make units the same, and remove values that cannot be true, such as a nozzle at 2,100 °C.'
		]
	},
	{
		id: 'features',
		title: 'Choose features',
		what: 'Pick the input columns that the model will learn from.',
		house: 'Area, number of bedrooms, age and distance to the city.',
		printing: 'Layer height, nozzle temperature, print speed and infill.',
		lab: 'Lab 1',
		more: [
			'A good feature is linked to the answer and is known before you need the prediction.',
			'Filament colour is unlikely to change strength, so it is a weak feature. Infill is a strong one.'
		]
	},
	{
		id: 'split',
		title: 'Split the data',
		what: 'Keep some rows aside to test the model later.',
		house: 'Train on 80 % of past sales and keep 20 % for testing.',
		printing: 'Train on 246 prints and test on the other 62.',
		lab: 'Lab 2',
		more: [
			'The model never sees the test rows during training. This shows how it will do on new data.',
			'Shuffle the rows before you split, so both parts look alike.'
		]
	},
	{
		id: 'train',
		title: 'Train a model',
		what: 'The algorithm looks at the training rows and builds a model.',
		house: 'Linear regression or a random forest.',
		printing: 'Linear regression for strength; logistic regression for pass or fail.',
		lab: 'Lab 2',
		more: [
			'Start with a simple model. If it is good enough, you are done. If not, try a more complex one.',
			'Training is usually the fastest step. On this site, the playground trains models in your browser in under a second.'
		]
	},
	{
		id: 'evaluate',
		title: 'Evaluate',
		what: 'Measure how good the predictions are on the test rows.',
		house: 'MAE and R² on the test set.',
		printing: 'MAE in MPa for strength; accuracy and recall for pass or fail.',
		lab: 'Lab 4',
		more: [
			'If the results are weak, go back. You may need more data, cleaner data or better features.',
			'This is why the workflow is a loop and not a straight line.'
		]
	},
	{
		id: 'deploy',
		title: 'Deploy and monitor',
		what: 'Use the model on new cases and check that it stays accurate.',
		house: 'Price new listings; retrain when market prices change.',
		printing: 'Check new print settings before printing; retrain after a filament change.',
		lab: 'Discussed in the session, not in a lab.',
		more: [
			'The world changes. A model trained on one filament may be wrong for a new brand.',
			'Keep measuring some real results and compare them with the predictions.'
		]
	}
];
