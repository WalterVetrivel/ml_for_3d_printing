/** Lab notebooks, further reading and profile links for the Resources and About pages. */

/** One shared Google Drive folder holds the notebooks, lab manual, extra material and slides. */
export const DRIVE_FOLDER =
	'https://drive.google.com/drive/folders/1jOPXtbxosWgICAUp3Iz-OSobGXTb5DKV?usp=drive_link';
export const LINKEDIN = 'https://www.linkedin.com/in/walter-vetrivel-selvakumar/';
export const GITHUB = 'https://github.com/WalterVetrivel';
export const REPOSITORY = 'https://github.com/WalterVetrivel/ml_for_3d_printing';

export type Lab = {
	id: string;
	name: string;
	title: string;
	outcome?: string;
	summary: string;
	data: string;
	steps: string[];
};

export const labs: Lab[] = [
	{
		id: 'lab-1',
		name: 'Lab 1',
		title: 'Prepare the data',
		outcome: 'LO2',
		summary: 'Load a print log, remove empty and repeated rows, and keep the useful columns.',
		data: 'prints.csv',
		steps: [
			'Run the Setup check cell.',
			'Load the print log and look at the first rows.',
			'Count the empty cells and repeated rows.',
			'Remove the empty and repeated rows.',
			'Keep the columns a model can use: the settings and the results.'
		]
	},
	{
		id: 'lab-2',
		name: 'Lab 2',
		title: 'Regression and classification',
		outcome: 'LO3',
		summary: 'Predict the strength of a print, and whether it will pass or fail.',
		data: 'prints.csv',
		steps: [
			'Run the Setup check cell.',
			'Split the prints into a training set and a test set.',
			'Train a linear regression on all four settings to predict strength.',
			'Train a logistic regression to predict pass or fail.',
			'Use both models to make predictions for new prints.'
		]
	},
	{
		id: 'lab-3',
		name: 'Lab 3',
		title: 'Clustering and anomaly detection',
		outcome: 'LO4',
		summary: 'Put print jobs into groups and find unusual nozzle temperatures.',
		data: 'print_jobs.csv and nozzle_temperature_log.csv',
		steps: [
			'Run the Setup check cell.',
			'Scale the print job settings.',
			'Group the print jobs with K-means and name each group.',
			'Plot the nozzle temperature log.',
			'Flag unusual readings with an Isolation Forest and compare them with the real faults.'
		]
	},
	{
		id: 'lab-4',
		name: 'Lab 4',
		title: 'How good is the model?',
		outcome: 'LO5',
		summary: 'Measure the models with simple metrics, then make each one better.',
		data: 'prints.csv',
		steps: [
			'Run the Setup check cell.',
			'Measure the strength model with MAE and R².',
			'Train a random forest and compare it with linear regression.',
			'Read the confusion matrix of the pass or fail model.',
			'Make missed failures count more, and see how precision and recall change.'
		]
	},
	{
		id: 'extra',
		name: 'Extra material',
		title: 'For self-study',
		summary: 'A document and extended notebooks on more advanced topics, shared after the session.',
		data: 'The same simulated datasets',
		steps: [
			'Find good print settings: ask the model what-if questions with sliders, then let it search about 27,000 combinations of settings.',
			'Decision trees: see the yes or no questions a tree learns.',
			'Defect detection from camera images.'
		]
	}
];

export type Reading = { title: string; source: string; url: string; note: string };

export const papers: Reading[] = [
	{
		title:
			'Generalisable 3D printing error detection and correction via multi-head neural networks',
		source: 'Brion and Pattinson (2022), Nature Communications 13, 4654',
		url: 'https://doi.org/10.1038/s41467-022-31985-y',
		note: 'A camera and a neural network spot print errors and correct the settings during the print. Open access.'
	},
	{
		title:
			'Accurate estimation of tensile strength of 3D printed parts using machine learning algorithms',
		source: 'Jayasudha et al. (2022), Processes 10(6), 1158',
		url: 'https://doi.org/10.3390/pr10061158',
		note: 'Print settings in, strength out: the same idea as Lab 2. Open access.'
	},
	{
		title:
			'A deep learning framework for layer-wise porosity prediction in metal powder bed fusion using thermal signatures',
		source: 'Mao et al. (2023), Journal of Intelligent Manufacturing 34',
		url: 'https://doi.org/10.1007/s10845-022-02039-3',
		note: 'Heat images of each layer predict tiny holes in metal parts. Open access.'
	},
	{
		title:
			'Image-based failure detection for material extrusion process using a convolutional neural network',
		source: 'Kim et al. (2020), International Journal of Advanced Manufacturing Technology 111',
		url: 'https://doi.org/10.1007/s00170-020-06201-0',
		note: 'An image classifier finds failed FDM prints from camera pictures.'
	}
];

export const learning: Reading[] = [
	{
		title: 'Obico',
		source: 'obico.io',
		url: 'https://www.obico.io/',
		note: 'An open-source tool that watches a printer webcam and can pause a failing print.'
	},
	{
		title: 'Kaggle Learn',
		source: 'kaggle.com',
		url: 'https://www.kaggle.com/learn',
		note: 'Free short courses on Python, machine learning and data science.'
	},
	{
		title: 'Machine Learning Crash Course',
		source: 'developers.google.com',
		url: 'https://developers.google.com/machine-learning/crash-course',
		note: "Google's free beginner course, with short videos and exercises."
	},
	{
		title: 'scikit-learn user guide',
		source: 'scikit-learn.org',
		url: 'https://scikit-learn.org/stable/user_guide.html',
		note: 'The documentation for the Python library the labs use.'
	}
];
