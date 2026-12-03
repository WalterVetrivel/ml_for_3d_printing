/** Lab notebooks, further reading and profile links for the Resources and About pages. */

/** One shared Google Drive folder holds the notebooks, lab manual, extra material and slides. */
export const DRIVE_FOLDER =
	'https://drive.google.com/drive/folders/1jOPXtbxosWgICAUp3Iz-OSobGXTb5DKV?usp=drive_link';
export const LINKEDIN = 'https://www.linkedin.com/in/walter-vetrivel-selvakumar/';
export const GITHUB = 'https://github.com/WalterVetrivel';
/** College website, and the department's LinkedIn page. */
export const COLLEGE = 'https://kiot.ac.in/';
export const DEPARTMENT = 'https://www.linkedin.com/showcase/cse-kiot/posts/';
export const REPOSITORY = 'https://github.com/WalterVetrivel/ml_for_3d_printing';

export type Lab = {
	id: string;
	name: string;
	title: string;
	summary: string;
	/** The notebook's own link in Google Drive. */
	href: string;
};

export const labs: Lab[] = [
	{
		id: 'lab-1',
		name: 'Lab 1',
		title: 'Prepare the data',
		summary: 'Load a print log, remove empty and repeated rows, and keep the useful columns.',
		href: 'https://drive.google.com/file/d/1HXS7aX6iUCDaZtuC8sd_Az837M5N3Pu5/view?usp=drive_link'
	},
	{
		id: 'lab-2',
		name: 'Lab 2',
		title: 'Regression and classification',
		summary: 'Predict the strength of a print, and whether it will pass or fail.',
		href: 'https://drive.google.com/file/d/1rc3GlWxxRwjUbk8Os56CkHKZB0gX4H_S/view?usp=drive_link'
	},
	{
		id: 'lab-3',
		name: 'Lab 3',
		title: 'Clustering and anomaly detection',
		summary: 'Put print jobs into groups and find unusual nozzle temperatures.',
		href: 'https://drive.google.com/file/d/15KwFtd0mR-uQlZZlNYlB1-lKZlN3r8nD/view?usp=drive_link'
	},
	{
		id: 'lab-4',
		name: 'Lab 4',
		title: 'How good is the model?',
		summary: 'Measure the models with simple metrics, then make each one better.',
		href: 'https://drive.google.com/file/d/1776mSPimowUDLzc1SXJZSFDJQLI4Xvby/view?usp=drive_link'
	},
	{
		id: 'extra',
		name: 'Extra material',
		title: 'For self-study',
		summary: 'A document and extended notebooks on more advanced topics, shared after the session.',
		href: 'https://drive.google.com/drive/folders/18rEkOJMSbJZ4NAOwQWbbXuv1KDx0EGNF?usp=drive_link'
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
